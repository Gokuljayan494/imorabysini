// Single source of truth for the store's category structure.
// Categories are fixed (3 main lines); subcategories are suggestions used
// by the admin form and storefront filters. Products may use any subcategory.

export const CATEGORIES = [
  {
    slug: "clothes",
    label: "Clothes",
    subcategories: ["Tops", "Dresses", "Bottoms", "Outerwear", "Ethnic", "Kids"],
  },
  {
    slug: "accessories",
    label: "Accessories",
    subcategories: ["Bags", "Footwear", "Belts", "Hats", "Scarves", "Sunglasses"],
  },
  {
    slug: "jewellery",
    label: "Jewellery",
    subcategories: ["Rings", "Necklaces", "Earrings", "Bracelets", "Anklets"],
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as CategorySlug[];

export function categoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}

export function subcategoriesFor(slug: string): readonly string[] {
  return CATEGORIES.find((c) => c.slug === slug)?.subcategories ?? [];
}
