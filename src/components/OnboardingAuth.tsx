import React, { useState } from 'react';
import { 
  Pill, 
  ShieldCheck, 
  HeartHandshake, 
  User as UserIcon, 
  ArrowRight, 
  CheckCircle2, 
  Lock, 
  Mail, 
  Phone, 
  KeyRound,
  Sparkles
} from 'lucide-react';
import { User, UserRole } from '../types';

interface OnboardingAuthProps {
  currentUser: User;
  onComplete: (user: User) => void;
  onSkipToDashboard?: () => void;
}

export const OnboardingAuth: React.FC<OnboardingAuthProps> = ({
  currentUser,
  onComplete,
  onSkipToDashboard
}) => {
  const [step, setStep] = useState<'splash' | 'auth' | 'otp' | 'role' | 'profile'>('splash');
  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>('phone');
  const [inputValue, setInputValue] = useState(currentUser.phone || '+1 (555) 234-8901');
  const [otpCode, setOtpCode] = useState(['4', '8', '2', '1', '9', '0']);
  const [selectedRole, setSelectedRole] = useState<UserRole>('patient');
  
  // Profile fields
  const [name, setName] = useState(currentUser.name);
  const [age, setAge] = useState(currentUser.age.toString());
  const [caregiverCode, setCaregiverCode] = useState('');
  const [emergencyName, setEmergencyName] = useState(currentUser.emergency_contact.name);
  const [emergencyPhone, setEmergencyPhone] = useState(currentUser.emergency_contact.phone);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSendOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) {
      setErrorMsg('Please enter a valid phone or email');
      return;
    }
    setErrorMsg('');
    setStep('otp');
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('role');
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep('profile');
  };

  const handleFinishProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser: User = {
      ...currentUser,
      name: name.trim() || 'Eleanor Vance',
      role: selectedRole,
      age: parseInt(age) || 74,
      phone: authMethod === 'phone' ? inputValue : currentUser.phone,
      email: authMethod === 'email' ? inputValue : currentUser.email,
      caregiver_invite_code: caregiverCode.trim() || currentUser.caregiver_invite_code,
      emergency_contact: {
        name: emergencyName.trim() || 'David Vance (Son)',
        phone: emergencyPhone.trim() || '+1 (555) 890-1234',
        relationship: 'Family Caregiver'
      }
    };
    onComplete(updatedUser);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50/60 via-slate-50 to-white flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
        
        {/* Splash View */}
        {step === 'splash' && (
          <div className="p-8 text-center flex flex-col items-center">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-teal-600 to-emerald-400 flex items-center justify-center text-white shadow-xl shadow-teal-500/30 mb-6 transform rotate-6">
              <Pill className="w-10 h-10 -rotate-45" />
            </div>
            
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Medi<span className="text-teal-600">Track</span>
            </h1>
            <p className="text-sm font-semibold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-100 mt-2 mb-4">
              Smart Reminders & Verified Community Sharing
            </p>
            
            <p className="text-slate-600 text-sm leading-relaxed mb-8">
              Stay on top of every dose with smart scheduling, prevent medicine wastage, and safely connect with verified community members to redistribute unused, unexpired medicines.
            </p>

            <div className="w-full space-y-3">
              <button
                id="btn-get-started"
                onClick={() => setStep('auth')}
                className="w-full py-3.5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-lg shadow-teal-600/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                <span>Get Started</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              {onSkipToDashboard && (
                <button
                  id="btn-skip-demo"
                  onClick={onSkipToDashboard}
                  className="w-full py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Skip setup & explore live demo →
                </button>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-600" /> FDA/WHO safety standards</span>
              <span>•</span>
              <span className="flex items-center gap-1"><Lock className="w-4 h-4 text-teal-600" /> Encrypted & Private</span>
            </div>
          </div>
        )}

        {/* Step 2: Auth input */}
        {step === 'auth' && (
          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setStep('splash')} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
                ← Back
              </button>
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg">Step 1 of 4</span>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome to MediTrack</h2>
            <p className="text-xs text-slate-500 mb-6">Sign in with your phone or email to access your personalized cabinet and alerts.</p>

            <div className="flex bg-slate-100 p-1 rounded-xl mb-5">
              <button
                type="button"
                onClick={() => { setAuthMethod('phone'); setInputValue('+1 (555) 234-8901'); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  authMethod === 'phone' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                <Phone className="w-3.5 h-3.5" /> Phone OTP
              </button>
              <button
                type="button"
                onClick={() => { setAuthMethod('email'); setInputValue('eleanor.vance@example.com'); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  authMethod === 'email' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                <Mail className="w-3.5 h-3.5" /> Email
              </button>
            </div>

            <form onSubmit={handleSendOTP} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {authMethod === 'phone' ? 'Mobile Phone Number' : 'Email Address'}
                </label>
                <input
                  type={authMethod === 'phone' ? 'tel' : 'email'}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={authMethod === 'phone' ? '+1 (555) 000-0000' : 'name@example.com'}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all font-medium"
                />
                {errorMsg && <p className="text-xs text-rose-600 mt-1">{errorMsg}</p>}
              </div>

              <p className="text-[11px] text-slate-500 leading-tight">
                We'll send a 6-digit verification code. Standard SMS/data rates may apply.
              </p>

              <button
                type="submit"
                id="btn-submit-phone-email"
                className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md shadow-teal-600/20 flex items-center justify-center gap-2 transition-all mt-6"
              >
                <span>Send One-Time Code</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Step 3: OTP Verification */}
        {step === 'otp' && (
          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setStep('auth')} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
                ← Edit {authMethod}
              </button>
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg">Step 2 of 4</span>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 mb-4">
              <KeyRound className="w-6 h-6" />
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mb-1">Verify Security Code</h2>
            <p className="text-xs text-slate-500 mb-6">
              Enter the 6-digit OTP code sent to <strong className="text-slate-800">{inputValue}</strong>
            </p>

            <form onSubmit={handleVerifyOTP} className="space-y-6">
              <div className="flex justify-between gap-2">
                {otpCode.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => {
                      const newCode = [...otpCode];
                      newCode[idx] = e.target.value;
                      setOtpCode(newCode);
                    }}
                    className="w-12 h-12 text-center text-xl font-extrabold text-slate-900 rounded-xl border border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 outline-none bg-slate-50 focus:bg-white"
                  />
                ))}
              </div>

              <div className="text-center">
                <span className="text-xs text-emerald-600 font-semibold flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Demo OTP pre-filled & auto-verified
                </span>
              </div>

              <button
                type="submit"
                id="btn-verify-otp"
                className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md shadow-teal-600/20 flex items-center justify-center gap-2 transition-all"
              >
                <span>Verify & Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Step 4: Role Selection */}
        {step === 'role' && (
          <div className="p-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg">Step 3 of 4</span>
              <span className="text-xs text-slate-400">Select Profile Role</span>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mb-1">How will you use MediTrack?</h2>
            <p className="text-xs text-slate-500 mb-6">You can switch or link accounts anytime from the settings menu.</p>

            <div className="space-y-3 mb-6">
              
              {/* Patient */}
              <button
                type="button"
                id="role-option-patient"
                onClick={() => handleRoleSelect('patient')}
                className="w-full p-4 rounded-2xl border-2 border-teal-500 bg-teal-50/40 text-left hover:bg-teal-50 transition-all flex items-start gap-4 group"
              >
                <div className="p-3 rounded-xl bg-teal-600 text-white shadow-md shadow-teal-600/20">
                  <UserIcon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700">I'm managing my own medicines</h3>
                    <span className="text-[10px] uppercase font-extrabold bg-teal-200 text-teal-900 px-2 py-0.5 rounded-full">Patient</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Set dosage schedules, get visual alarms, track inventory stock, and alert caregivers if a dose is delayed.
                  </p>
                </div>
              </button>

              {/* Caregiver */}
              <button
                type="button"
                id="role-option-caregiver"
                onClick={() => handleRoleSelect('caregiver')}
                className="w-full p-4 rounded-2xl border border-slate-200 hover:border-indigo-400 bg-white hover:bg-indigo-50/30 text-left transition-all flex items-start gap-4 group"
              >
                <div className="p-3 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-700">I'm a family caregiver / guardian</h3>
                    <span className="text-[10px] uppercase font-extrabold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">Caregiver</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Monitor loved ones' adherence remotely, receive missed-dose alerts, and help manage refills.
                  </p>
                </div>
              </button>

              {/* Community Member */}
              <button
                type="button"
                id="role-option-community"
                onClick={() => handleRoleSelect('community_member')}
                className="w-full p-4 rounded-2xl border border-slate-200 hover:border-emerald-400 bg-white hover:bg-emerald-50/30 text-left transition-all flex items-start gap-4 group"
              >
                <div className="p-3 rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Community Donor / Requester</h3>
                    <span className="text-[10px] uppercase font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">Sharing</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Donate sealed surplus medicines or browse verified neighbor listings for critical needs.
                  </p>
                </div>
              </button>

            </div>
          </div>
        )}

        {/* Step 5: Profile Setup */}
        {step === 'profile' && (
          <div className="p-8">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => setStep('role')} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
                ← Change Role
              </button>
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg">Step 4 of 4</span>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mb-1">Set Up Your Profile</h2>
            <p className="text-xs text-slate-500 mb-5">Customize your care circle and emergency contacts.</p>

            <form onSubmit={handleFinishProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                  placeholder="e.g. Eleanor Vance"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                    placeholder="74"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                  <input
                    type="text"
                    defaultValue={currentUser.blood_group || 'O+'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                    placeholder="O+"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Link Caregiver Code <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={caregiverCode}
                  onChange={(e) => setCaregiverCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 uppercase focus:ring-2 focus:ring-teal-500 outline-none"
                  placeholder="e.g. MT-CARE-8842"
                />
                <p className="text-[10px] text-slate-400 mt-1">If your family member gave you an invite code, enter it here.</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-slate-800 mb-2">Emergency SOS Contact</p>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-900 bg-white"
                    placeholder="Contact Name (e.g. David Vance - Son)"
                  />
                  <input
                    type="tel"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-900 bg-white"
                    placeholder="Emergency Phone Number"
                  />
                </div>
              </div>

              <button
                type="submit"
                id="btn-complete-onboarding"
                className="w-full py-3.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-lg shadow-teal-600/25 flex items-center justify-center gap-2 transition-all mt-4"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Enter MediTrack</span>
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};
