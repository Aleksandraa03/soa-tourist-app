export interface KeyPoint {
  id?: string;
  tourId: string;
  name: string;
  description: string;
  imageUrl: string;
  latitude: number | null;
  longitude: number | null;
  order: number;
}
