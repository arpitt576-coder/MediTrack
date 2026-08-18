import React, { useState, useEffect } from 'react';
import { 
  User, 
  UserRole, 
  Medicine, 
  DoseLog, 
  DoseStatus, 
  ShareListing, 
  ShareRequest, 
  ChatMessage, 
  NotificationItem, 
  CaregiverPatient,
  AppTheme
} from './types';
import { loadStoredData, saveStoredData, resetToDemoData } from './utils/storage';
import { Navbar } from './components/Navbar';
import { BottomNav, NavTab } from './components/BottomNav';
import { OnboardingAuth } from './components/OnboardingAuth';
import { HomeDashboard } from './components/HomeDashboard';
import { MedicineCabinet } from './components/MedicineCabinet';
import { AddEditMedicineModal } from './components/AddEditMedicineModal';
import { ReminderSettingsModal } from './components/ReminderSettingsModal';
import { CommunitySharingHub } from './components/CommunitySharingHub';
import { SafetyVerificationModal } from './components/SafetyVerificationModal';
import { ExchangeChatModal } from './components/ExchangeChatModal';
import { CaregiverView } from './components/CaregiverView';
import { ProfileSettings } from './components/ProfileSettings';
import { NotificationDrawer } from './components/NotificationDrawer';
import { EmergencySOSModal } from './components/EmergencySOSModal';
import { soundManager } from './utils/audio';

