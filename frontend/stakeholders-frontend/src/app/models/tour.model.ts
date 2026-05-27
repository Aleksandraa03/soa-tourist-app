export interface TourDuration {
  transportType: 'WALKING' | 'BICYCLE' | 'CAR';
  durationInMinutes: number;
}

export interface Tour {
  id: string;
  name: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  tags: string[];
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  price: number;
  authorId: number;

  lengthInKm: number;
  durations: TourDuration[];
  publishedAt?: string;
  archivedAt?: string;
  keyPointsCount?: number;

  firstKeyPoint?: {
    id: string;
    tourId: string;
    name: string;
    description: string;
    imageUrl: string;
    latitude: number;
    longitude: number;
    order: number;
  };
}
