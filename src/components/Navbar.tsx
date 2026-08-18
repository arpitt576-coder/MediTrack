import React, { useState } from 'react';
import { 
  Pill, 
  Bell, 
  User as UserIcon, 
  ShieldCheck, 
  HeartHandshake, 
  PhoneCall, 
  Smartphone, 
  Monitor, 
  RotateCcw,
  Sparkles,
  Palette,
  Check
} from 'lucide-react';
import { User, UserRole, NotificationItem, AppTheme } from '../types';

interface NavbarProps {
  user: User;
  onRoleChange: (role: UserRole) => void;
  notifications: NotificationItem[];
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onEmergencyAlert: () => void;
  isMobileFrame: boolean;
  onToggleDeviceFrame: () => void;
  onResetData: () => void;
  currentTheme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onRoleChange,
  notifications,
  onOpenNotifications,
  onOpenProfile,
  onEmergencyAlert,
  isMobileFrame,
  onToggleDeviceFrame,
  onResetData,
  currentTheme,
  onThemeChange
}) => {
  const [showThemePicker, setShowThemePicker] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const roleLabels: Record<UserRole, { label: string; icon: React.ReactNode; color: string }> = {
    patient: { label: 'Patient Mode', icon: <UserIcon className="w-3.5 h-3.5" />, color: 'bg-teal-50 text-teal-700 border-teal-200' },
    caregiver: { label: 'Caregiver View', icon: <HeartHandshake className="w-3.5 h-3.5" />, color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    community_member: { label: 'Community Hub', icon: <Sparkles className="w-3.5 h-3.5" />, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    admin: { label: 'Admin Moderator', icon: <ShieldCheck className="w-3.5 h-3.5" />, color: 'bg-purple-50 text-purple-700 border-purple-200' }
  };

  const themes: { id: AppTheme; name: string; gradient: string; dot: string; label: string }[] = [
    { id: 'emerald', name: 'Vital Teal', gradient: 'from-teal-600 to-emerald-500', dot: 'bg-teal-500', label: 'Fresh Modern' },
    { id: 'indigo', name: 'Cyber Indigo', gradient: 'from-indigo-600 to-violet-500', dot: 'bg-indigo-500', label: 'Tech Clinical' },
    { id: 'coral', name: 'Sunset Coral', gradient: 'from-rose-500 to-amber-500', dot: 'bg-rose-500', label: 'Warm Wellness' },
    { id: 'obsidian', name: 'Midnight Obsidian', gradient: 'from-slate-900 via-teal-900 to-slate-950', dot: 'bg-slate-900', label: 'Dark Luxury' }
  ];

  const activeThemeMeta = themes.find(t => t.id === currentTheme) || themes[0];

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand with Radiant Glow */}
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${activeThemeMeta.gradient} flex items-center justify-center text-white shadow-lg shadow-teal-500/25 ring-2 ring-white transition-all hover:scale-105`}>
              <Pill className="w-5 h-5 transform -rotate-45" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-slate-900 font-heading">
                  Medi<span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">Track</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Care
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden md:block font-medium">
                Smart Reminder & Community Sharing Network
              </p>
            </div>
          </div>

          {/* Center Role Switcher (Simulate all 4 user roles) */}
          <div className="hidden lg:flex items-center bg-slate-100/80 p-1 rounded-2xl border border-slate-200/60 shadow-inner">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2.5">Mode:</span>
            {(['patient', 'caregiver', 'community_member', 'admin'] as UserRole[]).map(role => {
              const active = user.role === role;
              return (
                <button
                  key={role}
                  id={`nav-role-${role}`}
                  onClick={() => onRoleChange(role)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-all duration-200 ${
                    active 
                      ? 'bg-white text-slate-900 shadow-sm font-bold border border-slate-200/90 scale-102' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  {roleLabels[role].icon}
                  {roleLabels[role].label.replace(' Mode', '').replace(' View', '').replace(' Moderator', '')}
                </button>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            
            {/* Quick Theme Switcher Pill */}
            <div className="relative">
              <button
                id="btn-theme-switcher"
                onClick={() => setShowThemePicker(!showThemePicker)}
                title="Change Color Theme & Look"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/80 hover:bg-slate-100/80 text-xs font-bold text-slate-700 transition-all shadow-xs"
              >
                <div className={`w-3 h-3 rounded-full ${activeThemeMeta.dot} ring-2 ring-white shadow-xs`} />
                <span className="hidden sm:inline">{activeThemeMeta.name}</span>
                <Palette className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Theme Dropdown */}
              {showThemePicker && (
                <div 
                  className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                  onClick={() => setShowThemePicker(false)}
                >
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
                    Select Theme Style
                  </p>
                  <div className="space-y-1 mt-1">
                    {themes.map(t => {
                      const isSelected = currentTheme === t.id;
                      return (
                        <button
                          key={t.id}
                          id={`select-theme-${t.id}`}
                          onClick={() => onThemeChange(t.id)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                            isSelected 
                              ? 'bg-slate-900 text-white font-bold' 
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className={`w-4 h-4 rounded-full ${t.dot} ring-2 ring-white shadow-xs`} />
                            <div className="text-left">
                              <p className="leading-tight">{t.name}</p>
                              <p className={`text-[10px] ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>{t.label}</p>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Device View Mode Toggle */}
            <button
              id="btn-toggle-device-view"
              onClick={onToggleDeviceFrame}
              title={isMobileFrame ? "Switch to Full Desktop Layout" : "Switch to Mobile Device Simulator"}
              className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all ${
                isMobileFrame 
                  ? 'bg-teal-50 border-teal-200 text-teal-700 shadow-xs' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {isMobileFrame ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
              <span className="hidden sm:inline font-semibold">{isMobileFrame ? "Desktop" : "Mobile"}</span>
            </button>

            {/* Emergency SOS Button for elderly/caregiver access with animated radar glow */}
            <button
              id="btn-emergency-sos"
              onClick={onEmergencyAlert}
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-md shadow-rose-500/25 hover:shadow-lg hover:shadow-rose-500/35 hover:scale-102 active:scale-98 text-xs font-extrabold transition-all"
              title="Emergency SOS / Caregiver Quick Alert"
            >
              <PhoneCall className="w-3.5 h-3.5 animate-bounce-short" />
              <span className="hidden sm:inline">SOS Caregiver</span>
              <span className="sm:hidden">SOS</span>
            </button>

            {/* Notification Bell */}
            <button
              id="btn-open-notifications"
              onClick={onOpenNotifications}
              className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-colors border border-transparent hover:border-slate-200"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-white animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Demo Reset */}
            <button
              id="btn-reset-demo"
              onClick={onResetData}
              title="Reset to initial demo data"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* User Profile Avatar / Quick Details */}
            <button
              id="btn-open-profile"
              onClick={onOpenProfile}
              className="flex items-center gap-2 p-1 rounded-2xl hover:bg-slate-100/80 border border-transparent hover:border-slate-200 transition-all text-left group"
            >
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-teal-500/40 group-hover:ring-teal-500 transition-all"
              />
              <div className="hidden md:block pr-1">
                <p className="text-xs font-extrabold text-slate-800 leading-tight">{user.name}</p>
                <p className="text-[10px] font-semibold text-teal-600 capitalize">{user.role}</p>
              </div>
            </button>

          </div>
        </div>
      </div>
    </header>
  );
};
