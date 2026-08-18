import React from 'react';
import { 
  CalendarCheck, 
  Archive, 
  Share2, 
  HeartHandshake, 
  Settings, 
  Plus,
  ShieldCheck
} from 'lucide-react';
import { UserRole, AppTheme } from '../types';

export type NavTab = 'home' | 'cabinet' | 'community' | 'caregiver' | 'admin_queue' | 'profile';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onAddMedicine: () => void;
  userRole: UserRole;
  pendingReviewsCount?: number;
  currentTheme?: AppTheme;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  onAddMedicine,
  userRole,
  pendingReviewsCount = 0,
  currentTheme = 'emerald'
}) => {
  const navItems = [
    {
      id: 'home' as NavTab,
      label: 'Schedule',
      icon: <CalendarCheck className="w-5 h-5" />,
      roles: ['patient', 'caregiver', 'community_member', 'admin']
    },
    {
      id: 'cabinet' as NavTab,
      label: 'Cabinet',
      icon: <Archive className="w-5 h-5" />,
      roles: ['patient', 'caregiver']
    },
    {
      id: 'community' as NavTab,
      label: 'Share Hub',
      icon: <Share2 className="w-5 h-5" />,
      roles: ['patient', 'caregiver', 'community_member', 'admin']
    },
    {
      id: 'caregiver' as NavTab,
      label: 'Caregiver',
      icon: <HeartHandshake className="w-5 h-5" />,
      roles: ['caregiver', 'patient', 'admin']
    },
    ...(userRole === 'admin' ? [{
      id: 'admin_queue' as NavTab,
      label: 'Safety Queue',
      icon: <ShieldCheck className="w-5 h-5" />,
      roles: ['admin'],
      badge: pendingReviewsCount > 0 ? pendingReviewsCount : undefined
    }] : []),
    {
      id: 'profile' as NavTab,
      label: 'Settings',
      icon: <Settings className="w-5 h-5" />,
      roles: ['patient', 'caregiver', 'community_member', 'admin']
    }
  ];

  const themeGradients: Record<AppTheme, string> = {
    emerald: 'from-teal-600 to-emerald-500',
    indigo: 'from-indigo-600 to-violet-500',
    coral: 'from-rose-500 to-amber-500',
    obsidian: 'from-slate-800 to-slate-950'
  };

  const themeTextColors: Record<AppTheme, string> = {
    emerald: 'text-teal-700',
    indigo: 'text-indigo-700',
    coral: 'text-rose-700',
    obsidian: 'text-slate-900'
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-xl border-t border-slate-200/80 shadow-xl">
      <div className="max-w-md mx-auto px-3 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              onClick={() => onTabChange(item.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 ${
                isActive 
                  ? `${themeTextColors[currentTheme]} font-extrabold scale-105` 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {isActive && (
                <span className={`absolute -top-1.5 w-8 h-1 bg-gradient-to-r ${themeGradients[currentTheme]} rounded-full shadow-xs`} />
              )}
              <div className={`p-1.5 rounded-xl transition-all ${
                isActive 
                  ? 'bg-slate-100/90 shadow-xs' 
                  : 'hover:bg-slate-100/50'
              }`}>
                {item.icon}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 font-medium">{item.label}</span>

              {item.badge !== undefined && (
                <span className="absolute top-0 right-1.5 w-4 h-4 bg-purple-600 text-white text-[9px] font-black rounded-full flex items-center justify-center ring-2 ring-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Center Floating Quick Add button if on home or cabinet */}
        {(activeTab === 'home' || activeTab === 'cabinet') && (
          <button
            id="floating-add-med-btn"
            onClick={onAddMedicine}
            className={`flex flex-col items-center justify-center -mt-6 bg-gradient-to-tr ${themeGradients[currentTheme]} text-white w-13 h-13 rounded-full shadow-lg shadow-teal-500/30 hover:scale-110 active:scale-95 transition-all ring-4 ring-white`}
            title="Add Medicine"
          >
            <Plus className="w-6 h-6 stroke-[3]" />
          </button>
        )}
      </div>
    </nav>
  );
};
