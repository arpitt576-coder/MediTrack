import React, { useState, useRef } from 'react';
import { 
  X, 
  QrCode, 
  Camera, 
  Plus, 
  Trash2, 
  Check, 
  Upload, 
  Clock, 
  Pill, 
  Sparkles, 
  AlertCircle, 
  ShieldAlert,
  Volume2
} from 'lucide-react';
import { Medicine, FormulationType, FrequencyType, FoodTiming, ReminderSound } from '../types';
import { DEMO_QR_STRIPS, isMedicineControlled } from '../data/initialData';
import { soundManager } from '../utils/audio';

interface AddEditMedicineModalProps {
  initialMedicine?: Medicine | null;
  onSave: (medicine: Medicine) => void;
  onClose: () => void;
}

export const AddEditMedicineModal: React.FC<AddEditMedicineModalProps> = ({
  initialMedicine,
  onSave,
  onClose
}) => {
  const isEditing = !!initialMedicine;

  // Form State
  const [name, setName] = useState(initialMedicine?.name || '');
  const [genericName, setGenericName] = useState(initialMedicine?.generic_name || '');
  const [dosage, setDosage] = useState(initialMedicine?.dosage || '500 mg');
  const [formulation, setFormulation] = useState<FormulationType>(initialMedicine?.formulation || 'tablet');
  const [frequency, setFrequency] = useState<FrequencyType>(initialMedicine?.frequency || 'once_daily');
  const [times, setTimes] = useState<string[]>(initialMedicine?.times || ['08:00']);
  const [foodTiming, setFoodTiming] = useState<FoodTiming>(initialMedicine?.food_timing || 'with_food');
  const [stockQty, setStockQty] = useState<number>(initialMedicine?.stock_qty || 30);
  const [stockUnit, setStockUnit] = useState<string>(initialMedicine?.stock_unit || 'tablets');
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(initialMedicine?.low_stock_threshold || 5);
  const [expiryDate, setExpiryDate] = useState<string>(initialMedicine?.expiry_date || '2027-12-31');
  const [photoUrl, setPhotoUrl] = useState<string>(initialMedicine?.photo_url || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80');
  const [prescribingDoctor, setPrescribingDoctor] = useState<string>(initialMedicine?.prescribing_doctor || '');
  const [instructions, setInstructions] = useState<string>(initialMedicine?.instructions || '');
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(initialMedicine?.reminder_enabled ?? true);
  const [reminderSound, setReminderSound] = useState<ReminderSound>(initialMedicine?.reminder_sound || 'gentle_harp');
  const [notifyCaregiver, setNotifyCaregiver] = useState<boolean>(initialMedicine?.notify_caregiver_on_miss ?? true);
  const [category, setCategory] = useState<string>(initialMedicine?.category || 'General Health');

  // Scanner View State
  const [isScanningQR, setIsScanningQR] = useState(false);
  const [scanMessage, setScanMessage] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Controlled Substance Flag
  const isControlled = isMedicineControlled(name, genericName);

  // Frequency auto-time mapping
  const handleFrequencyChange = (newFreq: FrequencyType) => {
    setFrequency(newFreq);
    switch (newFreq) {
      case 'once_daily':
        setTimes(['08:00']);
        break;
      case 'twice_daily':
        setTimes(['08:00', '20:00']);
        break;
      case 'thrice_daily':
        setTimes(['08:00', '13:00', '19:00']);
        break;
      case 'four_times_daily':
        setTimes(['08:00', '12:00', '16:00', '20:00']);
        break;
      case 'as_needed':
        setTimes(['09:00']);
        break;
      case 'custom':
        break;
    }
  };

  const handleAddTimeSlot = () => {
    setTimes([...times, '12:00']);
  };

  const handleRemoveTimeSlot = (index: number) => {
    setTimes(times.filter((_, i) => i !== index));
  };

  const handleTimeChange = (index: number, val: string) => {
    const updated = [...times];
    updated[index] = val;
    setTimes(updated);
  };

  // Start real camera scanner
  const startCamera = async () => {
    setIsScanningQR(true);
    setScanMessage('Point camera at QR code or barcode on medicine strip...');
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setIsCameraActive(true);
        }
      }
    } catch {
      setIsCameraActive(false);
      setScanMessage('Camera preview initialized in simulation mode. Tap any sample strip to scan.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsScanningQR(false);
    setIsCameraActive(false);
  };

  const handleApplyDemoQR = (sample: typeof DEMO_QR_STRIPS[0]) => {
    setName(sample.name);
    setGenericName(sample.generic);
    setDosage(sample.dosage);
    setFormulation(sample.formulation);
    setStockQty(sample.stock);
    setStockUnit(sample.unit);
    setExpiryDate(sample.expiry);
    setPrescribingDoctor(sample.doctor);
    setCategory(sample.category);
    setFrequency(sample.frequency);
    setTimes(sample.times);
    setFoodTiming(sample.food_timing);
    soundManager.playDigitalChime();
    stopCamera();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newMed: Medicine = {
      id: initialMedicine?.id || `med_${Date.now()}`,
      user_id: initialMedicine?.user_id || 'user_01',
      name: name.trim(),
      generic_name: genericName.trim() || name.trim(),
      dosage: dosage.trim(),
      formulation,
      frequency,
      times: times.length > 0 ? times : ['08:00'],
      food_timing: foodTiming,
      stock_qty: Number(stockQty) || 0,
      stock_unit: stockUnit.trim() || 'tablets',
      low_stock_threshold: Number(lowStockThreshold) || 5,
      expiry_date: expiryDate || '2027-12-31',
      photo_url: photoUrl,
      prescribing_doctor: prescribingDoctor.trim(),
      instructions: instructions.trim(),
      reminder_enabled: reminderEnabled,
      reminder_sound: reminderSound,
      notify_caregiver_on_miss: notifyCaregiver,
      category: category.trim(),
      is_controlled: isControlled,
      created_at: initialMedicine?.created_at || '2026-08-18'
    };

    onSave(newMed);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] shadow-2xl border border-slate-100 flex flex-col overflow-hidden my-auto">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-600/20">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isEditing ? 'Edit Medicine Details' : 'Add New Medicine'}
              </h2>
              <p className="text-xs text-slate-500">
                Configure dosage schedule, stock thresholds & reminders
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* QR Scanner Overlay */}
        {isScanningQR ? (
          <div className="p-6 bg-slate-900 text-white flex flex-col items-center flex-1 overflow-y-auto">
            <div className="w-full flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-teal-400" />
                <span className="text-sm font-bold text-teal-300">Strip QR / Barcode Scanner</span>
              </div>
              <button
                onClick={stopCamera}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-semibold text-slate-300"
              >
                Close Scanner
              </button>
            </div>

            {/* Video Viewport / Viewfinder */}
            <div className="relative w-full max-w-sm aspect-square bg-slate-950 rounded-2xl overflow-hidden border-2 border-teal-500/60 flex items-center justify-center mb-4">
              <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
              
              {/* Laser Target Animation */}
              <div className="absolute inset-8 border border-dashed border-teal-400/80 rounded-xl pointer-events-none flex flex-col justify-between p-2">
                <div className="flex justify-between">
                  <span className="w-4 h-4 border-t-2 border-l-2 border-teal-400" />
                  <span className="w-4 h-4 border-t-2 border-r-2 border-teal-400" />
                </div>
                <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent animate-pulse" />
                <div className="flex justify-between">
                  <span className="w-4 h-4 border-b-2 border-l-2 border-teal-400" />
                  <span className="w-4 h-4 border-b-2 border-r-2 border-teal-400" />
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 text-center mb-4">{scanMessage}</p>

            {/* Instant Sample Demo QR strips */}
            <div className="w-full max-w-md bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
              <p className="text-xs font-bold text-teal-300 mb-2 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Instant Scan Sample Strips:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {DEMO_QR_STRIPS.map(sample => (
                  <button
                    key={sample.name}
                    type="button"
                    onClick={() => handleApplyDemoQR(sample)}
                    className="p-2.5 bg-slate-700/80 hover:bg-teal-600/80 hover:text-white rounded-xl text-left transition-all text-xs border border-slate-600"
                  >
                    <p className="font-bold truncate">{sample.name}</p>
                    <p className="text-[10px] text-slate-300 truncate">{sample.dosage} • {sample.batch}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Main Form */
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Quick QR Autofill Trigger Banner */}
            <div className="flex items-center justify-between p-3.5 bg-gradient-to-r from-teal-50 to-emerald-50 rounded-2xl border border-teal-200">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-teal-600 text-white shadow-xs">
                  <QrCode className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-teal-950">Have a medicine strip or box?</p>
                  <p className="text-[11px] text-teal-700">Scan QR/barcode to auto-fill dosage, batch & expiry.</p>
                </div>
              </div>
              <button
                type="button"
                id="btn-trigger-qr-scan"
                onClick={startCamera}
                className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1"
              >
                <Camera className="w-3.5 h-3.5" /> Scan QR
              </button>
            </div>

            {/* Controlled Substance Warning */}
            {isControlled && (
              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-300 flex items-start gap-2.5 text-amber-900">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold">Controlled Substance Notice</p>
                  <p className="text-amber-800 mt-0.5">
                    This medication is classified under controlled/prescription restriction. It can be scheduled for personal reminders but is strictly ineligible for community sharing redistribution.
                  </p>
                </div>
              </div>
            )}

            {/* Section 1: Basic Identity */}
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">1. Medicine Information</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Brand / Commercial Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Paracetamol, Metformin"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Generic / Chemical Name
                  </label>
                  <input
                    type="text"
                    value={genericName}
                    onChange={(e) => setGenericName(e.target.value)}
                    placeholder="e.g. Acetaminophen"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Dosage / Strength</label>
                  <input
                    type="text"
                    required
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder="e.g. 500 mg"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Formulation</label>
                  <select
                    value={formulation}
                    onChange={(e) => setFormulation(e.target.value as FormulationType)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white focus:ring-2 focus:ring-teal-500 outline-none capitalize"
                  >
                    <option value="tablet">Tablet</option>
                    <option value="capsule">Capsule</option>
                    <option value="syrup">Syrup (Liquid)</option>
                    <option value="inhaler">Inhaler</option>
                    <option value="drops">Drops (Eye/Ear)</option>
                    <option value="injection">Injection</option>
                    <option value="ointment">Ointment / Gel</option>
                    <option value="patch">Patch</option>
                  </select>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category / Tag</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Pain Relief, Heart"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Schedule & Timing */}
            <div className="space-y-4 pt-2 border-t border-slate-200">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">2. Dosage Schedule</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => handleFrequencyChange(e.target.value as FrequencyType)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                    <option value="once_daily">Once Daily</option>
                    <option value="twice_daily">Twice Daily (Morning & Night)</option>
                    <option value="thrice_daily">Thrice Daily (TID)</option>
                    <option value="four_times_daily">Four Times Daily (QID)</option>
                    <option value="as_needed">As Needed (PRN)</option>
                    <option value="custom">Custom Schedule</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Food Relation</label>
                  <select
                    value={foodTiming}
                    onChange={(e) => setFoodTiming(e.target.value as FoodTiming)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white focus:ring-2 focus:ring-teal-500 outline-none capitalize"
                  >
                    <option value="before_food">Before Food (Empty Stomach)</option>
                    <option value="with_food">With Food / Meals</option>
                    <option value="after_food">After Food</option>
                    <option value="anytime">Anytime / Doesn't matter</option>
                  </select>
                </div>
              </div>

              {/* Time Slots Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Scheduled Times</label>
                <div className="flex flex-wrap gap-2">
                  {times.map((time, idx) => (
                    <div key={idx} className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                      <Clock className="w-3.5 h-3.5 text-slate-500 ml-1" />
                      <input
                        type="time"
                        value={time}
                        onChange={(e) => handleTimeChange(idx, e.target.value)}
                        className="bg-transparent text-xs font-bold text-slate-900 outline-none pr-1"
                      />
                      {times.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTimeSlot(idx)}
                          className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-rose-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddTimeSlot}
                    className="px-3 py-1.5 rounded-xl border border-dashed border-slate-300 hover:border-teal-500 text-xs font-bold text-slate-600 hover:text-teal-700 flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Time
                  </button>
                </div>
              </div>
            </div>

            {/* Section 3: Stock & Expiry */}
            <div className="space-y-4 pt-2 border-t border-slate-200">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">3. Stock & Expiry</h3>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Current Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={stockQty}
                    onChange={(e) => setStockQty(parseInt(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unit</label>
                  <input
                    type="text"
                    value={stockUnit}
                    onChange={(e) => setStockUnit(e.target.value)}
                    placeholder="tablets"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Low Alert At</label>
                  <input
                    type="number"
                    min={1}
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(parseInt(e.target.value) || 5)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Expiration Date *</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
            </div>

            {/* Section 4: Reminders & Caregiver Escalation */}
            <div className="space-y-4 pt-2 border-t border-slate-200">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">4. Reminders & Alerts</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Audio Reminders</p>
                    <p className="text-[11px] text-slate-500">Play chime at scheduled time</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={reminderEnabled}
                    onChange={(e) => setReminderEnabled(e.target.checked)}
                    className="w-5 h-5 accent-teal-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Caregiver Alert</p>
                    <p className="text-[11px] text-slate-500">Notify family if missed &gt; 30m</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifyCaregiver}
                    onChange={(e) => setNotifyCaregiver(e.target.checked)}
                    className="w-5 h-5 accent-indigo-600 rounded"
                  />
                </label>
              </div>

              {reminderEnabled && (
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Reminder Chime</label>
                    <select
                      value={reminderSound}
                      onChange={(e) => setReminderSound(e.target.value as ReminderSound)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-900 bg-white"
                    >
                      <option value="gentle_harp">Gentle Harp</option>
                      <option value="digital_chime">Digital Chime</option>
                      <option value="soft_bell">Soft Bell</option>
                      <option value="marimba">Warm Marimba</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => soundManager.playSound(reminderSound)}
                    className="mt-4 px-3 py-2 bg-teal-100 text-teal-800 hover:bg-teal-200 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Test
                  </button>
                </div>
              )}
            </div>

            {/* Doctor & Additional Notes */}
            <div className="space-y-4 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Prescribing Doctor (Optional)</label>
                <input
                  type="text"
                  value={prescribingDoctor}
                  onChange={(e) => setPrescribingDoctor(e.target.value)}
                  placeholder="e.g. Dr. Sarah Mitchell (Endocrinology)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Instructions / Rx Notes</label>
                <textarea
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g. Take with a full glass of water. Do not crush."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-medicine"
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold shadow-md shadow-teal-600/20 flex items-center gap-1.5 transition-all"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>{isEditing ? 'Update Medicine' : 'Save to Cabinet'}</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
