export interface CreateTourRequest {
  name: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  tags: string[];
  authorId: number;
  price: number;
  durations: {
    transportType: 'WALKING' | 'BICYCLE' | 'CAR';
    durationInMinutes: number;
  }[];
}