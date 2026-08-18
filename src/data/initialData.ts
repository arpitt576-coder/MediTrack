import { User, Medicine, DoseLog, ShareListing, ShareRequest, NotificationItem, CaregiverPatient, ChatMessage } from '../types';

export const CONTROLLED_SUBSTANCES_BLOCKLIST = [
  'morphine',
  'oxycodone',
  'hydrocodone',
  'fentanyl',
  'codeine',
  'tramadol',
  'alprazolam',
  'diazepam',
  'lorazepam',
  'clonazepam',
  'zolpidem',
  'methylphenidate',
  'amphetamine',
  'adderall',
  'ritalin',
  'buprenorphine',
  'methadone',
  'ketamine',
  'modafinil',
  'phenobarbital'
];

export const isMedicineControlled = (name: string, genericName: string = ''): boolean => {
  const query = `${name} ${genericName}`.toLowerCase();
  return CONTROLLED_SUBSTANCES_BLOCKLIST.some(blocked => query.includes(blocked));
};

export const INITIAL_USER: User = {
  id: 'user_01',
  name: 'Eleanor Vance',
  phone: '+1 (555) 234-8901',
  email: 'eleanor.vance@example.com',
  role: 'patient',
  age: 74,
  avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
  caregiver_invite_code: 'MT-CARE-8842',
  linked_caregiver_ids: ['caregiver_01'],
  emergency_contact: {
    name: 'David Vance (Son)',
    phone: '+1 (555) 890-1234',
    relationship: 'Son / Primary Caregiver'
  },
  blood_group: 'O+',
  conditions: ['Hypertension', 'Type 2 Diabetes', 'Mild Osteoarthritis'],
  anonymous_community_sharing: false,
  high_contrast: false,
  large_text: false,
  snooze_default_mins: 15,
  language: 'en'
};

export const SAMPLE_CAREGIVER: User = {
  id: 'caregiver_01',
  name: 'David Vance',
  phone: '+1 (555) 890-1234',
  email: 'david.vance@example.com',
  role: 'caregiver',
  age: 46,
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  caregiver_invite_code: 'MT-CARE-8842',
  linked_caregiver_ids: [],
  linked_patient_ids: ['user_01', 'user_02'],
  emergency_contact: {
    name: 'Eleanor Vance',
    phone: '+1 (555) 234-8901',
    relationship: 'Mother'
  },
  conditions: [],
  anonymous_community_sharing: false,
  high_contrast: false,
  large_text: false,
  snooze_default_mins: 15,
  language: 'en'
};

export const SAMPLE_PATIENTS_FOR_CAREGIVER: CaregiverPatient[] = [
  {
    id: 'user_01',
    name: 'Eleanor Vance',
    age: 74,
    relationship: 'Mother',
    phone: '+1 (555) 234-8901',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    adherence_week: 92,
    total_scheduled_today: 4,
    total_taken_today: 3,
    missed_today: 0,
    next_dose_time: '20:00',
    medicines_count: 5,
    active_alerts: [
      {
        id: 'alt_1',
        type: 'low_stock',
        text: 'Paracetamol stock low: 2 tablets remaining',
        time: 'Today, 08:30 AM',
        severity: 'medium'
      },
      {
        id: 'alt_2',
        type: 'expiring',
        text: 'Amoxicillin expires in 5 days (Aug 23, 2026)',
        time: 'Today, 07:00 AM',
        severity: 'high'
      }
    ]
  },
  {
    id: 'user_02',
    name: 'Arthur Vance',
    age: 79,
    relationship: 'Father',
    phone: '+1 (555) 765-4321',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    adherence_week: 78,
    total_scheduled_today: 3,
    total_taken_today: 1,
    missed_today: 1,
    next_dose_time: '18:30',
    medicines_count: 4,
    active_alerts: [
      {
        id: 'alt_3',
        type: 'missed',
        text: 'Missed Afternoon dose: Lisinopril 10mg (1:00 PM)',
        time: '1:45 PM',
        severity: 'high'
      }
    ]
  }
];