export default function App() {
  // Load initial persisted state
  const initialData = loadStoredData();

  const [user, setUser] = useState<User>(initialData.user);
  const [theme, setTheme] = useState<AppTheme>(initialData.user.theme || 'emerald');
  const [medicines, setMedicines] = useState<Medicine[]>(initialData.medicines);
  const [doseLogs, setDoseLogs] = useState<DoseLog[]>(initialData.doseLogs);
  const [shareListings, setShareListings] = useState<ShareListing[]>(initialData.shareListings);
  const [shareRequests, setShareRequests] = useState<ShareRequest[]>(initialData.shareRequests);
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>(initialData.chatMessages);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialData.notifications);
  const [caregiverPatients, setCaregiverPatients] = useState<CaregiverPatient[]>(initialData.caregiverPatients);

  // App Navigation & Modals
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [isMobileFrame, setIsMobileFrame] = useState(false);
  
  // Modals state
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [reminderTargetMed, setReminderTargetMed] = useState<Medicine | null>(null);
  const [donateTargetMed, setDonateTargetMed] = useState<Medicine | null>(null);
  const [showDonateModal, setShowDonateModal] = useState(false);
  const [activeChatRequest, setActiveChatRequest] = useState<ShareRequest | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showEmergencySOS, setShowEmergencySOS] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync to LocalStorage
  useEffect(() => {
    saveStoredData({
      user,
      medicines,
      doseLogs,
      shareListings,
      shareRequests,
      chatMessages,
      notifications,
      caregiverPatients
    });
  }, [user, medicines, doseLogs, shareListings, shareRequests, chatMessages, notifications, caregiverPatients]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 1. Dose status update handler (Taken, Skipped, Snoozed)
  const handleUpdateDoseStatus = (
    doseLogId: string, 
    status: DoseStatus, 
    skippedReason?: string, 
    snoozeMins?: number
  ) => {
    const log = doseLogs.find(l => l.id === doseLogId);
    if (!log) return;

    const updatedLogs = doseLogs.map(l => {
      if (l.id === doseLogId) {
        return {
          ...l,
          status,
          logged_at: status === 'taken' ? new Date().toISOString() : l.logged_at,
          skipped_reason: skippedReason,
          snoozed_until: snoozeMins ? `+${snoozeMins}m` : undefined
        };
      }
      return l;
    });
    setDoseLogs(updatedLogs);

    // If marked taken, decrement medicine stock quantity
    if (status === 'taken' && log.status !== 'taken') {
      setMedicines(prev => prev.map(m => {
        if (m.id === log.medicine_id) {
          const newQty = Math.max(0, m.stock_qty - 1);
          if (newQty <= m.low_stock_threshold) {
            // Push low stock notification
            const newNotif: NotificationItem = {
              id: `notif_${Date.now()}`,
              user_id: user.id,
              type: 'low_stock',
              title: `Low Stock: ${m.name}`,
              body: `Only ${newQty} ${m.stock_unit} remaining in your medicine cabinet.`,
              sent_at: 'Just now',
              read: false,
              medicine_id: m.id
            };
            setNotifications(n => [newNotif, ...n]);
          }
          return { ...m, stock_qty: newQty };
        }
        return m;
      }));
      showToast('✓ Dose marked as taken! Inventory updated.');
    } else if (status === 'skipped') {
      showToast(`Logged dose skipped (${skippedReason || 'Personal reason'}).`);
    } else if (status === 'snoozed') {
      showToast(`Reminder snoozed for ${snoozeMins || 15} minutes.`);
    }
  };

  // 2. Add / Edit Medicine
  const handleSaveMedicine = (newOrUpdatedMed: Medicine) => {
    const exists = medicines.some(m => m.id === newOrUpdatedMed.id);
    if (exists) {
      setMedicines(prev => prev.map(m => m.id === newOrUpdatedMed.id ? newOrUpdatedMed : m));
      showToast(`Updated ${newOrUpdatedMed.name}`);
    } else {
      setMedicines(prev => [newOrUpdatedMed, ...prev]);
      
      // Auto create today's scheduled dose logs
      const newLogs: DoseLog[] = newOrUpdatedMed.times.map((t, idx) => {
        const hour = parseInt(t.split(':')[0]);
        let bucket: DoseLog['time_bucket'] = 'morning';
        if (hour >= 12 && hour < 17) bucket = 'afternoon';
        else if (hour >= 17 && hour < 21) bucket = 'evening';
        else if (hour >= 21 || hour < 6) bucket = 'night';

        return {
          id: `log_${newOrUpdatedMed.id}_${idx}_${Date.now()}`,
          medicine_id: newOrUpdatedMed.id,
          scheduled_date: '2026-08-18',
          scheduled_time: t,
          time_bucket: bucket,
          status: 'pending'
        };
      });
      setDoseLogs(prev => [...prev, ...newLogs]);
      showToast(`Added ${newOrUpdatedMed.name} to schedule & cabinet.`);
    }
    setShowAddEditModal(false);
    setEditingMedicine(null);
  };

  // 3. Delete Medicine
  const handleDeleteMedicine = (id: string) => {
    const target = medicines.find(m => m.id === id);
    setMedicines(prev => prev.filter(m => m.id !== id));
    setDoseLogs(prev => prev.filter(l => l.medicine_id !== id));
    showToast(`Removed ${target?.name || 'medicine'} from cabinet.`);
  };

  // 4. Refill Medicine Stock
  const handleRefillMedicine = (id: string, qty: number) => {
    setMedicines(prev => prev.map(m => {
      if (m.id === id) {
        return { ...m, stock_qty: m.stock_qty + qty };
      }
      return m;
    }));
    soundManager.playSoftBell();
    showToast(`Added +${qty} units to stock.`);
  };

  // 5. Submit community share listing
  const handleConfirmCommunityListing = (listingData: Partial<ShareListing>) => {
    const newListing: ShareListing = {
      id: `share_${Date.now()}`,
      medicine_name: listingData.medicine_name || 'Generic Medicine',
      generic_name: listingData.generic_name || '',
      dosage: listingData.dosage || '500mg',
      formulation: listingData.formulation || 'tablet',
      donor_id: user.id,
      donor_name: listingData.donor_anonymous ? 'Anonymous Neighbor' : user.name,
      donor_anonymous: !!listingData.donor_anonymous,
      donor_avatar: user.avatar,
      donor_rating: 5.0,
      distance_km: 0.8,
      city_area: 'Berkeley Local District',
      quantity_available: listingData.quantity_available || 10,
      unit: listingData.unit || 'tablets',
      expiry_date: listingData.expiry_date || '2027-06-30',
      batch_no: listingData.batch_no || 'BCH-DEMO-991',
      photo_url: listingData.photo_url || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=80',
      status: 'pending_review',
      verification_checklist: listingData.verification_checklist || {
        unopened_sealed: true,
        expiry_visible: true,
        proper_storage: true,
        clear_photo_attached: true
      },
      created_at: '2026-08-18'
    };

    setShareListings(prev => [newListing, ...prev]);
    setShowDonateModal(false);
    setDonateTargetMed(null);
    soundManager.playDigitalChime();
    showToast('Listing submitted! Under Pharmacist Moderator safety review.');
  };

  // 6. Request Medicine from community
  const handleRequestMedicine = (listing: ShareListing, reason: string) => {
    const threadId = `thread_${Date.now()}`;
    const newRequest: ShareRequest = {
      id: `req_${Date.now()}`,
      listing_id: listing.id,
      listing,
      requester_id: user.id,
      requester_name: user.name,
      requester_phone: user.phone,
      reason,
      status: 'accepted', // Instant demo acceptance
      chat_thread_id: threadId,
      created_at: '2026-08-18',
      pickup_spot: 'Alta Bates Community Pharmacy Lobby'
    };

    // Initial greeting chat message
    const initialMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      thread_id: threadId,
      sender_id: listing.donor_id,
      sender_name: listing.donor_name,
      message: `Hello ${user.name}! I approved your request for ${listing.medicine_name}. The blister pack is unopened and sealed. When are you available to meet at the pharmacy?`,
      timestamp: 'Just now'
    };

    setShareRequests(prev => [newRequest, ...prev]);
    setChatMessages(prev => ({
      ...prev,
      [threadId]: [initialMsg]
    }));

    soundManager.playDigitalChime();
    showToast(`Request sent to ${listing.donor_name}! Safe chat is now open.`);
    setActiveChatRequest(newRequest);
  };

  // 7. Chat Send message
  const handleSendMessage = (threadId: string, message: string, isLocation?: boolean, locName?: string) => {
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      thread_id: threadId,
      sender_id: user.id,
      sender_name: user.name,
      message,
      timestamp: 'Just now',
      is_location: isLocation,
      location_name: locName
    };

    setChatMessages(prev => ({
      ...prev,
      [threadId]: [...(prev[threadId] || []), newMsg]
    }));
  };

  // 8. Complete Exchange
  const handleCompleteExchange = (requestId: string) => {
    setShareRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'completed' } : r));
    showToast('🎉 Medicine exchange marked as completed!');
  };

  // 9. Admin Moderator approve/reject
  const handleApproveListing = (listingId: string) => {
    setShareListings(prev => prev.map(l => l.id === listingId ? { ...l, status: 'approved' } : l));
    soundManager.playDoseSuccess();
    showToast('Listing verified & published live to Community Hub.');
  };

  const handleRejectListing = (listingId: string, reason: string) => {
    setShareListings(prev => prev.map(l => l.id === listingId ? { ...l, status: 'rejected', moderator_note: reason } : l));
    showToast('Listing rejected.');
  };

  // 10. Caregiver actions
  const handleAddPatientCaregiver = (code: string) => {
    const newPatient: CaregiverPatient = {
      id: `patient_${Date.now()}`,
      name: 'Margaret Taylor',
      age: 72,
      relationship: 'Aunt',
      phone: '+1 (555) 432-8765',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      adherence_week: 88,
      total_scheduled_today: 3,
      total_taken_today: 2,
      missed_today: 0,
      next_dose_time: '19:00',
      medicines_count: 3,
      active_alerts: []
    };
    setCaregiverPatients(prev => [...prev, newPatient]);
    showToast(`Linked patient profile via code: ${code}`);
  };

  const handleSendNudge = (patientId: string, text: string) => {
    // Also push a notification into the feed
    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}`,
      user_id: patientId,
      type: 'caregiver_alert',
      title: 'Family Caregiver Nudge',
      body: text,
      sent_at: 'Just now',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Reset demo
  const handleResetData = () => {
    const fresh = resetToDemoData();
    setUser(fresh.user);
    setMedicines(fresh.medicines);
    setDoseLogs(fresh.doseLogs);
    setShareListings(fresh.shareListings);
    setShareRequests(fresh.shareRequests);
    setChatMessages(fresh.chatMessages);
    setNotifications(fresh.notifications);
    setCaregiverPatients(fresh.caregiverPatients);
    showToast('Reset to default MediTrack demo data.');
  };

  const pendingQueueCount = shareListings.filter(l => l.status === 'pending_review').length;

  return (
    <div className={`min-h-screen theme-${theme} bg-ambient-mesh ${user.high_contrast ? 'contrast-125' : ''} text-slate-900 flex flex-col transition-colors duration-300`}>
      
      {/* Onboarding Flow */}
      {isOnboarding ? (
        <OnboardingAuth
          currentUser={user}
          onComplete={(updatedUser) => {
            setUser(updatedUser);
            setIsOnboarding(false);
            showToast(`Welcome to MediTrack, ${updatedUser.name.split(' ')[0]}!`);
          }}
          onSkipToDashboard={() => setIsOnboarding(false)}
        />
      ) : (
        /* Main Application Frame */
        <div className="flex-1 flex flex-col">
          
          {/* Top Global Navigation Bar */}
          <Navbar
            user={user}
            onRoleChange={(newRole) => {
              setUser(prev => ({ ...prev, role: newRole }));
              if (newRole === 'caregiver') setActiveTab('caregiver');
              else if (newRole === 'admin') setActiveTab('admin_queue');
              else if (newRole === 'community_member') setActiveTab('community');
              else setActiveTab('home');
              showToast(`Switched active profile mode to ${newRole}`);
            }}
            notifications={notifications}
            onOpenNotifications={() => setShowNotifications(true)}
            onOpenProfile={() => setActiveTab('profile')}
            onEmergencyAlert={() => setShowEmergencySOS(true)}
            isMobileFrame={isMobileFrame}
            onToggleDeviceFrame={() => setIsMobileFrame(!isMobileFrame)}
            onResetData={handleResetData}
            currentTheme={theme}
            onThemeChange={(newTheme) => {
              setTheme(newTheme);
              setUser(prev => ({ ...prev, theme: newTheme }));
            }}
          />

          {/* Toast Banner */}
          {toastMessage && (
            <div className="fixed top-18 right-4 z-50 bg-slate-900/90 backdrop-blur-md text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold flex items-center gap-2 animate-bounce-short">
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Device Mockup Wrapper if enabled */}
          <main className={`flex-1 ${isMobileFrame ? 'max-w-md mx-auto my-4 w-full bg-white rounded-3xl shadow-2xl border-4 border-slate-800 overflow-hidden min-h-[800px]' : 'w-full'}`}>
            
            {/* Screen 2: Home Dashboard */}
            {activeTab === 'home' && (
              <HomeDashboard
                user={user}
                medicines={medicines}
                doseLogs={doseLogs}
                onUpdateDoseStatus={handleUpdateDoseStatus}
                onAddMedicine={() => {
                  setEditingMedicine(null);
                  setShowAddEditModal(true);
                }}
                onOpenCabinet={() => setActiveTab('cabinet')}
                onOpenSharing={() => setActiveTab('community')}
                onOpenReminderSettings={(med) => setReminderTargetMed(med)}
                onRefillMedicine={handleRefillMedicine}
                currentTheme={theme}
              />
            )}

            {/* Screen 5: Medicine Cabinet */}
            {activeTab === 'cabinet' && (
              <MedicineCabinet
                user={user}
                medicines={medicines}
                doseLogs={doseLogs}
                onAddMedicine={() => {
                  setEditingMedicine(null);
                  setShowAddEditModal(true);
                }}
                onEditMedicine={(med) => {
                  setEditingMedicine(med);
                  setShowAddEditModal(true);
                }}
                onDeleteMedicine={handleDeleteMedicine}
                onRefillMedicine={handleRefillMedicine}
                onStartShareDonation={(med) => {
                  setDonateTargetMed(med);
                  setShowDonateModal(true);
                }}
                onOpenReminderSettings={(med) => setReminderTargetMed(med)}
              />
            )}

            {/* Screen 6 & 7: Community Sharing Hub & Admin Safety Queue */}
            {(activeTab === 'community' || activeTab === 'admin_queue') && (
              <CommunitySharingHub
                user={user}
                shareListings={shareListings}
                shareRequests={shareRequests}
                medicines={medicines}
                onStartDonation={() => {
                  setDonateTargetMed(null);
                  setShowDonateModal(true);
                }}
                onRequestMedicine={handleRequestMedicine}
                onOpenChat={(req) => setActiveChatRequest(req)}
                onApproveListing={handleApproveListing}
                onRejectListing={handleRejectListing}
              />
            )}

            {/* Screen 9: Caregiver View */}
            {activeTab === 'caregiver' && (
              <CaregiverView
                user={user}
                patients={caregiverPatients}
                medicines={medicines}
                doseLogs={doseLogs}
                onAddPatient={handleAddPatientCaregiver}
                onSendNudge={handleSendNudge}
                onSwitchToPatientView={() => {
                  setUser(prev => ({ ...prev, role: 'patient' }));
                  setActiveTab('home');
                }}
              />
            )}

            {/* Screen 10: Profile & Settings */}
            {activeTab === 'profile' && (
              <ProfileSettings
                user={user}
                onUpdateUser={(updated) => {
                  setUser(updated);
                  if (updated.theme) setTheme(updated.theme);
                  showToast('Profile and settings updated.');
                }}
                onResetDemoData={handleResetData}
                onOpenReminderSoundTest={() => soundManager.playGentleHarp()}
                currentTheme={theme}
                onThemeChange={(newTheme) => {
                  setTheme(newTheme);
                  setUser(prev => ({ ...prev, theme: newTheme }));
                }}
              />
            )}

          </main>

          {/* Bottom Tab Navigation Bar */}
          <BottomNav
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            onAddMedicine={() => {
              setEditingMedicine(null);
              setShowAddEditModal(true);
            }}
            userRole={user.role}
            pendingReviewsCount={pendingQueueCount}
            currentTheme={theme}
          />

          {/* MODALS */}

          {/* Screen 3: Add/Edit Medicine Modal with QR / Barcode Scanner */}
          {showAddEditModal && (
            <AddEditMedicineModal
              initialMedicine={editingMedicine}
              onSave={handleSaveMedicine}
              onClose={() => {
                setShowAddEditModal(false);
                setEditingMedicine(null);
              }}
            />
          )}

          {/* Screen 4: Reminder & Alarm Settings Modal */}
          {reminderTargetMed && (
            <ReminderSettingsModal
              medicine={reminderTargetMed}
              onSave={(updatedMed) => {
                setMedicines(prev => prev.map(m => m.id === updatedMed.id ? updatedMed : m));
                setReminderTargetMed(null);
                showToast('Reminder preferences saved.');
              }}
              onClose={() => setReminderTargetMed(null)}
            />
          )}

          {/* Screen 7: Safety Verification & Donation Flow Modal */}
          {showDonateModal && (
            <SafetyVerificationModal
              medicineToDonate={donateTargetMed}
              onConfirmListing={handleConfirmCommunityListing}
              onClose={() => {
                setShowDonateModal(false);
                setDonateTargetMed(null);
              }}
            />
          )}

          {/* Screen 8: Exchange Chat Modal */}
          {activeChatRequest && (
            <ExchangeChatModal
              request={activeChatRequest}
              currentUser={user}
              chatMessages={chatMessages[activeChatRequest.chat_thread_id] || []}
              onSendMessage={handleSendMessage}
              onCompleteExchange={handleCompleteExchange}
              onClose={() => setActiveChatRequest(null)}
            />
          )}

          {/* Notifications Slide-Over Drawer */}
          <NotificationDrawer
            isOpen={showNotifications}
            notifications={notifications}
            onClose={() => setShowNotifications(false)}
            onMarkAllAsRead={() => {
              setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            }}
            onClearNotifications={() => setNotifications([])}
            onSelectNotification={(notif) => {
              setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
              setShowNotifications(false);
              if (notif.type === 'low_stock' || notif.type === 'expiry_warning') {
                setActiveTab('cabinet');
              } else if (notif.type === 'share_request' || notif.type === 'share_approved') {
                setActiveTab('community');
              } else if (notif.type === 'caregiver_alert') {
                setActiveTab('caregiver');
              } else {
                setActiveTab('home');
              }
            }}
          />

          {/* Emergency SOS Modal */}
          {showEmergencySOS && (
            <EmergencySOSModal
              user={user}
              onClose={() => setShowEmergencySOS(false)}
            />
          )}

        </div>
      )}

    </div>
  );
}
