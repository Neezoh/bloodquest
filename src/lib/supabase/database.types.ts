export type MobileBloodDrive = {
  id: string;
  created_by: string;
  title: string;
  organiser: string;
  drive_date: string;
  start_time: string;
  end_time: string;
  location: string;
  address: string;
  slots: number;
  registration_deadline: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string | null;
  description: string | null;
  donor_information: string | null;
  created_at: string;
};

type MobileBloodDriveInsert = {
  created_by?: string;
  title: string;
  organiser: string;
  drive_date: string;
  start_time: string;
  end_time: string;
  location: string;
  address: string;
  slots: number;
  registration_deadline: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string | null;
  description?: string | null;
  donor_information?: string | null;
};

export type Database = {
  public: {
    Tables: {
      // supabase/migrations/0003_attendance.sql (read-only from the app; admins grant membership)
      organisation_members: {
        Row: { organisation_id: string; profile_id: string; role: "organiser" | "volunteer" };
        Insert: { organisation_id: string; profile_id: string; role?: "organiser" | "volunteer" };
        Update: { role?: "organiser" | "volunteer" };
        Relationships: [];
      };
      mobile_blood_drives: {
        Row: MobileBloodDrive;
        Insert: MobileBloodDriveInsert;
        Update: Partial<MobileBloodDriveInsert>;
        Relationships: [];
      };
    };
    Views: {
      // supabase/migrations/0003_attendance.sql
      event_attendance: {
        Row: {
          event_id: string;
          organisation_id: string;
          title: string;
          location: string | null;
          starts_at: string;
          slots: number;
          registered: number;
          attended: number;
        };
        Relationships: [];
      };
    };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
