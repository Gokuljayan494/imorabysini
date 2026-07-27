import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";
import { CATEGORY_SLUGS } from "@/lib/categories";

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    // Short URL-friendly identifier, auto-derived from name if not provided.
    slug: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, default: "", trim: true },
    // Price stored as a plain number in INR (whole rupees).
    price: { type: Number, required: true, min: 0 },
    // Optional original price to show a strike-through discount.
    compareAtPrice: { type: Number, min: 0, default: null },
    category: {
      type: String,
      required: true,
      enum: CATEGORY_SLUGS,
      index: true,
    },
    subcategory: { type: String, default: "", trim: true, index: true },
    // Image URLs pasted by the admin (external hosting, e.g. Unsplash/Cloudinary).
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr: string[]) => arr.length > 0,
        message: "At least one image URL is required.",
      },
    },
    inStock: { type: Boolean, default: true, index: true },
    featured: { type: Boolean, default: false, index: true },
    rating: { type: Number, min: 0, max: 5, default: 0 },
  },
  { timestamps: true }
);

// Text index powers the storefront search box (name + description).
ProductSchema.index({ name: "text", description: "text", subcategory: "text" });

export type ProductDoc = InferSchemaType<typeof ProductSchema> & {
  _id: mongoose.Types.ObjectId;
};

// Shape sent to the client (plain JSON, string id).
export interface ProductJSON {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  category: string;
  subcategory: string;
  images: string[];
  inStock: boolean;
  featured: boolean;
  rating: number;
  createdAt?: string;
}

export const Product = models.Product || model("Product", ProductSchema);
