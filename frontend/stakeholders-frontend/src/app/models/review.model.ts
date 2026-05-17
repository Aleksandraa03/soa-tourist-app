export interface Review {
  id: string;
  tourId: string;
  touristId: number;
  touristName: string;
  rating: number;
  comment: string;
  dateVisited: string;
  images: string[];
  createdAt: string;
}

export interface CreateReviewRequest {
  tourId: string;
  touristId: number;
  touristName: string;
  rating: number;
  comment: string;
  dateVisited: string;
  images: string[];
}
