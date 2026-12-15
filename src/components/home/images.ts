// unsplash photos used on the landing page
const u = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const heroImage = u("1513104890138-7c749659a591", 1200);
export const heroSide = u("1574071318508-1cdbab80d002", 500);

export const categoryImages: Record<string, string> = {
  "Classic Pizzas": u("1604382354936-07c5d9983bd3", 600),
  "Vegetarian Pizzas": u("1571407970349-bc81e7e96d47", 600),
  "Meat Lovers": u("1594007654729-407eedc4be65", 600),
  "Specialty / Gourmet Pizzas": u("1565299624946-b28f40a0ae38", 600),
  "Sides & Appetizers": u("1541745537411-b8046dc6d66c", 600),
  "Beverages & Desserts": u("1579751626657-72bc17010498", 600),
};

// the slices are small, so a lighter version of the same photos is enough there
export const sliceImages = Object.fromEntries(
  Object.entries(categoryImages).map(([name, url]) => [name, url.replace("w=600&q=75", "w=480&q=50")]),
);

export const kitchenImage = u("1555072956-7758afb20e8f", 900);
