import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  AlertTriangle, 
  CheckSquare, 
  Square, 
  Camera, 
  Upload, 
  FileText, 
  Check, 
  Lock,
  Sparkles,
  Info
} from 'lucide-react';
import { Medicine, ShareListing, VerificationChecklist } from '../types';
import { isMedicineControlled } from '../data/initialData';

interface SafetyVerificationModalProps {
  medicineToDonate?: Medicine | null;
  onConfirmListing: (listingData: Partial<ShareListing>) => void;
  onClose: () => void;
}

export const SafetyVerificationModal: React.FC<SafetyVerificationModalProps> = ({
  medicineToDonate,
  onConfirmListing,
  onClose
}) => {
  const [step, setStep] = useState<'checklist' | 'photo' | 'disclaimer'>('checklist');
  
  // Checklist State
  const [checklist, setChecklist] = useState<VerificationChecklist>({
    unopened_sealed: true,
    expiry_visible: true,
    proper_storage: true,
    clear_photo_attached: true
  });

  // Listing Fields
  const [medName, setMedName] = useState(medicineToDonate?.name || '');
  const [genericName, setGenericName] = useState(medicineToDonate?.generic_name || '');
  const [dosage, setDosage] = useState(medicineToDonate?.dosage || '500 mg');
  const [quantity, setQuantity] = useState(medicineToDonate ? Math.max(1, medicineToDonate.stock_qty) : 10);
  const [unit, setUnit] = useState('tablets (1 sealed strip)');
  const [batchNo, setBatchNo] = useState('BCH-LOT-88210');
  const [expiryDate, setExpiryDate] = useState(medicineToDonate?.expiry_date || '2027-06-30');
  const [photoUrl, setPhotoUrl] = useState(medicineToDonate?.photo_url || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=80');
  const [anonymousListing, setAnonymousListing] = useState(false);
  const [acceptedDisclaimer, setAcceptedDisclaimer] = useState(false);

  // Controlled Substance Check
  const isControlled = isMedicineControlled(medName, genericName);

  // Expiry check (must be at least 30 days away)
  const now = new Date('2026-08-18');
  const exp = new Date(expiryDate);
  const daysUntilExpiry = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const isExpiryValid = daysUntilExpiry >= 30;

  const toggleCheck = (key: keyof VerificationChecklist) => {
    setChecklist(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const isAllChecked = 
    checklist.unopened_sealed && 
    checklist.expiry_visible && 
    checklist.proper_storage && 
    checklist.clear_photo_attached;

  const handleFinalSubmit = () => {
    if (!isAllChecked || !isExpiryValid || isControlled || !acceptedDisclaimer) return;

    onConfirmListing({
      medicine_id: medicineToDonate?.id,
      medicine_name: medName,
      generic_name: genericName,
      dosage,
      formulation: medicineToDonate?.formulation || 'tablet',
      quantity_available: Number(quantity),
      unit,
      batch_no: batchNo,
      expiry_date: expiryDate,
      photo_url: photoUrl,
      donor_anonymous: anonymousListing,
      verification_checklist: checklist,
      status: 'pending_review' // Goes to moderator queue
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-xl max-h-[92vh] shadow-2xl border border-slate-100 flex flex-col overflow-hidden my-auto">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-emerald-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Safety Verification & Donation</h2>
              <p className="text-xs text-emerald-800">4-Step Safety Audit for Community Medicine Sharing</p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* Step indicators */}
          <div className="flex items-center justify-between bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setStep('checklist')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                step === 'checklist' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-500'
              }`}
            >
              1. Safety Checklist
            </button>
            <button
              onClick={() => setStep('photo')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                step === 'photo' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-500'
              }`}
            >
              2. Strip Photo & Batch
            </button>
            <button
              onClick={() => setStep('disclaimer')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                step === 'disclaimer' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-500'
              }`}
            >
              3. Legal Disclaimer
            </button>
          </div>

          {/* Controlled Substance Rejection */}
          {isControlled && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 flex items-start gap-3 text-rose-900">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold">Substance Restricted from Sharing</p>
                <p className="mt-1 leading-relaxed">
                  <strong>{medName}</strong> is classified under controlled/prescription schedules. MediTrack policies and public health regulations prohibit redistributing narcotics, opioids, or restricted prescription drugs.
                </p>
              </div>
            </div>
          )}

          {/* Expiry Rule Check */}
          {!isExpiryValid && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-amber-900">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold">Expiry Too Close (&lt; 30 Days)</p>
                <p className="mt-1 leading-relaxed">
                  Shared medicines must have at least 30 days remaining before expiration (Expiry: {expiryDate}, {daysUntilExpiry} days remaining).
                </p>
              </div>
            </div>
          )}

          {/* STEP 1: Checklist */}
          {step === 'checklist' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Mandatory Safety Audit Questions</h3>
                <p className="text-xs text-slate-500">Every item must be verified before listing goes to moderator review.</p>
              </div>

              <div className="space-y-3">
                
                <div 
                  onClick={() => toggleCheck('unopened_sealed')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    checklist.unopened_sealed ? 'bg-emerald-50/50 border-emerald-300' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="mt-0.5 text-emerald-600">
                    {checklist.unopened_sealed ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">1. Completely Unopened & Sealed Blister Pack / Foil</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">The medicine has never been punctured, unsealed, or dispensed in loose bottles.</p>
                  </div>
                </div>

                <div 
                  onClick={() => toggleCheck('expiry_visible')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    checklist.expiry_visible ? 'bg-emerald-50/50 border-emerald-300' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="mt-0.5 text-emerald-600">
                    {checklist.expiry_visible ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">2. Expiration Date Clearly Stamped and Legible</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">The manufacturer's EXP date is embossed/printed on the individual strip, not cut off.</p>
                  </div>
                </div>

                <div 
                  onClick={() => toggleCheck('proper_storage')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    checklist.proper_storage ? 'bg-emerald-50/50 border-emerald-300' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="mt-0.5 text-emerald-600">
                    {checklist.proper_storage ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">3. Stored Under Recommended Ambient Conditions</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Kept in a dry, cool cabinet away from direct heat, sunlight, or excessive bathroom humidity.</p>
                  </div>
                </div>

                <div 
                  onClick={() => toggleCheck('clear_photo_attached')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    checklist.clear_photo_attached ? 'bg-emerald-50/50 border-emerald-300' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="mt-0.5 text-emerald-600">
                    {checklist.clear_photo_attached ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">4. High-Resolution Photo of Strip Ready</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">A clear front and back photo showing batch number and foil integrity.</p>
                  </div>
                </div>

              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={!isAllChecked}
                  onClick={() => setStep('photo')}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-600/20"
                >
                  Next: Photo & Batch Details →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Photo & Batch */}
          {step === 'photo' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Medicine Name</label>
                  <input
                    type="text"
                    value={medName}
                    onChange={(e) => setMedName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Dosage / Strength</label>
                  <input
                    type="text"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Batch / Lot Number</label>
                  <input
                    type="text"
                    value={batchNo}
                    onChange={(e) => setBatchNo(e.target.value)}
                    placeholder="e.g. BCH-OMEP-77192"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry Date (≥30d)</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Quantity to Share</label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Packaging Unit</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="tablets (1 sealed strip)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900"
                  />
                </div>
              </div>

              {/* Photo Preview & Upload */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Strip Verification Photo (Required for Admin Approval)
                </label>
                <div className="relative rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 p-4 flex flex-col items-center justify-center">
                  <img
                    src={photoUrl}
                    alt="Strip preview"
                    className="w-44 h-28 object-cover rounded-xl shadow-md border border-white mb-2"
                  />
                  <div className="flex gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setPhotoUrl('https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=80')}
                      className="px-3 py-1 bg-white hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-bold"
                    >
                      Sample Strip A
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoUrl('https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&auto=format&fit=crop&q=80')}
                      className="px-3 py-1 bg-white hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-bold"
                    >
                      Sample Strip B
                    </button>
                  </div>
                </div>
              </div>

              {/* Anonymous donation checkbox */}
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={anonymousListing}
                  onChange={(e) => setAnonymousListing(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span className="text-xs text-slate-700 font-medium">
                  List as <strong>Anonymous Donor</strong> (hides your name & exact address from public browse)
                </span>
              </label>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep('checklist')}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  ← Back to Checklist
                </button>
                <button
                  type="button"
                  onClick={() => setStep('disclaimer')}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20"
                >
                  Next: Legal Disclaimer →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Mandatory Legal & Safety Disclaimer */}
          {step === 'disclaimer' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-slate-800 text-xs space-y-2.5 leading-relaxed">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                  <Info className="w-4 h-4 text-amber-600" />
                  <span>Mandatory Community Sharing Terms</span>
                </div>
                <p>
                  • <strong>MediTrack is a community coordination platform only</strong> and does not manufacture, certify, or sell medical products.
                </p>
                <p>
                  • <strong>Strict Non-Commercial Mutual Aid:</strong> No monetary transactions, fees, or compensations are permitted.
                </p>
                <p>
                  • <strong>Moderator Review:</strong> Your listing will be submitted to the Admin / Pharmacist Moderator review queue. It will only appear live in the community hub once verified.
                </p>
                <p>
                  • <strong>Safe Handover:</strong> Handover must happen at suggested public venues (e.g. clinic lobbies, pharmacies).
                </p>
              </div>

              <label className="flex items-start gap-3 p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedDisclaimer}
                  onChange={(e) => setAcceptedDisclaimer(e.target.checked)}
                  className="w-5 h-5 accent-emerald-600 rounded mt-0.5"
                />
                <span className="text-xs text-slate-800 font-bold leading-normal">
                  I certify that this medicine is genuine, unexpired, unopened in its original foil/blister packaging, and has been stored in accordance with manufacturer guidelines.
                </span>
              </label>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep('photo')}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  ← Back to Photos
                </button>
                <button
                  type="button"
                  id="btn-submit-listing-for-review"
                  disabled={!acceptedDisclaimer || !isExpiryValid || isControlled}
                  onClick={handleFinalSubmit}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-extrabold rounded-xl shadow-lg shadow-emerald-600/25 flex items-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Submit Listing for Review</span>
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
