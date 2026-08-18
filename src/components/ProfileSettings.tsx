import React, { useState } from 'react';
import { 
  User as UserIcon, 
  HeartHandshake, 
  Bell, 
  ShieldCheck, 
  Globe, 
  Eye, 
  Check, 
  Copy, 
  RotateCcw, 
  PhoneCall,
  Volume2,
  Lock,
  Sparkles,
  Palette
} from 'lucide-react';
import { User, UserRole, AppTheme } from '../types';

interface ProfileSettingsProps {
  user: User;
  onUpdateUser: (updatedUser: User) => void;
  onResetDemoData: () => void;
  onOpenReminderSoundTest: () => void;
  currentTheme?: AppTheme;
  onThemeChange?: (theme: AppTheme) => void;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({
  user,
  onUpdateUser,
  onResetDemoData,
  onOpenReminderSoundTest,
  currentTheme = 'emerald',
  onThemeChange
}) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [age, setAge] = useState(user.age.toString());
  const [bloodGroup, setBloodGroup] = useState(user.blood_group || 'O+');
  const [emergencyName, setEmergencyName] = useState(user.emergency_contact.name);
  const [emergencyPhone, setEmergencyPhone] = useState(user.emergency_contact.phone);
  const [anonymousSharing, setAnonymousSharing] = useState(user.anonymous_community_sharing);
  const [largeText, setLargeText] = useState(user.large_text);
  const [highContrast, setHighContrast] = useState(user.high_contrast);
  const [language, setLanguage] = useState(user.language || 'en');
  const [copiedCode, setCopiedCode] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<AppTheme>(currentTheme || user.theme || 'emerald');

  const themesList: { id: AppTheme; name: string; desc: string; previewClass: string; badge: string }[] = [
    {
      id: 'emerald',
      name: 'Vitality Emerald',
      desc: 'Clinical clarity with calming teal & mint gradients',
      previewClass: 'from-teal-600 via-emerald-500 to-teal-800',
      badge: 'Classic Clinical'
    },
    {
      id: 'indigo',
      name: 'Modern Indigo',
      desc: 'High-tech biometric purple & electric violet hues',
      previewClass: 'from-indigo-600 via-purple-600 to-slate-900',
      badge: 'Futuristic'
    },
    {
      id: 'coral',
      name: 'Warm Coral',
      desc: 'Gentle sunset tones, inviting warm rose & amber',
      previewClass: 'from-rose-500 via-amber-500 to-rose-700',
      badge: 'Cozy & Welcoming'
    },
    {
      id: 'obsidian',
      name: 'Midnight Obsidian',
      desc: 'Deep OLED dark canvas with vivid cyan accents',
      previewClass: 'from-slate-900 via-slate-800 to-black',
      badge: 'OLED Eye-Care'
    }
  ];

  const handleSelectTheme = (themeId: AppTheme) => {
    setSelectedTheme(themeId);
    if (onThemeChange) {
      onThemeChange(themeId);
    }
  };

