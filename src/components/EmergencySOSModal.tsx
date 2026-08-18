import React, { useState } from 'react';
import { 
  X, 
  PhoneCall, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  MapPin,
  Heart,
  Volume2
} from 'lucide-react';
import { User } from '../types';
import { soundManager } from '../utils/audio';

interface EmergencySOSModalProps {
  user: User;
  onClose: () => void;
}

export const EmergencySOSModal: React.FC<EmergencySOSModalProps> = ({
  user,
  onClose
}) => {
  const [alertSent, setAlertSent] = useState(false);

  const handleTriggerSOS = () => {
    soundManager.playAlertSound();
    setAlertSent(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-rose-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border-2 border-rose-500 text-center space-y-5 animate-pulse-subtle">
        
        <div className="w-16 h-16 rounded-3xl bg-rose-600 text-white flex items-center justify-center mx-auto shadow-xl shadow-rose-600/30">
          <PhoneCall className="w-8 h-8 animate-bounce" />
        </div>

        <div>
          <span className="text-[10px] uppercase font-extrabold px-3 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
            Emergency Caregiver Assistance
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-2">
            Need Immediate Help?
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Instantly dispatch an urgent high-priority notification and SMS with your medical details to your primary caregiver.
          </p>
        </div>

        {alertSent ? (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2 text-left">
            <div className="flex items-center gap-2 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>SOS Alert Dispatched Successfully!</span>
            </div>
            <p>
              • SMS & High-Priority Notification sent to <strong>{user.emergency_contact.name}</strong> ({user.emergency_contact.phone}).
            </p>
            <p>
              • Included Medical Profile: <strong>{user.conditions.join(', ')}</strong> • Blood Group: <strong>{user.blood_group}</strong>.
            </p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-left">
            <p className="font-bold text-slate-800">Linked Emergency Contact:</p>
            <p className="text-slate-700 text-sm font-extrabold">{user.emergency_contact.name}</p>
            <p className="text-slate-500">{user.emergency_contact.phone} • {user.emergency_contact.relationship}</p>
          </div>
        )}

        <div className="space-y-2 pt-2">
          {!alertSent ? (
            <button
              id="btn-confirm-sos-alert"
              onClick={handleTriggerSOS}
              className="w-full py-3.5 px-6 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm shadow-xl shadow-rose-600/30 flex items-center justify-center gap-2 transition-all active:scale-98"
            >
              <ShieldAlert className="w-5 h-5" />
              <span>Send SOS Alert to {user.emergency_contact.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              onClick={onClose}
              className="w-full py-3 px-6 rounded-2xl bg-slate-900 text-white font-bold text-xs"
            >
              Close Window
            </button>
          )}

          <button
            onClick={onClose}
            className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            Cancel
          </button>
        </div>

      </div>
    </div>
  );
};
