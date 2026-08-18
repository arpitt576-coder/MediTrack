import React, { useState } from 'react';
import { 
  HeartHandshake, 
  PhoneCall, 
  Send, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Flame, 
  Plus, 
  Pill, 
  Sparkles, 
  ChevronRight,
  ShieldAlert,
  UserCheck,
  Calendar
} from 'lucide-react';
import { CaregiverPatient, Medicine, DoseLog, User } from '../types';
import { soundManager } from '../utils/audio';

interface CaregiverViewProps {
  user: User;
  patients: CaregiverPatient[];
  medicines: Medicine[];
  doseLogs: DoseLog[];
  onAddPatient: (code: string) => void;
  onSendNudge: (patientId: string, message: string) => void;
  onSwitchToPatientView: () => void;
}

export const CaregiverView: React.FC<CaregiverViewProps> = ({
  patients,
  medicines,
  doseLogs,
  onAddPatient,
  onSendNudge,
  onSwitchToPatientView
}) => {
  const [selectedPatientId, setSelectedPatientId] = useState<string>(patients[0]?.id || 'user_01');
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [patientInviteCode, setPatientInviteCode] = useState('');
  const [nudgeSentToast, setNudgeSentToast] = useState<string | null>(null);

  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  const handleNudge = (patient: CaregiverPatient, text?: string) => {
    soundManager.playDigitalChime();
    const msg = text || `Gentle reminder from family: Please remember to take your scheduled dose!`;
    onSendNudge(patient.id, msg);
    setNudgeSentToast(`Sent gentle nudge reminder to ${patient.name}`);
    setTimeout(() => setNudgeSentToast(null), 3500);
  };

  const handleCall = (phone: string) => {
    soundManager.playSoftBell();
    setNudgeSentToast(`Calling ${phone}...`);
    setTimeout(() => setNudgeSentToast(null), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-24 space-y-6">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-600/40">
              Caregiver Guardian Portal
            </span>
            <span className="text-xs text-indigo-200">Active Monitoring</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Family & Patient Adherence
          </h1>
          <p className="text-indigo-100/80 text-xs sm:text-sm mt-1">
            Stay connected with your loved ones' medicine schedules and receive real-time missed-dose alerts.
          </p>
        </div>

        <button
          id="btn-link-new-patient"
          onClick={() => setShowAddPatientModal(true)}
          className="px-4 py-2.5 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold text-xs shadow-lg shadow-indigo-500/25 flex items-center gap-1.5 self-start sm:self-auto transition-all"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Link New Patient</span>
        </button>
      </div>

      {/* Toast */}
      {nudgeSentToast && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-md animate-bounce-short">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{nudgeSentToast}</span>
        </div>
      )}

      {/* Patient Cards Selector Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {patients.map(patient => {
          const isSelected = patient.id === selectedPatientId;
          return (
            <div
              key={patient.id}
              onClick={() => setSelectedPatientId(patient.id)}
              className={`p-4 rounded-3xl border transition-all cursor-pointer flex items-center justify-between ${
                isSelected 
                  ? 'bg-indigo-50/70 border-indigo-500 shadow-md ring-2 ring-indigo-500/20' 
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <img
                  src={patient.avatar}
                  alt={patient.name}
                  className="w-12 h-12 rounded-2xl object-cover ring-2 ring-indigo-300"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">{patient.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">{patient.relationship} • {patient.age} yrs</p>
                  <p className="text-[11px] font-bold text-indigo-700 mt-0.5">
                    {patient.total_taken_today}/{patient.total_scheduled_today} Taken Today
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className={`text-base font-extrabold ${patient.adherence_week >= 90 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {patient.adherence_week}%
                </span>
                <p className="text-[10px] text-slate-400">Weekly rate</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Patient Deep View */}
      {selectedPatient && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left 2 Columns: Adherence Dashboard & Alert Log */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Quick Health Summary & Adherence Rate */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-slate-900">{selectedPatient.name}</h2>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                      {selectedPatient.relationship}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Phone: {selectedPatient.phone}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="btn-call-patient"
                    onClick={() => handleCall(selectedPatient.phone)}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Call</span>
                  </button>

                  <button
                    id="btn-nudge-patient"
                    onClick={() => handleNudge(selectedPatient)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Reminder Nudge</span>
                  </button>
                </div>
              </div>

              {/* Weekly Adherence Bars */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-slate-700">Weekly Adherence Score</span>
                  <span className="font-extrabold text-indigo-700">{selectedPatient.adherence_week}% Target Compliance</span>
                </div>

                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 to-indigo-600 rounded-full transition-all duration-700"
                    style={{ width: `${selectedPatient.adherence_week}%` }}
                  />
                </div>

                {/* Day-by-day indicators */}
                <div className="grid grid-cols-7 gap-2 mt-4 text-center">
                  {[
                    { day: 'Wed', rate: '100%', ok: true },
                    { day: 'Thu', rate: '100%', ok: true },
                    { day: 'Fri', rate: '100%', ok: true },
                    { day: 'Sat', rate: '75%', ok: false },
                    { day: 'Sun', rate: '100%', ok: true },
                    { day: 'Mon', rate: '100%', ok: true },
                    { day: 'Tue (Today)', rate: '100%', ok: true }
                  ].map(d => (
                    <div key={d.day} className={`p-2 rounded-xl border ${d.ok ? 'bg-emerald-50/60 border-emerald-200' : 'bg-amber-50/60 border-amber-200'}`}>
                      <p className="text-[10px] font-bold text-slate-500 truncate">{d.day}</p>
                      <p className={`text-xs font-extrabold mt-0.5 ${d.ok ? 'text-emerald-700' : 'text-amber-700'}`}>{d.rate}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Real-time Alert Log */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>Real-Time Alert & Escalation Log</span>
                </h3>
                <span className="text-xs text-slate-400 font-semibold">{selectedPatient.active_alerts.length} Active</span>
              </div>

              <div className="space-y-3">
                {selectedPatient.active_alerts.map(alert => (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      alert.severity === 'high' 
                        ? 'bg-rose-50/70 border-rose-200 text-rose-950' 
                        : 'bg-amber-50/70 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-xl shrink-0 ${alert.severity === 'high' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold">{alert.text}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Reported: {alert.time}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleNudge(selectedPatient, `Reminder: ${alert.text}`)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-50 shadow-xs self-end sm:self-auto"
                    >
                      Send Nudge
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Tracked Medicines & Next Dose */}
          <div className="space-y-6">
            
            {/* Next Scheduled Dose */}
            <div className="bg-gradient-to-br from-teal-700 to-indigo-800 rounded-3xl p-5 text-white shadow-md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold text-teal-200 bg-teal-900/60 px-2 py-0.5 rounded-md">
                  Next Scheduled Dose
                </span>
                <Clock className="w-4 h-4 text-teal-300" />
              </div>
              <p className="text-2xl font-extrabold">{selectedPatient.next_dose_time}</p>
              <p className="text-xs text-teal-100/80 mt-1">
                Metformin HCl (500mg) & Atorvastatin (20mg) scheduled for bedtime.
              </p>
            </div>

            {/* Tracked Medicines List */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Tracked Medicines ({medicines.length})
                </h3>
              </div>

              <div className="space-y-2.5">
                {medicines.map(med => (
                  <div
                    key={med.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs">
                        <Pill className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{med.name}</p>
                        <p className="text-[11px] text-slate-500">{med.dosage} • {med.times.length}x/day</p>
                      </div>
                    </div>

                    <span className="font-extrabold text-slate-700">
                      {med.stock_qty} left
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Link New Patient Modal */}
      {showAddPatientModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100">
            <h3 className="text-base font-bold text-slate-900">Link Patient Care Profile</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Enter the unique invite code generated on your patient's MediTrack app (e.g. MT-CARE-8842).
            </p>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (patientInviteCode.trim()) {
                onAddPatient(patientInviteCode.trim());
                setShowAddPatientModal(false);
                setPatientInviteCode('');
              }
            }} className="space-y-4">
              <input
                type="text"
                required
                value={patientInviteCode}
                onChange={(e) => setPatientInviteCode(e.target.value)}
                placeholder="e.g. MT-CARE-8842"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-sm font-bold uppercase text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddPatientModal(false)}
                  className="flex-1 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-600/20"
                >
                  Link Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
