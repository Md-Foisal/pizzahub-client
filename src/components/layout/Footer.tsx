import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import Logo from "./Logo";

// new x logo, not the old bird
function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13M7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0" />
    </svg>
  );
}

const socials = [
  { href: "https://x.com", label: "X", icon: XIcon },
  { href: "https://facebook.com", label: "Facebook", icon: FacebookIcon },
  { href: "https://instagram.com", label: "Instagram", icon: InstagramIcon },
  { href: "https://linkedin.com", label: "LinkedIn", icon: LinkedinIcon },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-[oklch(0.22_0.02_40)] text-[oklch(0.92_0.02_80)] dark:bg-card">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo className="[&_span]:text-[oklch(0.97_0.01_85)]" />
          <p className="text-sm leading-relaxed text-[oklch(0.8_0.02_75)]">
            Local pizza shops, one place. Pick a pie you like, choose a delivery day and the kitchen takes it from there.
          </p>
          <div className="flex gap-2">
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid size-9 place-items-center rounded-full border border-white/15 transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-heading text-lg font-semibold text-white">Explore</h3>
          <ul className="mt-4 space-y-2 text-sm text-[oklch(0.8_0.02_75)]">
            <li><Link className="hover:text-white" href="/">Home</Link></li>
            <li><Link className="hover:text-white" href="/menu">Browse Menu</Link></li>
            <li><Link className="hover:text-white" href="/menu?category=Classic%20Pizzas">Classic Pizzas</Link></li>
            <li><Link className="hover:text-white" href="/menu?sort=price_asc">Cheapest first</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-lg font-semibold text-white">For partners</h3>
          <ul className="mt-4 space-y-2 text-sm text-[oklch(0.8_0.02_75)]">
            <li><Link className="hover:text-white" href="/signup">Open a restaurant account</Link></li>
            <li><Link className="hover:text-white" href="/dashboard/vendor/subscription">Premium plan</Link></li>
            <li><Link className="hover:text-white" href="/signin">Sign in</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-lg font-semibold text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-[oklch(0.8_0.02_75)]">
            <li className="flex gap-2"><MapPin className="size-4 shrink-0 text-primary" /> House 12, Road 5, Dhanmondi, Dhaka 1205</li>
            <li className="flex gap-2"><Phone className="size-4 shrink-0 text-primary" /> +880 1828-660354</li>
            <li className="flex gap-2"><Mail className="size-4 shrink-0 text-primary" /> mffoisal8@gmail.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-x py-5 text-center text-xs text-[oklch(0.72_0.02_70)]">
          © {new Date().getFullYear()} PizzaHub. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
