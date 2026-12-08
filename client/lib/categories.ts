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
  { id: "food", label: "Food", icon: Utensils, chip: "bg-bow/10 text-bow", bar: "bg-bow" },
  { id: "cafe", label: "Cafés", icon: Coffee, chip: "bg-sunny/25 text-amber-800", bar: "bg-sunny" },
  { id: "transport", label: "Transport", icon: Bus, chip: "bg-sky-100 text-sky-700", bar: "bg-sky-300" },
  { id: "stay", label: "Stay", icon: BedDouble, chip: "bg-violet-100 text-violet-700", bar: "bg-violet-300" },
  { id: "shopping", label: "Shopping", icon: ShoppingBag, chip: "bg-primary/10 text-primary", bar: "bg-primary" },
  { id: "activities", label: "Activities", icon: Camera, chip: "bg-mint-soft text-mint", bar: "bg-mint" },
  { id: "other", label: "Other", icon: Sparkles, chip: "bg-muted text-muted-foreground", bar: "bg-muted-foreground/50" },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>;
