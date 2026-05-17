export interface Profile {
  userId: number;
  firstName: string;
  lastName: string;
  profilePicture?: string | null;
  biography?: string | null;
  motto?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}