export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 'med_01',
    user_id: 'user_01',
    name: 'Metformin HCl',
    generic_name: 'Metformin Hydrochloride',
    dosage: '500 mg',
    formulation: 'tablet',
    frequency: 'twice_daily',
    times: ['08:00', '20:00'],
    food_timing: 'with_food',
    stock_qty: 28,
    stock_unit: 'tablets',
    low_stock_threshold: 10,
    expiry_date: '2027-04-15',
    photo_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80',
    qr_code: 'MED-METFORMIN-500-LOT9821',
    prescribing_doctor: 'Dr. Sarah Mitchell (Endocrinology)',
    instructions: 'Take with main meals to prevent stomach upset. Do not crush.',
    reminder_enabled: true,
    reminder_sound: 'gentle_harp',
    notify_caregiver_on_miss: true,
    category: 'Diabetes / Blood Sugar',
    created_at: '2026-06-01'
  },
  {
    id: 'med_02',
    user_id: 'user_01',
    name: 'Paracetamol',
    generic_name: 'Acetaminophen',
    dosage: '500 mg',
    formulation: 'tablet',
    frequency: 'once_daily',
    times: ['08:00'],
    food_timing: 'after_food',
    stock_qty: 2, // Low stock!
    stock_unit: 'tablets',
    low_stock_threshold: 5,
    expiry_date: '2027-11-20',
    photo_url: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=300&auto=format&fit=crop&q=80',
    qr_code: 'MED-PARACETAMOL-500-LOT4410',
    prescribing_doctor: 'Dr. Marcus Lee (Primary Care)',
    instructions: 'Take 1 tablet for morning joint stiffness as needed.',
    reminder_enabled: true,
    reminder_sound: 'digital_chime',
    notify_caregiver_on_miss: true,
    category: 'Analgesic / Pain Relief',
    created_at: '2026-06-10'
  },
  {
    id: 'med_03',
    user_id: 'user_01',
    name: 'Atorvastatin',
    generic_name: 'Atorvastatin Calcium',
    dosage: '20 mg',
    formulation: 'tablet',
    frequency: 'once_daily',
    times: ['21:00'],
    food_timing: 'anytime',
    stock_qty: 45,
    stock_unit: 'tablets',
    low_stock_threshold: 7,
    expiry_date: '2027-09-30',
    photo_url: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=300&auto=format&fit=crop&q=80',
    qr_code: 'MED-ATORVASTATIN-20-LOT1194',
    prescribing_doctor: 'Dr. Sarah Mitchell',
    instructions: 'Take once daily in the evening or at bedtime.',
    reminder_enabled: true,
    reminder_sound: 'soft_bell',
    notify_caregiver_on_miss: true,
    category: 'Cardiovascular / Cholesterol',
    created_at: '2026-05-15'
  },
  {
    id: 'med_04',
    user_id: 'user_01',
    name: 'Amoxicillin Trihydrate',
    generic_name: 'Amoxicillin',
    dosage: '250 mg',
    formulation: 'capsule',
    frequency: 'thrice_daily',
    times: ['08:00', '13:00', '19:00'],
    food_timing: 'before_food',
    stock_qty: 12,
    stock_unit: 'capsules',
    low_stock_threshold: 6,
    expiry_date: '2026-08-23', // Expiring in 5 days!
    photo_url: 'https://images.unsplash.com/photo-1576073799650-8b43f9a73e65?w=300&auto=format&fit=crop&q=80',
    qr_code: 'MED-AMOXICILLIN-250-LOT8832',
    prescribing_doctor: 'Dr. Marcus Lee',
    instructions: 'Complete full 7-day course. Store at room temperature.',
    reminder_enabled: true,
    reminder_sound: 'marimba',
    notify_caregiver_on_miss: true,
    category: 'Antibiotic',
    created_at: '2026-08-16'
  },
  {
    id: 'med_05',
    user_id: 'user_01',
    name: 'Vitamin D3 & Calcium',
    generic_name: 'Cholecalciferol + Calcium Carbonate',
    dosage: '1000 IU / 500 mg',
    formulation: 'tablet',
    frequency: 'once_daily',
    times: ['13:00'],
    food_timing: 'with_food',
    stock_qty: 60,
    stock_unit: 'tablets',
    low_stock_threshold: 10,
    expiry_date: '2028-01-10',
    photo_url: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=300&auto=format&fit=crop&q=80',
    qr_code: 'MED-VITD3-CAL-LOT3329',
    prescribing_doctor: 'Dr. Marcus Lee',
    instructions: 'Daily supplement for bone density.',
    reminder_enabled: false,
    reminder_sound: 'gentle_harp',
    notify_caregiver_on_miss: false,
    category: 'Supplements / Bone Health',
    created_at: '2026-04-01'
  }
];

