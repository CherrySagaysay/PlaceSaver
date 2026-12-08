export type PlaceCategory =
  | "Home"
  | "School"
  | "Work"
  | "Shop"
  | "Church"
  | "Favorite"
  | "Other";

export type Place = {
  id: string;
  name: string;
  address: string;
  category: PlaceCategory;
  notes: string;
  image?: string;
  imageBase64?: string;
};