import type { CategoryId } from "./categories";
import type { Currency } from "./currency";

export interface Expense {
  id: string;
  title: string;
  category: CategoryId;
  amount: number;
  currency: Currency;
  date: string;
  note?: string;
}

export interface Photo {
  id: string;
  url: string;
  caption: string;
  expenseId?: string;
  createdAt: string;
  source: "cloudinary" | "local" | "sample";
}

export interface Budget {
  amount: number;
  currency: Currency;
}

export const SAMPLE_BUDGET: Budget = { amount: 300000, currency: "JPY" };

export const SAMPLE_EXPENSES: Expense[] = [
  { id: "e1", title: "Round-trip flights HND ⇄ ICN", category: "transport", amount: 48600, currency: "JPY", date: "2027-04-03", note: "Booked early, carry-on only" },
  { id: "e2", title: "Hanok stay in Bukchon (4 nights)", category: "stay", amount: 52000, currency: "JPY", date: "2027-04-03", note: "Breakfast included" },
  { id: "e3", title: "Airport Railroad (AREX) express", category: "transport", amount: 9500, currency: "KRW", date: "2027-04-03" },
  { id: "e4", title: "Korean BBQ in Mapo", category: "food", amount: 78000, currency: "KRW", date: "2027-04-04", note: "Pork belly + soju for 2" },
  { id: "e5", title: "Gyeongbokgung palace + hanbok rental", category: "activities", amount: 32000, currency: "KRW", date: "2027-04-05" },
  { id: "e6", title: "Tteokbokki & hotteok at Gwangjang Market", category: "food", amount: 21000, currency: "KRW", date: "2027-04-05", note: "Street food crawl" },
  { id: "e7", title: "Cafe crawl in Seongsu", category: "cafe", amount: 28500, currency: "KRW", date: "2027-04-06" },
  { id: "e8", title: "Olive Young skincare haul", category: "shopping", amount: 6800, currency: "JPY", date: "2027-04-06", note: "Gifts for friends" },
  { id: "e9", title: "KTX Seoul → Busan", category: "transport", amount: 59800, currency: "KRW", date: "2027-04-07" },
  { id: "e10", title: "Seafood at Jagalchi Market", category: "food", amount: 64000, currency: "KRW", date: "2027-04-08", note: "Raw fish platter" },
  { id: "e11", title: "Haedong Yonggungsa sunrise taxi", category: "transport", amount: 24000, currency: "KRW", date: "2027-04-09" },
];

const px = (id: number, w = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const SAMPLE_PHOTOS: Photo[] = [
  { id: "p1", url: px(34259246), caption: "Hanbok morning at the palace", expenseId: "e5", createdAt: "2027-04-05", source: "sample" },
  { id: "p2", url: px(28074076), caption: "Market stalls never sleep", expenseId: "e6", createdAt: "2027-04-05", source: "sample" },
  { id: "p3", url: px(11687718), caption: "Seoul glowing at dusk", createdAt: "2027-04-04", source: "sample" },
  { id: "p4", url: px(19271578), caption: "Lost in Bukchon's alleys", expenseId: "e2", createdAt: "2027-04-04", source: "sample" },
  { id: "p5", url: px(18936008), caption: "Sizzling pork belly night", expenseId: "e4", createdAt: "2027-04-04", source: "sample" },
  { id: "p6", url: px(28486315), caption: "Seaside temple, Busan", expenseId: "e11", createdAt: "2027-04-09", source: "sample" },
];
