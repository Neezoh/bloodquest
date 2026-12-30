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

export type AnnouncementComment = {
  id: string;
  nickname: string;
  message: string;
  created_at: string;
  mine: boolean;
  /** null when the commenter keeps their profile private */
  profile_id: string | null;
  hero_id: string;
};
export type PublicProfile = {
  id: string;
  nickname: string;
  hero_id: string;
  equipped: { gear?: string; aura?: string; habitat?: string };
  donations: number;
  is_public: boolean;
};
export type AdminComment = { id: string; nickname: string; email: string; message: string; hidden: boolean; created_at: string };

export type AdminOverview = {
  visits: {
    total: number;
    today: number;
    unique_total: number;
    unique_today: number;
    unique_7d: number;
    daily: { day: string; views: number; visitors: number }[];
  };
  signups: {
    donor: { capacity: number; taken: number };
    organiser: { capacity: number; taken: number };
    confirmed: number;
  };
  requests: {
    id: string;
    email: string;
    organisation_name: string;
    organisation_kind: "hospital" | "ngo" | "corporate" | "college";
    status: "pending" | "approved" | "rejected";
    created_at: string;
    // added by supabase/migrations/0012_admin_request_details.sql (absent until it has been run)
    nickname?: string | null;
    email_confirmed?: boolean;
    decided_at?: string | null;
  }[];
  /** added by supabase/migrations/0013_heard_from.sql (absent until it has been run) */
  sources?: { source: string; donors: number; organisers: number; total: number }[];
  announcement: { message: string; created_at: string } | null;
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
      // supabase/migrations/0001_init.sql (read-only from the app)
      organisations: {
        Row: { id: string; name: string; kind: "hospital" | "ngo" | "corporate" | "college" };
        Insert: { id?: string; name: string; kind: "hospital" | "ngo" | "corporate" | "college" };
        Update: { name?: string };
        Relationships: [];
      };
      // supabase/migrations/0005_signup.sql (read-only from the app; filed by the sign-up trigger)
      organiser_requests: {
        Row: {
          id: string;
          profile_id: string;
          organisation_name: string;
          organisation_kind: "hospital" | "ngo" | "corporate" | "college";
          status: "pending" | "approved" | "rejected";
          created_at: string;
          decided_at: string | null;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      profiles: {
        Row: { id: string; nickname: string | null; blood_type: string | null; signup_role: "donor" | "organiser" | null; public_profile: boolean; heard_from: string | null };
        Insert: { id: string; nickname?: string | null; blood_type?: string | null };
        Update: { nickname?: string | null; blood_type?: string | null; public_profile?: boolean; heard_from?: string | null };
        Relationships: [];
      };
      // supabase/migrations/0006_donor_state.sql: each person's saved game state (own row only)
      donor_state: {
        Row: { profile_id: string; state: Record<string, string>; updated_at: string };
        Insert: { profile_id: string; state?: Record<string, string>; updated_at?: string };
        Update: { state?: Record<string, string>; updated_at?: string };
        Relationships: [];
      };
      // supabase/migrations/0001_init.sql + 0003_attendance.sql (a donor reads only their own rows)
      registrations: {
        Row: { id: string; event_id: string; profile_id: string; attended: boolean };
        Insert: { event_id: string; profile_id: string };
        Update: never;
        Relationships: [];
      };
      events: {
        Row: { id: string; organisation_id: string | null; title: string; location: string | null; starts_at: string; slots: number };
        Insert: never;
        Update: never;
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
    Functions: {
      // supabase/migrations/0014_published_drives.sql (contact columns are null when signed out)
      published_drives: {
        Args: Record<PropertyKey, never>;
        Returns: (Omit<MobileBloodDrive, "created_by" | "created_at" | "contact_name" | "contact_email"> & {
          contact_name: string | null;
          contact_email: string | null;
          // added by supabase/migrations/0015_drive_signups.sql (absent until it has been run)
          registered?: number;
          joined?: boolean;
        })[];
      };
      // supabase/migrations/0015_drive_signups.sql
      join_drive: { Args: { p_drive_id: string; p_hero_name: string; p_blood_type: string | null }; Returns: undefined };
      leave_drive: { Args: { p_drive_id: string }; Returns: undefined };
      organiser_drive_signups: {
        Args: Record<PropertyKey, never>;
        Returns: { drive_id: string; hero_name: string; blood_type: string | null; signed_up_at: string }[];
      };
      // supabase/migrations/0008_admin.sql
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      record_visit: { Args: { p_visitor: string; p_path: string }; Returns: undefined };
      latest_announcement: { Args: Record<PropertyKey, never>; Returns: { id: string; message: string; created_at: string } | null };
      // supabase/migrations/0009_announcement_comments.sql
      // supabase/migrations/0011_public_profiles.sql
      public_profile: { Args: { p_profile_id: string }; Returns: PublicProfile | null };
      announcement_comments: { Args: { p_announcement_id: string }; Returns: AnnouncementComment[] };
      add_announcement_comment: { Args: { p_announcement_id: string; p_message: string }; Returns: undefined };
      delete_my_announcement_comment: { Args: { p_comment_id: string }; Returns: undefined };
      admin_announcement_comments: { Args: Record<PropertyKey, never>; Returns: AdminComment[] };
      admin_set_comment_hidden: { Args: { p_comment_id: string; p_hidden: boolean }; Returns: undefined };
      post_announcement: { Args: { p_message: string }; Returns: undefined };
      clear_announcement: { Args: Record<PropertyKey, never>; Returns: undefined };
      admin_overview: { Args: Record<PropertyKey, never>; Returns: AdminOverview };
      admin_approve_request: { Args: { request_id: string }; Returns: undefined };
      admin_reject_request: { Args: { request_id: string }; Returns: undefined };
      admin_set_capacity: { Args: { p_role: "donor" | "organiser"; p_capacity: number }; Returns: undefined };
      // supabase/migrations/0007_signup_limit.sql: how many sign-up spots are left (counts only)
      signup_spots: {
        Args: Record<PropertyKey, never>;
        Returns: { donor: { capacity: number; taken: number }; organiser: { capacity: number; taken: number } };
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
