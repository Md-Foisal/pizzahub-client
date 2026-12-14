import { z } from "zod";
import { CATEGORIES } from "./types";

export const passwordRules = [
  { test: (v: string) => v.length >= 6, label: "At least 6 characters" },
  { test: (v: string) => /[A-Z]/.test(v), label: "One uppercase letter" },
  { test: (v: string) => /[a-z]/.test(v), label: "One lowercase letter" },
];

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Name should be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[A-Z]/, "Password needs an uppercase letter")
    .regex(/[a-z]/, "Password needs a lowercase letter"),
  role: z.enum(["vendor", "customer"], { message: "Pick vendor or customer" }),
});

export const itemSchema = z.object({
  itemName: z.string().trim().min(3, "Item name is too short").max(80),
  category: z.enum(CATEGORIES, { message: "Pick a category" }),
  description: z.string().trim().min(20, "Write at least 20 characters about the item").max(1000),
  price: z.coerce.number({ message: "Price must be a number" }).positive("Price must be more than 0").max(1000),
  location: z.string().trim().min(2, "Location is required"),
  images: z.array(z.string().url()).min(1, "Upload at least one image"),
});

export const orderSchema = z.object({
  deliveryDate: z.string().min(1, "Pick a delivery date"),
  deliveryAddress: z.string().trim().min(8, "Write the full delivery address"),
  message: z.string().trim().max(300).optional(),
});