export const INITIAL_DOSE_LOGS: DoseLog[] = [
  // Today: 2026-08-18
  {
    id: 'log_01',
    medicine_id: 'med_01',
    scheduled_date: '2026-08-18',
    scheduled_time: '08:00',
    time_bucket: 'morning',
    status: 'taken',
    logged_at: '2026-08-18T08:05:00-07:00'
  },
  {
    id: 'log_02',
    medicine_id: 'med_02',
    scheduled_date: '2026-08-18',
    scheduled_time: '08:00',
    time_bucket: 'morning',
    status: 'taken',
    logged_at: '2026-08-18T08:12:00-07:00'
  },
  {
    id: 'log_03',
    medicine_id: 'med_04',
    scheduled_date: '2026-08-18',
    scheduled_time: '08:00',
    time_bucket: 'morning',
    status: 'taken',
    logged_at: '2026-08-18T08:15:00-07:00'
  },
  {
    id: 'log_04',
    medicine_id: 'med_04',
    scheduled_date: '2026-08-18',
    scheduled_time: '13:00',
    time_bucket: 'afternoon',
    status: 'taken',
    logged_at: '2026-08-18T13:04:00-07:00'
  },
  {
    id: 'log_05',
    medicine_id: 'med_05',
    scheduled_date: '2026-08-18',
    scheduled_time: '13:00',
    time_bucket: 'afternoon',
    status: 'pending'
  },
  {
    id: 'log_06',
    medicine_id: 'med_04',
    scheduled_date: '2026-08-18',
    scheduled_time: '19:00',
    time_bucket: 'evening',
    status: 'pending'
  },
  {
    id: 'log_07',
    medicine_id: 'med_01',
    scheduled_date: '2026-08-18',
    scheduled_time: '20:00',
    time_bucket: 'night',
    status: 'pending'
  },
  {
    id: 'log_08',
    medicine_id: 'med_03',
    scheduled_date: '2026-08-18',
    scheduled_time: '21:00',
    time_bucket: 'night',
    status: 'pending'
  }
];

