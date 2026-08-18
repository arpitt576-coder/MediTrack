import {
  INITIAL_USER,
  INITIAL_MEDICINES,
  INITIAL_DOSE_LOGS,
  INITIAL_SHARE_LISTINGS,
  INITIAL_SHARE_REQUESTS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_NOTIFICATIONS,
  SAMPLE_PATIENTS_FOR_CAREGIVER
} from '../data/initialData';
import { User, Medicine, DoseLog, ShareListing, ShareRequest, NotificationItem, CaregiverPatient, ChatMessage } from '../types';

const STORAGE_KEYS = {
  USER: 'meditrack_user',
  MEDICINES: 'meditrack_medicines',
  DOSE_LOGS: 'meditrack_dose_logs',
  SHARE_LISTINGS: 'meditrack_share_listings',
  SHARE_REQUESTS: 'meditrack_share_requests',
  CHAT_MESSAGES: 'meditrack_chat_messages',
  NOTIFICATIONS: 'meditrack_notifications',
  CAREGIVER_PATIENTS: 'meditrack_caregiver_patients',
  ACTIVE_TAB: 'meditrack_active_tab',
  VIEW_DEVICE_MODE: 'meditrack_view_device_mode'
};

export const loadStoredData = () => {
  try {
    const user: User = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || 'null') || INITIAL_USER;
    const medicines: Medicine[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEDICINES) || 'null') || INITIAL_MEDICINES;
    const doseLogs: DoseLog[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOSE_LOGS) || 'null') || INITIAL_DOSE_LOGS;
    const shareListings: ShareListing[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHARE_LISTINGS) || 'null') || INITIAL_SHARE_LISTINGS;
    const shareRequests: ShareRequest[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHARE_REQUESTS) || 'null') || INITIAL_SHARE_REQUESTS;
    const chatMessages: Record<string, ChatMessage[]> = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHAT_MESSAGES) || 'null') || INITIAL_CHAT_MESSAGES;
    const notifications: NotificationItem[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || 'null') || INITIAL_NOTIFICATIONS;
    const caregiverPatients: CaregiverPatient[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.CAREGIVER_PATIENTS) || 'null') || SAMPLE_PATIENTS_FOR_CAREGIVER;

    return {
      user,
      medicines,
      doseLogs,
      shareListings,
      shareRequests,
      chatMessages,
      notifications,
      caregiverPatients
    };
  } catch {
    return {
      user: INITIAL_USER,
      medicines: INITIAL_MEDICINES,
      doseLogs: INITIAL_DOSE_LOGS,
      shareListings: INITIAL_SHARE_LISTINGS,
      shareRequests: INITIAL_SHARE_REQUESTS,
      chatMessages: INITIAL_CHAT_MESSAGES,
      notifications: INITIAL_NOTIFICATIONS,
      caregiverPatients: SAMPLE_PATIENTS_FOR_CAREGIVER
    };
  }
};

export const saveStoredData = (data: {
  user?: User;
  medicines?: Medicine[];
  doseLogs?: DoseLog[];
  shareListings?: ShareListing[];
  shareRequests?: ShareRequest[];
  chatMessages?: Record<string, ChatMessage[]>;
  notifications?: NotificationItem[];
  caregiverPatients?: CaregiverPatient[];
}) => {
  try {
    if (data.user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
    if (data.medicines) localStorage.setItem(STORAGE_KEYS.MEDICINES, JSON.stringify(data.medicines));
    if (data.doseLogs) localStorage.setItem(STORAGE_KEYS.DOSE_LOGS, JSON.stringify(data.doseLogs));
    if (data.shareListings) localStorage.setItem(STORAGE_KEYS.SHARE_LISTINGS, JSON.stringify(data.shareListings));
    if (data.shareRequests) localStorage.setItem(STORAGE_KEYS.SHARE_REQUESTS, JSON.stringify(data.shareRequests));
    if (data.chatMessages) localStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify(data.chatMessages));
    if (data.notifications) localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(data.notifications));
    if (data.caregiverPatients) localStorage.setItem(STORAGE_KEYS.CAREGIVER_PATIENTS, JSON.stringify(data.caregiverPatients));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
};

export const resetToDemoData = () => {
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.MEDICINES);
  localStorage.removeItem(STORAGE_KEYS.DOSE_LOGS);
  localStorage.removeItem(STORAGE_KEYS.SHARE_LISTINGS);
  localStorage.removeItem(STORAGE_KEYS.SHARE_REQUESTS);
  localStorage.removeItem(STORAGE_KEYS.CHAT_MESSAGES);
  localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
  localStorage.removeItem(STORAGE_KEYS.CAREGIVER_PATIENTS);
  return loadStoredData();
};
