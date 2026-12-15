import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { SITE_URL } from "./site";

// the picture people see when a pizza or a shop is shared.
// same awning, colors and fonts as the site
export const ogSize = { width: 1200, height: 630 };

const RED = "#cf3a22";
const CREAM = "#fbf3e4";
const INK = "#2b1f1a";
const MUTED = "#6f5d52";

const STRIPE = 60;
const PHOTO = 470;

// same list as images.remotePatterns in next.config
const PHOTO_HOSTS = ["i.ibb.co", "images.unsplash.com"];

const fonts = join(process.cwd(), "src/assets/fonts");

const slice = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3 L29 27 Q16 31 3 27 Z" fill="#f4c95d"/><path d="M3 27 Q16 31 29 27 L27.4 24 Q16 27.5 4.6 24 Z" fill="#b5703a"/><circle cx="15" cy="13" r="2.2" fill="${RED}"/><circle cx="11" cy="20" r="2.4" fill="${RED}"/><circle cx="19.5" cy="19.5" r="2.1" fill="${RED}"/><circle cx="17" cy="24" r="1.1" fill="#4d8c57"/></svg>`,
).toString("base64")}`;

// imgbb can take anything from 1 to 15 seconds to answer vercel, or not answer at all.
// so ask it directly and through our own image optimizer, and take whichever comes first.
// a photo that worked is kept for a month, so redrawing a preview doesn't depend on imgbb again
async function fetchPhoto(url: string) {
  const sources = [url, `${SITE_URL}/_next/image?url=${encodeURIComponent(url)}&w=1080&q=75`];
  return Promise.any(
    sources.map(async (source) => {
      const res = await fetch(source, {
        headers: { accept: "image/jpeg" },
        next: { revalidate: 60 * 60 * 24 * 30 },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`photo answered ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    }),
  );
}

// vendors can upload webp or avif, the image renderer only knows png and jpeg. so every photo goes through sharp
async function loadPhoto(url: string, width: number, height: number) {
  // the url was typed into the api by a vendor, so our server only opens the hosts we use for photos
  const { protocol, hostname } = new URL(url);
  if (protocol !== "https:" || !PHOTO_HOSTS.includes(hostname)) return null;

  // nobody is waiting during the build, so it can afford a few tries
  const tries = process.env.NEXT_PHASE === "phase-production-build" ? 4 : 1;
  for (let i = 0; i < tries; i++) {
    try {
      const photo = await sharp(await fetchPhoto(url)).rotate().resize(width, height, { fit: "cover" }).jpeg({ quality: 85 }).toBuffer();
      return `data:image/jpeg;base64,${photo.toString("base64")}`;
    } catch {
      // try again, or fall back to the drawn slice
    }
  }
  return null;
}

interface Card {
  eyebrow: string;
  title: string;
  text: string;
  badges?: string[];
  photos?: string[];
}

export async function previewImage({ eyebrow, title, text, badges = [], photos = [] }: Card) {
  // one photo fills the circle, with more the shop gets its best two split down the middle
  const picked = photos.slice(0, 2);
  const width = PHOTO / Math.max(picked.length, 1);
  const [display, sans, ...images] = await Promise.all([
    readFile(join(fonts, "funnel-display-700.woff")),
    readFile(join(fonts, "funnel-sans-500.woff")),
    ...picked.map((url) => loadPhoto(url, width * 2, PHOTO * 2)),
  ]);
  const loaded = images.filter((src): src is string => Boolean(src));

  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: `linear-gradient(120deg, #fde3c0 0%, ${CREAM} 45%, #fbe0d3 100%)`, color: INK, fontFamily: "Funnel Sans" }}>
        <div style={{ display: "flex", position: "absolute", top: 0, left: 0 }}>
          {Array.from({ length: ogSize.width / STRIPE }).map((_, i) => (
            <div key={i} style={{ width: STRIPE, height: 72, background: i % 2 ? CREAM : RED, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 }} />
          ))}
        </div>

        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between", padding: "92px 64px 20px" }}>
          <div style={{ display: "flex", flexDirection: "column", width: 560 }}>
            <div style={{ display: "flex", alignItems: "center", fontFamily: "Funnel Display", fontSize: 36 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={slice} width={46} height={46} alt="" style={{ marginRight: 12 }} />
              Pizza<span style={{ color: RED }}>Hub</span>
            </div>
            <div style={{ display: "block", lineClamp: 1, marginTop: 34, fontSize: 28, color: RED }}>{eyebrow}</div>
            <div style={{ display: "block", lineClamp: 3, marginTop: 8, fontFamily: "Funnel Display", fontSize: title.length > 28 ? 58 : 72, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
            <div style={{ display: "block", lineClamp: 2, marginTop: 18, fontSize: 28, lineHeight: 1.35, color: MUTED }}>{text}</div>
            {badges.length > 0 && (
              <div style={{ display: "flex", marginTop: 28 }}>
                {badges.map((badge, i) => (
                  <div key={badge} style={{ display: "flex", marginRight: 14, padding: "10px 24px", borderRadius: 999, fontSize: 30, background: i ? "#ffffff" : RED, color: i ? INK : "#ffffff" }}>
                    {badge}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", width: PHOTO + 24, height: PHOTO + 24, borderRadius: 999, overflow: "hidden", border: "12px solid #ffffff", background: "#ffffff", alignItems: "center", justifyContent: "center" }}>
            {loaded.length ? (
              loaded.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={src} width={PHOTO / loaded.length} height={PHOTO} alt="" style={{ objectFit: "cover", borderLeft: i ? "8px solid #ffffff" : "0" }} />
              ))
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={slice} width={300} height={300} alt="" />
            )}
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Funnel Display", data: display, weight: 700 },
        { name: "Funnel Sans", data: sans, weight: 500 },
      ],
    },
  );

  // a png with a photo in it is around 1 MB and whatsapp skips big ones, jpeg is about a tenth of that
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 84 }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "content-type": "image/jpeg" } });
}