export const INITIAL_SHARE_LISTINGS: ShareListing[] = [
  {
    id: 'share_01',
    medicine_name: 'Omeprazole 20mg Delayed-Release',
    generic_name: 'Omeprazole',
    dosage: '20 mg',
    formulation: 'capsule',
    donor_id: 'donor_02',
    donor_name: 'Clara Oswald',
    donor_anonymous: false,
    donor_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    donor_rating: 4.9,
    donor_badges: ['Verified Donor', '5 Exchanges', 'Fast Responder'],
    distance_km: 1.4,
    city_area: 'Oakland Hills / North Berkeley',
    quantity_available: 14,
    unit: 'capsules (1 sealed blister pack)',
    expiry_date: '2027-06-30',
    batch_no: 'BCH-OMEP-77192',
    photo_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=80',
    status: 'approved',
    verification_checklist: {
      unopened_sealed: true,
      expiry_visible: true,
      proper_storage: true,
      clear_photo_attached: true
    },
    moderator_note: 'Verified factory seal and lot expiration match manufacturer packaging guidelines.',
    created_at: '2026-08-14'
  },
  {
    id: 'share_02',
    medicine_name: 'Metformin HCl 500mg',
    generic_name: 'Metformin',
    dosage: '500 mg',
    formulation: 'tablet',
    donor_id: 'donor_03',
    donor_name: 'James Reynolds',
    donor_anonymous: true,
    donor_rating: 5.0,
    donor_badges: ['Verified Donor', 'Top Contributor'],
    distance_km: 2.8,
    city_area: 'Downtown Medical District',
    quantity_available: 20,
    unit: 'tablets (2 foil strips)',
    expiry_date: '2027-10-15',
    batch_no: 'BCH-METF-90211',
    photo_url: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&auto=format&fit=crop&q=80',
    status: 'approved',
    verification_checklist: {
      unopened_sealed: true,
      expiry_visible: true,
      proper_storage: true,
      clear_photo_attached: true
    },
    moderator_note: 'Verified by Pharmacist Moderator Dr. K. Rao.',
    created_at: '2026-08-16'
  },
  {
    id: 'share_03',
    medicine_name: 'Cetirizine Hydrochloride 10mg',
    generic_name: 'Cetirizine',
    dosage: '10 mg',
    formulation: 'tablet',
    donor_id: 'donor_04',
    donor_name: 'Maya Patel',
    donor_anonymous: false,
    donor_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    donor_rating: 4.8,
    donor_badges: ['Verified Community Member'],
    distance_km: 3.5,
    city_area: 'Grand Lake District',
    quantity_available: 30,
    unit: 'tablets (3 sealed strips of 10)',
    expiry_date: '2028-02-28',
    batch_no: 'BCH-CETR-3301',
    photo_url: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=500&auto=format&fit=crop&q=80',
    status: 'approved',
    verification_checklist: {
      unopened_sealed: true,
      expiry_visible: true,
      proper_storage: true,
      clear_photo_attached: true
    },
    moderator_note: 'Approved. Clean uncreased blister packs.',
    created_at: '2026-08-17'
  },
  {
    id: 'share_04',
    medicine_name: 'Pantoprazole Sodium 40mg',
    generic_name: 'Pantoprazole',
    dosage: '40 mg',
    formulation: 'tablet',
    donor_id: 'user_01', // Eleanor's own listing
    donor_name: 'Eleanor Vance',
    donor_anonymous: false,
    donor_rating: 5.0,
    distance_km: 0.1,
    city_area: 'Berkeley West',
    quantity_available: 10,
    unit: 'tablets (1 strip)',
    expiry_date: '2027-05-10',
    batch_no: 'BCH-PANTO-1102',
    photo_url: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=500&auto=format&fit=crop&q=80',
    status: 'pending_review',
    verification_checklist: {
      unopened_sealed: true,
      expiry_visible: true,
      proper_storage: true,
      clear_photo_attached: true
    },
    created_at: '2026-08-18'
  }
];

export const INITIAL_SHARE_REQUESTS: ShareRequest[] = [
  {
    id: 'req_01',
    listing_id: 'share_01',
    listing: INITIAL_SHARE_LISTINGS[0],
    requester_id: 'user_01',
    requester_name: 'Eleanor Vance',
    requester_phone: '+1 (555) 234-8901',
    reason: 'Prescribed by GP for acid reflux; current pharmacy order is delayed 3 days.',
    status: 'accepted',
    chat_thread_id: 'thread_01',
    pickup_spot: 'Alta Bates Community Pharmacy Entrance, Telegraph Ave',
    created_at: '2026-08-17'
  }
];

