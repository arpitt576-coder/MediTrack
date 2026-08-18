import React, { useState } from 'react';
import { 
  X, 
  Bell, 
  Volume2, 
  Clock, 
  HeartHandshake, 
  Check, 
  Smartphone, 
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { Medicine, ReminderSound } from '../types';
import { soundManager } from '../utils/audio';

interface ReminderSettingsModalProps {
  medicine: Medicine;
  onSave: (updatedMedicine: Medicine) => void;
  onClose: () => void;
}

export const ReminderSettingsModal: React.FC<ReminderSettingsModalProps> = ({
  medicine,
  onSave,
  onClose
}) => {
  const [enabled, setEnabled] = useState(medicine.reminder_enabled);
  const [sound, setSound] = useState<ReminderSound>(medicine.reminder_sound || 'gentle_harp');
  const [notifyCaregiver, setNotifyCaregiver] = useState(medicine.notify_caregiver_on_miss);
  const [missThresholdMins, setMissThresholdMins] = useState(30);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [testAlertShowing, setTestAlertShowing] = useState(false);

  const soundsList: { id: ReminderSound; label: string; desc: string }[] = [
    { id: 'gentle_harp', label: 'Gentle Harp', desc: 'Calm, melodic rising arpeggio (Elderly-friendly)' },
    { id: 'digital_chime', label: 'Digital Chime', desc: 'Crisp, modern medical electronic tones' },
    { id: 'soft_bell', label: 'Soft Bell', desc: 'Warm resonant acoustic chime' },
    { id: 'marimba', label: 'Warm Marimba', desc: 'Playful, friendly rhythmic pulses' }
  ];

  const handleTestSound = (soundType: ReminderSound) => {
    soundManager.playSound(soundType);
  };

  const handleSimulateIncomingAlarm = () => {
    soundManager.playSound(sound);
    setTestAlertShowing(true);
  };

  const handleSave = () => {
    onSave({
      ...medicine,
      reminder_enabled: enabled,
      reminder_sound: sound,
      notify_caregiver_on_miss: notifyCaregiver
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 flex flex-col overflow-hidden my-auto">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-600/20">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Reminder & Alarm Settings</h2>
              <p className="text-xs text-slate-500">{medicine.name} ({medicine.dosage})</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
          
          {/* Main Toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-teal-50/70 border border-teal-200">
            <div>
              <h3 className="text-sm font-bold text-teal-950">Enable Dose Reminders</h3>
              <p className="text-xs text-teal-700">Receive audio & visual alarms at {medicine.times.join(', ')}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={enabled} 
                onChange={(e) => setEnabled(e.target.checked)} 
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600" />
            </label>
          </div>

          {enabled && (
            <>
              {/* Sound Melody Selection */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Chime Melody</h4>
                  <span className="text-[11px] text-teal-700 font-semibold">Tap to preview sound</span>
                </div>

                <div className="space-y-2">
                  {soundsList.map(item => {
                    const isSelected = sound === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          setSound(item.id);
                          handleTestSound(item.id);
                        }}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          isSelected 
                            ? 'bg-teal-50/60 border-teal-500 shadow-xs' 
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl ${isSelected ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                            <Volume2 className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{item.label}</p>
                            <p className="text-[11px] text-slate-500">{item.desc}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTestSound(item.id);
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold text-teal-700 bg-teal-100 hover:bg-teal-200 rounded-lg"
                          >
                            Play
                          </button>
                          {isSelected && <Check className="w-4 h-4 text-teal-600 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Vibration & Caregiver Escalation */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Haptics & Escalation</h4>

                <div className="space-y-2.5">
                  <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Vibration Pattern</p>
                        <p className="text-[11px] text-slate-500">Double pulse haptic vibration</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={vibrationEnabled}
                      onChange={(e) => setVibrationEnabled(e.target.checked)}
                      className="w-5 h-5 accent-teal-600 rounded"
                    />
                  </label>

                  <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-indigo-600 text-white">
                          <HeartHandshake className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">Notify Caregiver If Missed</p>
                          <p className="text-[11px] text-slate-500">Sends SMS/Push alert to linked caregivers</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifyCaregiver}
                        onChange={(e) => setNotifyCaregiver(e.target.checked)}
                        className="w-5 h-5 accent-indigo-600 rounded"
                      />
                    </div>

                    {notifyCaregiver && (
                      <div className="flex items-center justify-between pt-2 border-t border-indigo-100 text-xs">
                        <span className="text-slate-600 font-medium">Escalate after:</span>
                        <select
                          value={missThresholdMins}
                          onChange={(e) => setMissThresholdMins(Number(e.target.value))}
                          className="px-3 py-1 rounded-lg border border-indigo-200 bg-white text-indigo-900 font-bold"
                        >
                          <option value={15}>15 minutes delay</option>
                          <option value={30}>30 minutes delay</option>
                          <option value={60}>1 hour delay</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Alarm Simulation Trigger */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSimulateIncomingAlarm}
                  className="w-full py-2.5 px-4 rounded-xl border border-dashed border-teal-400 bg-teal-50/50 hover:bg-teal-50 text-teal-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Simulate Incoming Medicine Alert Banner</span>
                </button>
              </div>

            </>
          )}

          {/* Test Incoming Alarm Interactive Banner Modal */}
          {testAlertShowing && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-700 to-slate-900 text-white shadow-xl space-y-3 animate-bounce-short">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-extrabold bg-teal-500/30 text-teal-200 px-2 py-0.5 rounded-md">
                  Simulated Alarm Active
                </span>
                <span className="text-xs font-bold text-amber-300">08:00 AM</span>
              </div>
              <div>
                <h4 className="text-base font-extrabold text-white">Time for {medicine.name}!</h4>
                <p className="text-xs text-teal-200 mt-0.5">Dosage: {medicine.dosage} • {medicine.food_timing.replace('_', ' ')}</p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setTestAlertShowing(false)}
                  className="flex-1 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-bold"
                >
                  Snooze 15m
                </button>
                <button
                  onClick={() => {
                    soundManager.playDoseSuccess();
                    setTestAlertShowing(false);
                  }}
                  className="flex-1 py-1.5 bg-teal-400 hover:bg-teal-300 text-slate-950 rounded-xl text-xs font-extrabold shadow-md"
                >
                  Mark Taken
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-end gap-3 bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/50 rounded-xl">
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-md shadow-teal-600/20"
          >
            Save Preferences
          </button>
        </div>

      </div>
    </div>
  );
};
