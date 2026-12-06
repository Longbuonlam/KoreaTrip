import {
  Bus,
  Camera,
  Coffee,
  ShoppingBag,
  Sparkles,
  BedDouble,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export type CategoryId = "food" | "cafe" | "transport" | "stay" | "shopping" | "activities" | "other";

export interface Category {
  id: CategoryId;
  label: string;
  icon: LucideIcon;
  chip: string;
  bar: string;
}

export const CATEGORIES: Category[] = [
  { id: "food", label: "Food", icon: Utensils, chip: "bg-orange-100 text-orange-700", bar: "bg-orange-400" },
  { id: "cafe", label: "Cafés", icon: Coffee, chip: "bg-amber-100 text-amber-800", bar: "bg-amber-400" },
  { id: "transport", label: "Transport", icon: Bus, chip: "bg-sky-100 text-sky-700", bar: "bg-sky-400" },
  { id: "stay", label: "Stay", icon: BedDouble, chip: "bg-indigo-100 text-indigo-700", bar: "bg-indigo-400" },
  { id: "shopping", label: "Shopping", icon: ShoppingBag, chip: "bg-pink-100 text-pink-700", bar: "bg-pink-400" },
  { id: "activities", label: "Activities", icon: Camera, chip: "bg-emerald-100 text-emerald-700", bar: "bg-emerald-400" },
  { id: "other", label: "Other", icon: Sparkles, chip: "bg-slate-100 text-slate-700", bar: "bg-slate-400" },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>;