export const INITIAL_CHAT_MESSAGES: Record<string, ChatMessage[]> = {
  thread_01: [
    {
      id: 'msg_01',
      thread_id: 'thread_01',
      sender_id: 'donor_02',
      sender_name: 'Clara Oswald',
      message: 'Hello Eleanor! I accepted your request for the Omeprazole 20mg strip. The box is sealed in original foil packaging.',
      timestamp: 'Yesterday at 3:15 PM'
    },
    {
      id: 'msg_02',
      thread_id: 'thread_01',
      sender_id: 'user_01',
      sender_name: 'Eleanor Vance',
      message: 'Thank you so much Clara! Is today afternoon suitable for a handover?',
      timestamp: 'Yesterday at 3:45 PM'
    },
    {
      id: 'msg_03',
      thread_id: 'thread_01',
      sender_id: 'donor_02',
      sender_name: 'Clara Oswald',
      message: 'Yes! How about we meet at the community pharmacy front lobby for safety?',
      timestamp: 'Yesterday at 4:10 PM',
      is_location: true,
      location_name: 'Alta Bates Community Pharmacy Front Lobby (Telegraph Ave)'
    },
    {
      id: 'msg_04',
      thread_id: 'thread_01',
      sender_id: 'user_01',
      sender_name: 'Eleanor Vance',
      message: 'Perfect! I will see you there around 4:30 PM. I will show you my prescription paper as well.',
      timestamp: 'Today at 10:20 AM'
    }
  ]
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_01',
    user_id: 'user_01',
    type: 'low_stock',
    title: 'Low Stock Alert: Paracetamol',
    body: 'Only 2 tablets remaining in your medicine cabinet. Consider refilling or requesting a shared strip.',
    sent_at: 'Today, 8:15 AM',
    read: false,
    medicine_id: 'med_02'
  },
  {
    id: 'notif_02',
    user_id: 'user_01',
    type: 'expiry_warning',
    title: 'Expiry Warning: Amoxicillin',
    body: 'Your Amoxicillin 250mg strip expires in 5 days (Aug 23, 2026). Do not use expired antibiotics.',
    sent_at: 'Today, 7:00 AM',
    read: false,
    medicine_id: 'med_04'
  },
  {
    id: 'notif_03',
    user_id: 'user_01',
    type: 'share_request',
    title: 'Community Exchange Accepted',
    body: 'Clara Oswald accepted your request for Omeprazole 20mg. Tap to view the safe pickup location.',
    sent_at: 'Yesterday, 3:15 PM',
    read: true
  }
];

export const DEMO_QR_STRIPS = [
  {
    name: 'Metformin HCl',
    generic: 'Metformin Hydrochloride',
    dosage: '500 mg',
    formulation: 'tablet' as const,
    batch: 'BCH-METF-9902',
    expiry: '2027-08-30',
    stock: 30,
    doctor: 'Dr. Sarah Mitchell',
    category: 'Diabetes / Blood Sugar',
    frequency: 'twice_daily' as const,
    times: ['08:00', '20:00'],
    food_timing: 'with_food' as const,
    unit: 'tablets'
  },
  {
    name: 'Atorvastatin',
    generic: 'Atorvastatin Calcium',
    dosage: '10 mg',
    formulation: 'tablet' as const,
    batch: 'BCH-ATORV-1188',
    expiry: '2028-03-15',
    stock: 28,
    doctor: 'Dr. Marcus Lee',
    category: 'Cardiovascular / Cholesterol',
    frequency: 'once_daily' as const,
    times: ['21:00'],
    food_timing: 'anytime' as const,
    unit: 'tablets'
  },
  {
    name: 'Montelukast Sodium',
    generic: 'Montelukast',
    dosage: '10 mg',
    formulation: 'tablet' as const,
    batch: 'BCH-MONT-4421',
    expiry: '2027-11-10',
    stock: 14,
    doctor: 'Dr. Elena Rostova',
    category: 'Respiratory / Asthma',
    frequency: 'once_daily' as const,
    times: ['20:30'],
    food_timing: 'after_food' as const,
    unit: 'tablets'
  }
];
