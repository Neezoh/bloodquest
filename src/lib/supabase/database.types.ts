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
      mobile_blood_drives: {
        Row: MobileBloodDrive;
        Insert: MobileBloodDriveInsert;
        Update: Partial<MobileBloodDriveInsert>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