  const handleCopyInviteCode = () => {
    navigator.clipboard?.writeText(user.caregiver_invite_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: User = {
      ...user,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      age: parseInt(age) || user.age,
      blood_group: bloodGroup,
      emergency_contact: {
        ...user.emergency_contact,
        name: emergencyName.trim(),
        phone: emergencyPhone.trim()
      },
      anonymous_community_sharing: anonymousSharing,
      large_text: largeText,
      high_contrast: highContrast,
      language,
      theme: selectedTheme
    };
    onUpdateUser(updated);
    if (onThemeChange) {
      onThemeChange(selectedTheme);
    }
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-24 space-y-6 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-heading">Profile & Visual Experience</h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">Customize theme aesthetics, caregiver connections, emergency contacts, and accessibility</p>
        </div>

        {savedToast && (
          <span className="px-3.5 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-black rounded-2xl flex items-center gap-1.5 shadow-xs border border-emerald-200">
            <Check className="w-4 h-4 stroke-[3]" /> Preferences Saved!
          </span>
        )}
      </div>

      <form onSubmit={handleSaveAll} className="space-y-6">
        
        {/* App Theme Visual Customizer Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 font-heading">Visual Theme & Atmosphere</h3>
                <p className="text-xs text-slate-500 font-medium">Select an eye-catching visual personality that fits your mood and device</p>
              </div>
            </div>
            <span className="text-[10px] font-extrabold uppercase bg-purple-100 text-purple-800 px-2.5 py-1 rounded-full">
              Real-Time Switcher
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {themesList.map((th) => {
              const isSelected = selectedTheme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  id={`theme-card-picker-${th.id}`}
                  onClick={() => handleSelectTheme(th.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all relative overflow-hidden flex items-start gap-3.5 group ${
                    isSelected 
                      ? 'border-teal-600 bg-teal-50/40 shadow-md ring-2 ring-teal-500/20' 
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/80'
                  }`}
                >
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${th.previewClass} shadow-md shrink-0 ring-2 ring-white flex items-center justify-center text-white`}>
                    {isSelected && <Check className="w-5 h-5 stroke-[3]" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-black text-slate-900 font-heading truncate">{th.name}</p>
                      <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                        {th.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {th.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Caregiver Linking Invite Code Card */}
        <div className="bg-gradient-to-r from-teal-800 to-indigo-900 rounded-3xl p-6 text-white shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-teal-300" />
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-teal-200">
                Caregiver Invite Code
              </h3>
            </div>
            <span className="text-[10px] uppercase font-extrabold bg-teal-500/30 text-teal-200 px-2 py-0.5 rounded-md">
              Secure Share
            </span>
          </div>

          <p className="text-xs text-teal-100/80 leading-relaxed">
            Give this unique code to your family member or caregiver so they can monitor your adherence and receive missed-dose alerts in their MediTrack app.
          </p>

          <div className="flex items-center gap-3 bg-black/30 p-3 rounded-2xl border border-white/10 backdrop-blur-xs">
            <span className="text-xl sm:text-2xl font-mono font-extrabold tracking-widest text-teal-300 flex-1">
              {user.caregiver_invite_code}
            </span>
            <button
              type="button"
              onClick={handleCopyInviteCode}
              className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
            >
              {copiedCode ? <Check className="w-4 h-4 stroke-[3]" /> : <Copy className="w-4 h-4" />}
              <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>
        </div>

        {/* Personal Details */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Personal Information</h3>

          <div className="flex items-center gap-4 pb-2">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-teal-500/40"
            />
            <div>
              <p className="text-sm font-bold text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user.role} Account</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                <input
                  type="text"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Emergency SOS Setup */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-rose-700">
            <PhoneCall className="w-4 h-4" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider">Emergency SOS Contact</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Name & Relation</label>
              <input
                type="text"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                placeholder="e.g. David Vance (Son)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Emergency Phone Number</label>
              <input
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                placeholder="+1 (555) 890-1234"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Privacy & Community Sharing Settings */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Privacy & Community Settings</h3>

          <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-slate-900">Anonymous Community Donor Profile</p>
              <p className="text-[11px] text-slate-500">Hide your name and display as "Verified Neighbor" on medicine listings</p>
            </div>
            <input
              type="checkbox"
              checked={anonymousSharing}
              onChange={(e) => setAnonymousSharing(e.target.checked)}
              className="w-5 h-5 accent-teal-600 rounded"
            />
          </label>
        </div>

        {/* Accessibility & Language */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Accessibility & Display</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-slate-900">High Contrast Mode</p>
                <p className="text-[11px] text-slate-500">Sharper borders and deep text contrast</p>
              </div>
              <input
                type="checkbox"
                checked={highContrast}
                onChange={(e) => setHighContrast(e.target.checked)}
                className="w-5 h-5 accent-teal-600 rounded"
              />
            </label>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 bg-white"
              >
                <option value="en">English (US)</option>
                <option value="es">Español (Spanish)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="fr">Français (French)</option>
                <option value="de">Deutsch (German)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save & Reset Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
          <button
            type="button"
            onClick={onResetDemoData}
            className="text-xs font-bold text-slate-400 hover:text-slate-700 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Initial Demo State</span>
          </button>

          <button
            type="submit"
            id="btn-save-profile-settings"
            className="w-full sm:w-auto px-8 py-3 bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-teal-600/25 flex items-center justify-center gap-2 transition-all hover:scale-102 active:scale-98"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Save Preferences & Theme</span>
          </button>
        </div>

      </form>
    </div>
  );
};
