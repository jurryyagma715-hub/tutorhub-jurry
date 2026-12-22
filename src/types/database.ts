/**
 * Typed description of the Supabase schema in
 * `supabase/migrations/0001_init.sql`.
 *
 * Supabase can generate this file later with
 * `npx supabase gen types typescript`, but keeping it here by hand keeps the
 * project readable and lets TypeScript check every query.
 */

export type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  bio: string;
  student_id: string | null;
  program: string | null;
  year_level: string | null;
  campus: string;
  created_at: string;
  updated_at: string;
};

export type ProfileInsert = {
  id: string;
  full_name?: string;
  email?: string;
  avatar_url?: string | null;
  bio?: string;
  student_id?: string | null;
  program?: string | null;
  year_level?: string | null;
  campus?: string;
};

export type ProfileUpdate = {
  full_name?: string;
  email?: string;
  avatar_url?: string | null;
  bio?: string;
  student_id?: string | null;
  program?: string | null;
  year_level?: string | null;
  campus?: string;
  updated_at?: string;
};

export type SessionRow = {
  id: number;
  tutor_id: string | null;
  subject: string;
  description: string;
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  tutor_name: string;
  tutor_program: string | null;
  category: string;
  color: string;
  capacity: number;
  booked_count: number;
  is_full: boolean;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
};

export type SessionInsert = {
  id?: number;
  tutor_id?: string | null;
  subject: string;
  description?: string;
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  tutor_name: string;
  tutor_program?: string | null;
  category?: string;
  color?: string;
  capacity?: number;
  latitude?: number | null;
  longitude?: number | null;
};

export type SessionUpdate = Partial<SessionInsert>;

export type BookingStatusRow = 'confirmed' | 'cancelled';

export type BookingRow = {
  id: string;
  user_id: string;
  session_id: number;
  student_id: string;
  topic: string;
  status: BookingStatusRow;
  checked_in: boolean;
  checked_in_at: string | null;
  created_at: string;
  updated_at: string;
};

export type BookingInsert = {
  id?: string;
  user_id: string;
  session_id: number;
  student_id?: string;
  topic?: string;
  status?: BookingStatusRow;
  checked_in?: boolean;
  checked_in_at?: string | null;
};

export type BookingUpdate = {
  session_id?: number;
  student_id?: string;
  topic?: string;
  status?: BookingStatusRow;
  checked_in?: boolean;
  checked_in_at?: string | null;
  updated_at?: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
        Relationships: [];
      };
      sessions: {
        Row: SessionRow;
        Insert: SessionInsert;
        Update: SessionUpdate;
        Relationships: [];
      };
      bookings: {
        Row: BookingRow;
        Insert: BookingInsert;
        Update: BookingUpdate;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
