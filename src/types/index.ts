export type UserRole = 'patient' | 'caregiver' | 'community_member' | 'admin';

export type FormulationType = 
  | 'tablet' 
  | 'capsule' 
  | 'syrup' 
  | 'inhaler' 
  | 'drops' 
  | 'injection' 
  | 'ointment' 
  | 'patch';

export type FrequencyType = 
  | 'once_daily' 
  | 'twice_daily' 
  | 'thrice_daily' 
  | 'four_times_daily' 
  | 'as_needed' 
  | 'custom';

export type FoodTiming = 'before_food' | 'with_food' | 'after_food' | 'anytime';

export type TimeBucket = 'morning' | 'afternoon' | 'evening' | 'night';

export type ReminderSound = 'gentle_harp' | 'digital_chime' | 'soft_bell' | 'marimba';

export type AppTheme = 'emerald' | 'indigo' | 'coral' | 'obsidian';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  age: number;
  avatar: string;
  caregiver_invite_code: string;
  linked_caregiver_ids: string[];
  linked_patient_ids?: string[];
  emergency_contact: {
    name: string;
    phone: string;
    relationship: string;
  };
  blood_group?: string;
  conditions: string[];
  anonymous_community_sharing: boolean;
  high_contrast: boolean;
  large_text: boolean;
  snooze_default_mins: number;
  language: string;
  theme?: AppTheme;
}

export interface Medicine {
  id: string;
  user_id: string;
  name: string;
  generic_name: string;
  dosage: string;
  formulation: FormulationType;
  frequency: FrequencyType;
  times: string[]; // e.g. ["08:00", "20:00"]
  food_timing: FoodTiming;
  stock_qty: number;
  stock_unit: string;
  low_stock_threshold: number;
  expiry_date: string; // YYYY-MM-DD
  photo_url?: string;
  qr_code?: string;
  prescribing_doctor?: string;
  instructions?: string;
  reminder_enabled: boolean;
  reminder_sound: ReminderSound;
  notify_caregiver_on_miss: boolean;
  category: string;
  is_controlled?: boolean;
  created_at: string;
}

export type DoseStatus = 'taken' | 'skipped' | 'snoozed' | 'pending' | 'missed';

export interface DoseLog {
  id: string;
  medicine_id: string;
  scheduled_date: string; // YYYY-MM-DD
  scheduled_time: string; // HH:MM
  time_bucket: TimeBucket;
  status: DoseStatus;
  logged_at?: string;
  skipped_reason?: string;
  snoozed_until?: string;
}

export interface VerificationChecklist {
  unopened_sealed: boolean;
  expiry_visible: boolean;
  proper_storage: boolean;
  clear_photo_attached: boolean;
}

export interface ShareListing {
  id: string;
  medicine_id?: string;
  medicine_name: string;
  generic_name: string;
  dosage: string;
  formulation: FormulationType;
  donor_id: string;
  donor_name: string;
  donor_anonymous: boolean;
  donor_avatar?: string;
  donor_rating: number;
  donor_badges?: string[];
  distance_km: number;
  city_area: string;
  quantity_available: number;
  unit: string;
  expiry_date: string;
  batch_no: string;
  photo_url: string;
  status: 'pending_review' | 'approved' | 'reserved' | 'completed' | 'rejected';
  verification_checklist: VerificationChecklist;
  moderator_note?: string;
  created_at: string;
}

export interface ShareRequest {
  id: string;
  listing_id: string;
  listing: ShareListing;
  requester_id: string;
  requester_name: string;
  requester_phone: string;
  reason: string;
  prescription_photo_url?: string;
  status: 'requested' | 'accepted' | 'declined' | 'completed' | 'cancelled';
  chat_thread_id: string;
  created_at: string;
  pickup_spot?: string;
}

export interface ChatMessage {
  id: string;
  thread_id: string;
  sender_id: string;
  sender_name: string;
  message: string;
  timestamp: string;
  is_location?: boolean;
  location_name?: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  type: 
    | 'dose_reminder' 
    | 'missed_alert' 
    | 'low_stock' 
    | 'expiry_warning' 
    | 'share_approved' 
    | 'share_request' 
    | 'caregiver_alert'
    | 'exchange_completed';
  title: string;
  body: string;
  sent_at: string;
  read: boolean;
  action_url?: string;
  medicine_id?: string;
}

export interface CaregiverPatient {
  id: string;
  name: string;
  age: number;
  relationship: string;
  phone: string;
  avatar: string;
  adherence_week: number; // percentage 0 - 100
  total_scheduled_today: number;
  total_taken_today: number;
  missed_today: number;
  next_dose_time: string;
  medicines_count: number;
  active_alerts: Array<{
    id: string;
    type: 'missed' | 'low_stock' | 'expiring';
    text: string;
    time: string;
    severity: 'high' | 'medium' | 'low';
  }>;
}
