import React, { useState } from 'react';
import { 
  Check, 
  X, 
  Clock, 
  AlertTriangle, 
  Plus, 
  Flame, 
  Volume2, 
  ChevronRight, 
  Pill, 
  Sparkles,
  Calendar,
  AlertCircle,
  Share2,
  RefreshCw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Medicine, DoseLog, DoseStatus, TimeBucket, User, AppTheme } from '../types';
import { soundManager } from '../utils/audio';

interface HomeDashboardProps {
  user: User;
  medicines: Medicine[];
  doseLogs: DoseLog[];
  onUpdateDoseStatus: (doseLogId: string, status: DoseStatus, skippedReason?: string, snoozeMins?: number) => void;
  onAddMedicine: () => void;
  onOpenCabinet: () => void;
  onOpenSharing: () => void;
  onOpenReminderSettings: (medicine: Medicine) => void;
  onRefillMedicine: (medicineId: string, qty: number) => void;
  currentTheme?: AppTheme;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  user,
  medicines,
  doseLogs,
  onUpdateDoseStatus,
  onAddMedicine,
  onOpenCabinet,
  onOpenSharing,
  onOpenReminderSettings,
  onRefillMedicine,
  currentTheme = 'emerald'
}) => {
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0); // 0 = Today
  const [activeSnoozeModal, setActiveSnoozeModal] = useState<string | null>(null);
  const [activeSkipModal, setActiveSkipModal] = useState<string | null>(null);
  const [skipReason, setSkipReason] = useState('Doctor advised delay');

  const todayStr = '2026-08-18'; // Consistent demo anchor

  // Calculate low stock and expiring medicines
  const lowStockMeds = medicines.filter(m => m.stock_qty <= m.low_stock_threshold);
  const expiringMeds = medicines.filter(m => {
    const exp = new Date(m.expiry_date);
    const now = new Date('2026-08-18');
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 30;
  });

  // Calculate today's dose logs and adherence
  const todayLogs = doseLogs.filter(log => log.scheduled_date === todayStr);
  const takenCount = todayLogs.filter(log => log.status === 'taken').length;
  const totalCount = todayLogs.length || 1;
  const adherencePercent = Math.round((takenCount / totalCount) * 100);

  // Theme Gradients for Hero Card
  const heroGradients: Record<AppTheme, string> = {
    emerald: 'from-teal-800 via-teal-900 to-slate-950 shadow-teal-950/30',
    indigo: 'from-indigo-900 via-slate-900 to-violet-950 shadow-indigo-950/30',
    coral: 'from-rose-900 via-slate-900 to-amber-950 shadow-rose-950/30',
    obsidian: 'from-slate-900 via-slate-950 to-black shadow-black/50'
  };

  const accentRingColors: Record<AppTheme, string> = {
    emerald: '#2dd4bf',
    indigo: '#818cf8',
    coral: '#fb7185',
    obsidian: '#38bdf8'
  };

  // Group today's doses by time buckets
  const timeBuckets: { key: TimeBucket; label: string; timeRange: string; icon: string }[] = [
    { key: 'morning', label: 'Morning', timeRange: '6:00 AM – 12:00 PM', icon: '🌅' },
    { key: 'afternoon', label: 'Afternoon', timeRange: '12:00 PM – 5:00 PM', icon: '☀️' },
    { key: 'evening', label: 'Evening', timeRange: '5:00 PM – 9:00 PM', icon: '🌇' },
    { key: 'night', label: 'Night', timeRange: '9:00 PM – Midnight', icon: '🌙' }
  ];

  const handleTakeDose = (log: DoseLog) => {
    soundManager.playDoseSuccess();
    try {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // safe fallback
    }
    onUpdateDoseStatus(log.id, 'taken');
  };

  const handleConfirmSkip = (logId: string) => {
    onUpdateDoseStatus(logId, 'skipped', skipReason);
    setActiveSkipModal(null);
  };

  const handleConfirmSnooze = (logId: string, mins: number) => {
    soundManager.playSoftBell();
    onUpdateDoseStatus(logId, 'snoozed', undefined, mins);
    setActiveSnoozeModal(null);
  };

  // Days of current week for quick selector
  const weekDays = [
    { day: 'Sun', date: 'Aug 16', isToday: false, offset: -2 },
    { day: 'Mon', date: 'Aug 17', isToday: false, offset: -1 },
    { day: 'Tue', date: 'Aug 18', isToday: true, offset: 0 },
    { day: 'Wed', date: 'Aug 19', isToday: false, offset: 1 },
    { day: 'Thu', date: 'Aug 20', isToday: false, offset: 2 },
    { day: 'Fri', date: 'Aug 21', isToday: false, offset: 3 },
    { day: 'Sat', date: 'Aug 22', isToday: false, offset: 4 }
  ];

  return (
    <div className="space-y-6 pb-24 max-w-4xl mx-auto px-4 sm:px-6 pt-4 animate-in fade-in duration-300">
      
      {/* Top Welcome & Adherence Hero Card */}
      <div className={`bg-gradient-to-br ${heroGradients[currentTheme]} rounded-3xl p-6 sm:p-7 text-white shadow-2xl relative overflow-hidden ring-1 ring-white/10`}>
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-72 h-72 bg-teal-400/10 rounded-full blur-3xl pointer-events-none animate-pulse-subtle" />
        <div className="absolute left-1/3 bottom-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-300 bg-teal-900/60 px-3 py-1 rounded-full border border-teal-500/30 backdrop-blur-xs">
                Today • Tue, Aug 18
              </span>
              <span className="flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-500/40 shadow-xs">
                <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400 animate-pulse" /> 
                <span>12-day streak</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight font-heading">
              Good day, {user.name.split(' ')[0]}
            </h1>
            <p className="text-slate-200 text-xs sm:text-sm mt-1.5 font-medium max-w-md">
              {takenCount === totalCount && totalCount > 0 
                ? "🎉 Fantastic adherence! All scheduled medicines are logged for today."
                : `You have ${totalCount - takenCount} doses remaining to keep your adherence on track.`
              }
            </p>
          </div>

          {/* High-Impact Adherence Circular Meter */}
          <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/15 backdrop-blur-md shadow-inner">
            <div className="relative w-18 h-18 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="36" cy="36" r="30" stroke="rgba(255,255,255,0.15)" strokeWidth="6.5" fill="transparent" />
                <circle
                  cx="36"
                  cy="36"
                  r="30"
                  stroke={accentRingColors[currentTheme]}
                  strokeWidth="6.5"
                  fill="transparent"
                  strokeDasharray={188.5}
                  strokeDashoffset={188.5 - (188.5 * adherencePercent) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out drop-shadow-sm"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-base font-black text-white font-mono-metric">
                  {adherencePercent}%
                </span>
              </div>
            </div>
            <div className="text-left pr-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">Daily Score</p>
              <p className="text-lg font-black text-white font-heading">{takenCount} of {totalCount} Taken</p>
              <p className="text-[11px] text-teal-300 font-semibold">Goal: 100% On-Time</p>
            </div>
          </div>
        </div>

        {/* Weekly Day Selector Strip */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mt-6 pt-5 border-t border-white/15">
          {weekDays.map((d) => {
            const isSelected = selectedDayOffset === d.offset;
            return (
              <button
                key={d.day}
                onClick={() => setSelectedDayOffset(d.offset)}
                className={`py-2 px-1 rounded-2xl text-center transition-all duration-200 ${
                  isSelected 
                    ? 'bg-white text-slate-900 font-black shadow-lg scale-105 ring-2 ring-white/60' 
                    : d.isToday 
                      ? 'bg-white/20 text-white font-bold border border-white/30 hover:bg-white/30' 
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <p className="text-[10px] uppercase font-extrabold tracking-wider">{d.day}</p>
                <p className="text-xs sm:text-sm font-bold mt-0.5">{d.date.split(' ')[1]}</p>
                {d.isToday && <span className="block w-1.5 h-1.5 bg-amber-400 rounded-full mx-auto mt-1 shadow-xs" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Access Feature Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          id="quick-card-add-med"
          onClick={onAddMedicine}
          className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-400 hover:shadow-md transition-all text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <p className="text-xs font-black text-slate-900 font-heading">Add Medicine</p>
            <p className="text-[10px] text-slate-500 font-medium">New schedule / Rx</p>
          </div>
        </button>

        <button
          id="quick-card-cabinet"
          onClick={onOpenCabinet}
          className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-400 hover:shadow-md transition-all text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-black text-slate-900 font-heading">Cabinet ({medicines.length})</p>
            <p className="text-[10px] text-slate-500 font-medium">Stock & refills</p>
          </div>
        </button>

        <button
          id="quick-card-sharing"
          onClick={onOpenSharing}
          className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-emerald-400 hover:shadow-md transition-all text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-black text-slate-900 font-heading">Mutual Aid</p>
            <p className="text-[10px] text-slate-500 font-medium">Verified sharing</p>
          </div>
        </button>

        <button
          id="quick-card-reminder-sound"
          onClick={() => soundManager.playDigitalChime()}
          className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-amber-400 hover:shadow-md transition-all text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Volume2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-black text-slate-900 font-heading">Chime Test</p>
            <p className="text-[10px] text-slate-500 font-medium">Audio alert check</p>
          </div>
        </button>
      </div>

      {/* Stock Alerts & Expiry Warning Banners */}
      <div className="space-y-3">
        
        {/* Low Stock Alert */}
        {lowStockMeds.map(med => (
          <div 
            key={med.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-amber-50 border border-amber-200/80 gap-3 shadow-xs"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase text-amber-800 bg-amber-200/60 px-2 py-0.5 rounded-full">
                    Low Stock Alert
                  </span>
                  <span className="text-xs text-amber-900 font-medium">Refill needed</span>
                </div>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {med.name} — Only <span className="text-amber-700 underline font-extrabold">{med.stock_qty} {med.stock_unit}</span> left
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Threshold set at ≤ {med.low_stock_threshold} {med.stock_unit}. Caregiver notified.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                id={`btn-refill-${med.id}`}
                onClick={() => onRefillMedicine(med.id, 30)}
                className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-bold transition-colors flex items-center gap-1 shadow-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" /> +30 Refill
              </button>
              <button
                id={`btn-share-request-${med.id}`}
                onClick={onOpenSharing}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all flex items-center gap-1 shadow-xs"
              >
                <Share2 className="w-3.5 h-3.5" /> Community Request
              </button>
            </div>
          </div>
        ))}

        {/* Expiry Warning Alert */}
        {expiringMeds.map(med => (
          <div 
            key={med.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-rose-50 border border-rose-200/80 gap-3 shadow-xs"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-rose-100 text-rose-800 shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase text-rose-800 bg-rose-200/70 px-2 py-0.5 rounded-full">
                    Expiring Soon
                  </span>
                  <span className="text-xs text-rose-900 font-medium">Expires in 5 days</span>
                </div>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {med.name} ({med.dosage}) — Expiry: {med.expiry_date}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Do not consume expired prescription antibiotics. Consult your doctor or safely dispose of unused strips.
                </p>
              </div>
            </div>

            <button
              onClick={onOpenCabinet}
              className="self-end sm:self-center px-3 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-800 hover:bg-rose-100 text-xs font-bold transition-colors shadow-xs"
            >
              View in Cabinet
            </button>
          </div>
        ))}

      </div>

      {/* Quick Action Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Today's Schedule</h2>
          <p className="text-xs text-slate-500">Timeline of morning, afternoon, evening & night medicines</p>
        </div>

        <button
          id="btn-add-medicine-header"
          onClick={onAddMedicine}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition-all hover:scale-102 active:scale-98"
        >
          <Plus className="w-4 h-4" />
          <span>Add Medicine</span>
        </button>
      </div>

      {/* Timeline by Time Bucket */}
      <div className="space-y-6">
        {timeBuckets.map(bucket => {
          const bucketLogs = todayLogs.filter(log => log.time_bucket === bucket.key);
          if (bucketLogs.length === 0) return null;

          return (
            <div key={bucket.key} className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{bucket.icon}</span>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">{bucket.label}</h3>
                    <span className="text-[11px] text-slate-500 font-medium">{bucket.timeRange}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                  {bucketLogs.filter(l => l.status === 'taken').length}/{bucketLogs.length} Completed
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {bucketLogs.map(log => {
                  const med = medicines.find(m => m.id === log.medicine_id);
                  if (!med) return null;

                  const isTaken = log.status === 'taken';
                  const isSkipped = log.status === 'skipped';
                  const isSnoozed = log.status === 'snoozed';

                  return (
                    <div
                      key={log.id}
                      id={`dose-card-${log.id}`}
                      className={`p-4 rounded-2xl border transition-all duration-200 ${
                        isTaken
                          ? 'bg-teal-50/50 border-teal-200'
                          : isSkipped
                            ? 'bg-slate-100/60 border-slate-200 opacity-60'
                            : isSnoozed
                              ? 'bg-amber-50/70 border-amber-200'
                              : 'bg-white border-slate-200 shadow-xs hover:border-teal-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        
                        {/* Medicine Icon & Info */}
                        <div className="flex items-start gap-3">
                          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                            isTaken 
                              ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20' 
                              : isSkipped 
                                ? 'bg-slate-300 text-slate-700' 
                                : isSnoozed 
                                  ? 'bg-amber-500 text-white' 
                                  : 'bg-teal-100 text-teal-800'
                          }`}>
                            <Pill className="w-6 h-6" />
                          </div>

                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className={`text-base font-bold leading-tight ${isTaken ? 'text-teal-950 line-through' : 'text-slate-900'}`}>
                                {med.name}
                              </h4>
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                                {med.dosage}
                              </span>
                            </div>

                            <p className="text-xs text-slate-500 mt-0.5">
                              {med.generic_name} • <span className="capitalize">{med.formulation}</span>
                            </p>

                            <div className="flex items-center gap-2 mt-2 text-[11px] font-medium text-slate-600">
                              <span className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md">
                                <Clock className="w-3 h-3 text-slate-500" /> {log.scheduled_time}
                              </span>
                              <span className="capitalize bg-teal-50 text-teal-700 px-2 py-0.5 rounded-md">
                                {med.food_timing.replace('_', ' ')}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div>
                          {isTaken && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-extrabold border border-teal-200">
                              <Check className="w-3.5 h-3.5 stroke-[3]" /> Taken
                            </span>
                          )}
                          {isSkipped && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 text-xs font-bold">
                              <X className="w-3.5 h-3.5" /> Skipped
                            </span>
                          )}
                          {isSnoozed && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold border border-amber-200">
                              <Clock className="w-3.5 h-3.5" /> Snoozed 15m
                            </span>
                          )}
                        </div>

                      </div>

                      {/* Reminder Sound Trigger & Instructions */}
                      {med.instructions && (
                        <p className="text-xs text-slate-500 italic mt-3 bg-slate-50 p-2 rounded-lg border border-slate-100">
                          Note: {med.instructions}
                        </p>
                      )}

                      {/* Action Buttons (Taken / Snooze / Skip) */}
                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                        
                        <button
                          onClick={() => {
                            soundManager.playSound(med.reminder_sound);
                          }}
                          title={`Test sound: ${med.reminder_sound.replace('_', ' ')}`}
                          className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-teal-600 transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Chime Test</span>
                        </button>

                        <div className="flex items-center gap-2">
                          {!isTaken && (
                            <>
                              <button
                                id={`btn-skip-dose-${log.id}`}
                                onClick={() => setActiveSkipModal(log.id)}
                                className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-colors"
                              >
                                Skip
                              </button>

                              <button
                                id={`btn-snooze-dose-${log.id}`}
                                onClick={() => setActiveSnoozeModal(log.id)}
                                className="px-2.5 py-1.5 rounded-xl border border-amber-200 text-amber-800 hover:bg-amber-50 text-xs font-bold transition-colors flex items-center gap-1"
                              >
                                <Clock className="w-3.5 h-3.5" /> Snooze
                              </button>

                              <button
                                id={`btn-take-dose-${log.id}`}
                                onClick={() => handleTakeDose(log)}
                                className="px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold shadow-md shadow-teal-600/20 flex items-center gap-1.5 transition-all hover:scale-102 active:scale-98"
                              >
                                <Check className="w-4 h-4 stroke-[3]" /> Take Now
                              </button>
                            </>
                          )}

                          {isTaken && (
                            <button
                              onClick={() => onUpdateDoseStatus(log.id, 'pending')}
                              className="text-xs text-slate-400 hover:text-slate-700 underline font-medium"
                            >
                              Undo
                            </button>
                          )}
                        </div>

                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Snooze Options Modal */}
      {activeSnoozeModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Snooze Reminder</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              We'll sound a gentle alert when the timer expires so you don't miss this dose.
            </p>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {[10, 15, 30, 60].map(mins => (
                <button
                  key={mins}
                  onClick={() => handleConfirmSnooze(activeSnoozeModal, mins)}
                  className="p-3 rounded-xl border border-slate-200 hover:border-amber-500 hover:bg-amber-50/50 text-slate-800 text-xs font-bold transition-all text-center"
                >
                  {mins === 60 ? '1 Hour' : `${mins} Minutes`}
                </button>
              ))}
            </div>

            <button
              onClick={() => setActiveSnoozeModal(null)}
              className="w-full py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-800 rounded-xl"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Skip Dose Modal */}
      {activeSkipModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center mb-4">
              <X className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Skip This Dose</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Select a reason for logging in your health records & caregiver dashboard.
            </p>

            <div className="space-y-2 mb-4">
              {[
                'Doctor advised to hold',
                'Felt nausea / stomach upset',
                'Fasting for blood test',
                'Out of stock / running late',
                'Other personal reason'
              ].map(reason => (
                <button
                  key={reason}
                  onClick={() => setSkipReason(reason)}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-medium border transition-all ${
                    skipReason === reason 
                      ? 'bg-rose-50 border-rose-300 text-rose-900 font-bold' 
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setActiveSkipModal(null)}
                className="flex-1 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={() => handleConfirmSkip(activeSkipModal)}
                className="flex-1 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md shadow-rose-600/20"
              >
                Confirm Skip
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
