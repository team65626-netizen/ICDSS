import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Brain, 
  Microscope,
  Pill, 
  FileCode,
  MessageSquareText,
  LogOut,
  Stethoscope,
  Mail,
  PlusCircle,
  Settings,
  Users,
  User
} from 'lucide-react';
import { useAuth } from './AuthProvider';
import { Toast } from './UI';

interface SidebarProps {
  activePath: string;
  onNavigate: (path: string) => void;
  t: any;
}

export function Sidebar({ activePath, onNavigate, t }: SidebarProps) {
  const { user, logout } = useAuth();
  const [toastMessage, setToastMessage] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);

  const [docName, setDocName] = useState(() => {
    try {
      const cached = localStorage.getItem('icdss_doctor_profile_v1');
      if (cached) {
        return JSON.parse(cached).fullName;
      }
    } catch (e) {}
    return user?.name || t.drSarahAhmed || "Dr. Sarah Ahmed";
  });

  const [avatarInitials, setAvatarInitials] = useState(() => {
    try {
      const cached = localStorage.getItem('icdss_doctor_profile_v1');
      if (cached) {
        return JSON.parse(cached).avatarInitials;
      }
    } catch (e) {}
    return 'SA';
  });

  const [avatarUrl, setAvatarUrl] = useState(() => {
    return localStorage.getItem('icdss_doctor_avatar') || '';
  });

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [showSwitchAccountModal, setShowSwitchAccountModal] = useState(false);

  // Modal input state
  const [newAccName, setNewAccName] = useState('');
  const [newAccSpecialty, setNewAccSpecialty] = useState('');
  const [newAccEmail, setNewAccEmail] = useState('');

  // Loaded accounts state
  const [accounts, setAccounts] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem('icdss_doctor_accounts');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [
      { id: 'dr-001', name: 'Dr. Sarah Ahmed', specialty: 'Internal Medicine', email: 'sarah.ahmed@icdss-hospital.med' }
    ];
  });

  useEffect(() => {
    // If icdss_doctor_accounts doesn't exist, seed it
    if (!localStorage.getItem('icdss_doctor_accounts')) {
      const defaultAccounts = [
        { id: 'dr-001', name: 'Dr. Sarah Ahmed', specialty: 'Internal Medicine', email: 'sarah.ahmed@icdss-hospital.med' }
      ];
      localStorage.setItem('icdss_doctor_accounts', JSON.stringify(defaultAccounts));
    }
  }, []);

  // Sync / write accounts helper
  const saveAccounts = (newAccounts: any[]) => {
    setAccounts(newAccounts);
    localStorage.setItem('icdss_doctor_accounts', JSON.stringify(newAccounts));
    window.dispatchEvent(new Event('doctor-accounts-updated'));
  };

  const handleAddNewAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim() || !newAccSpecialty.trim() || !newAccEmail.trim()) {
      alert('All fields are required!');
      return;
    }
    const newAcc = {
      id: 'dr-' + Date.now(),
      name: newAccName.trim(),
      specialty: newAccSpecialty.trim(),
      email: newAccEmail.trim()
    };
    const updated = [...accounts, newAcc];
    saveAccounts(updated);
    
    // Clear & Close
    setNewAccName('');
    setNewAccSpecialty('');
    setNewAccEmail('');
    setShowAddAccountModal(false);

    // Switch directly to the new account
    handleSwitchAccount(newAcc);
  };

  const handleSwitchAccount = (account: any) => {
    const initials = account.name
      .split(' ')
      .filter((n: string) => !n.toLowerCase().includes('dr') && !n.toLowerCase().includes('د.'))
      .map((n: string) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'Dr';

    const updatedProfile = {
      fullName: account.name,
      doctorId: account.id || "DR-new",
      email: account.email,
      phone: "+20 100 000 0000",
      joined: "June 2026",
      status: "Active",
      avatarInitials: initials || 'SA'
    };

    localStorage.setItem('icdss_doctor_profile_v1', JSON.stringify(updatedProfile));
    
    // Trigger update across app
    window.dispatchEvent(new Event('user-profile-updated'));
    setShowSwitchAccountModal(false);
  };

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const cached = localStorage.getItem('icdss_doctor_profile_v1');
        if (cached) {
          const parsed = JSON.parse(cached);
          setDocName(parsed.fullName);
          setAvatarInitials(parsed.avatarInitials);
        }
        const img = localStorage.getItem('icdss_doctor_avatar') || '';
        setAvatarUrl(img);
      } catch (e) {}
    };
    const handleAccountsUpdate = () => {
      try {
        const stored = localStorage.getItem('icdss_doctor_accounts');
        if (stored) {
          setAccounts(JSON.parse(stored));
        }
      } catch (e) {}
    };

    window.addEventListener('user-profile-updated', handleUpdate);
    window.addEventListener('doctor-accounts-updated', handleAccountsUpdate);

    return () => {
      window.removeEventListener('user-profile-updated', handleUpdate);
      window.removeEventListener('doctor-accounts-updated', handleAccountsUpdate);
    };
  }, []);

  const MENU_ITEMS: { id: string; label: any; icon: any; path: string; comingSoon?: boolean }[] = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard, path: '/dashboard' },
    { id: 'messages', label: t.messages, icon: Mail, path: '/messages' },
    { id: 'history', label: t.patientHistory, icon: ClipboardList, path: '/patients' },
    { id: 'diagnosis', label: t.smartDiagnosis, icon: Brain, path: '/smart-diagnosis' },
    { id: 'disease-prediction', label: t.diseasePrediction || 'Disease Prediction', icon: Microscope, path: '/disease-prediction' },
    { id: 'drug-interaction', label: t.drugInteractionMatching || 'Drug Interaction & Matching', icon: Pill, path: '/drug-interaction' },
    { id: 'medical-coding', label: t.medicalCoding || 'Medical Coding', icon: FileCode, path: '/medical-coding' },
    { id: 'explanation', label: t.explanationModule || 'Explanation Module', icon: MessageSquareText, path: '/explanation' },
  ];

  const handleNavClick = (item: any) => {
    if (item.comingSoon) {
      setToastMessage(`${t.comingSoon}: "${item.label}"`);
      setIsToastVisible(true);
    } else {
      onNavigate(item.path);
    }
  };

  const MessageBadge = () => {
    const [count, setCount] = useState(0);

    useEffect(() => {
      const checkMessages = () => {
        const local = localStorage.getItem('icdss_messages');
        if (local) {
          const msgs = JSON.parse(local);
          const unread = msgs.filter((m: any) => m.toId === 'dr-001' && !m.isRead).length;
          setCount(unread);
        }
      };

      checkMessages();
      window.addEventListener('messages-updated', checkMessages);
      return () => window.removeEventListener('messages-updated', checkMessages);
    }, []);

    if (count === 0) return null;

    return (
      <span className="absolute ltr:right-4 rtl:left-4 top-1/2 -translate-y-1/2 w-5 h-5 bg-teal-500 text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-[#0a4a4a]">
        {count}
      </span>
    );
  };

  return (
    <aside className="w-full bg-[#0a4a4a] flex flex-col h-full border-r border-[#155555]">
      {/* Header */}
      <div className="p-4 shrink-0">
        <div className="flex items-center gap-2">
          <Stethoscope size={20} className="text-[#b8e0e0]" />
          <h1 className="text-white text-lg font-bold whitespace-nowrap">
            ICD<span className="text-[#2d8f8f]">S</span><span className="text-[#b8e0e0]">S</span>
          </h1>
        </div>
        <div className="mt-1.5 opacity-90">
          <p className="text-slate-400 text-[10px] uppercase tracking-wider font-medium whitespace-nowrap">{t.integratedClinical || "Integrated Clinical"}</p>
          <p className="text-slate-500 text-[9px] uppercase tracking-wider font-medium whitespace-nowrap">{t.decisionSupportSystem || "Decision Support System"}</p>
        </div>
        
        <div className="border-b border-[#155555] my-3" />
        
        <p className="text-[#b8e0e0] text-[10px] font-medium uppercase tracking-widest whitespace-nowrap">
          {t.internalMedicine || "Internal Medicine"}
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 pt-2 pb-6 px-3 space-y-1 sidebar-scroll">
        {MENU_ITEMS.map((item) => {
          const isActive = activePath.startsWith(item.path) || (item.path === '/patients' && activePath.startsWith('/patient/'));
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all group relative ${
                isActive 
                  ? 'bg-[#155555] text-white border-l-4 border-[#2d8f8f]' 
                  : 'text-slate-400 hover:text-white hover:bg-[#0d3d3d]'
              }`}
            >
              <item.icon size={16} className={isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300 transition-colors'} />
              <span className="text-sm font-medium">{item.label}</span>
              {item.comingSoon && (
                <span className="bg-[#2d8f8f]/20 text-[#b8e0e0] text-[10px] rounded-full px-2 ml-auto">
                  {t.soon || "Soon"}
                </span>
              )}
              {item.id === 'messages' && (
                <MessageBadge />
              )}
            </button>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-[#155555] relative">
        <AnimatePresence>
          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute bottom-full left-4 right-4 mb-2 bg-[#0c3d3d] border border-[#155555] rounded-xl shadow-xl z-50 overflow-hidden text-slate-200"
              >
                <div className="p-3 border-b border-[#155555] bg-[#092d2d]/30">
                  <p className="text-xs font-bold text-white truncate">{docName}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                    {t.internalMedicine || "Internal Medicine"}
                  </p>
                </div>
                <div className="p-1 space-y-0.5">
                  <button 
                    onClick={() => {
                      setShowUserMenu(false);
                      onNavigate('/doctor-profile');
                    }}
                    className="w-full text-left rtl:text-right px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-[#155555] rounded-lg transition-all flex items-center gap-2 cursor-pointer border-0 bg-transparent"
                  >
                    <User size={12} className="text-slate-400" />
                    <span>{t.myProfile || "My Profile"}</span>
                  </button>

                  <button 
                    onClick={() => {
                      setShowUserMenu(false);
                      setShowSwitchAccountModal(true);
                    }}
                    className="w-full text-left rtl:text-right px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-[#155555] rounded-lg transition-all flex items-center gap-2 cursor-pointer border-0 bg-transparent"
                  >
                    <Users size={12} className="text-slate-400" />
                    <span>Switch Account</span>
                  </button>

                  <button 
                    onClick={() => {
                      setShowUserMenu(false);
                      setShowAddAccountModal(true);
                    }}
                    className="w-full text-left rtl:text-right px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-[#155555] rounded-lg transition-all flex items-center gap-2 cursor-pointer border-0 bg-transparent"
                  >
                    <PlusCircle size={12} className="text-slate-400" />
                    <span>Add Account</span>
                  </button>

                  <button 
                    onClick={() => {
                      setShowUserMenu(false);
                      onNavigate('/doctor-profile');
                    }}
                    className="w-full text-left rtl:text-right px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-[#155555] rounded-lg transition-all flex items-center gap-2 cursor-pointer border-0 bg-transparent"
                  >
                    <Settings size={12} className="text-slate-400" />
                    <span>Settings</span>
                  </button>

                  <div className="h-[1px] bg-[#155555] my-1 mx-1.5"></div>

                  <button 
                    onClick={() => {
                      setShowUserMenu(false);
                      logout();
                    }}
                    className="w-full text-left rtl:text-right px-2.5 py-1.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-950/25 rounded-lg transition-all flex items-center gap-2 cursor-pointer border-0 bg-transparent"
                  >
                    <LogOut size={12} />
                    <span>{t.logout || "Logout"}</span>
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <div className="flex flex-col bg-[#0c3d3d]/40 rounded-xl border border-[#155555]/30 overflow-hidden">
          {/* Avatar + Name Section */}
          <button
            type="button"
            onClick={() => onNavigate('/doctor-profile')}
            className="w-full flex items-center gap-3 p-3 text-left hover:bg-[#155555]/20 transition-all cursor-pointer border-0 bg-transparent focus:outline-none"
            title="View Doctor Profile"
          >
            <div className="w-8 h-8 rounded-full bg-[#155555] text-[#b8e0e0] font-black text-xs flex items-center justify-center shrink-0 border border-[#2d8f8f]/20 overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Doctor Avatar" className="w-full h-full object-cover" />
              ) : (
                avatarInitials
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white font-medium truncate leading-tight text-left">{docName}</p>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 text-left">
                {t.internalMedicine || "Internal Medicine"}
              </p>
            </div>
          </button>

          {/* Thin border separating profile from logout */}
          <div className="h-[1px] bg-[#155555]/60 w-full" />

          {/* Separate Logout Section */}
          <button 
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2 p-2.5 px-3 text-xs font-bold text-red-400 hover:bg-red-50/10 hover:text-red-300 transition-all cursor-pointer border-0 bg-transparent text-left focus:outline-none"
          >
            <LogOut size={13} className="text-red-400 shrink-0" />
            <span>{t.logout || "Logout"}</span>
          </button>
        </div>
      </div>

      {/* Add Account Modal */}
      <AnimatePresence>
        {showAddAccountModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md border border-slate-150 shadow-2xl relative z-10 font-sans"
            >
              <h3 className="text-sm font-black uppercase tracking-widest text-[#1a6b6b] mb-4 text-left">
                Add New Doctor Account
              </h3>
              
              <form onSubmit={handleAddNewAccountSubmit} className="space-y-4">
                <div className="space-y-1 text-left">
                  <label className="text-xs font-bold text-slate-500">
                    Full Name
                  </label>
                  <input 
                    type="text"
                    required
                    value={newAccName}
                    onChange={(e) => setNewAccName(e.target.value)}
                    placeholder="e.g. Dr. John Doe"
                    className="w-full px-4 py-2.5 rounded-xl text-xs bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-slate-800"
                  />
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-xs font-bold text-slate-500">
                    Specialty
                  </label>
                  <input 
                    type="text"
                    required
                    value={newAccSpecialty}
                    onChange={(e) => setNewAccSpecialty(e.target.value)}
                    placeholder="e.g. Pediatrics"
                    className="w-full px-4 py-2.5 rounded-xl text-xs bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-slate-800"
                  />
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-xs font-bold text-slate-500">
                    Email Address
                  </label>
                  <input 
                    type="email"
                    required
                    value={newAccEmail}
                    onChange={(e) => setNewAccEmail(e.target.value)}
                    placeholder="e.g. john@icdss.med"
                    className="w-full px-4 py-2.5 rounded-xl text-xs bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-slate-800"
                  />
                </div>

                <div className="flex gap-3 pt-3">
                  <button 
                    type="submit"
                    className="flex-1 bg-[#1a6b6b] hover:bg-[#155555] text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer border-0"
                  >
                    Save Account
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowAddAccountModal(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer border-0"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Switch Account Modal */}
      <AnimatePresence>
        {showSwitchAccountModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md border border-slate-150 shadow-2xl relative z-10 font-sans max-h-[80vh] overflow-y-auto"
            >
              <h3 className="text-sm font-black uppercase tracking-widest text-[#1a6b6b] mb-4 text-left">
                Switch Doctor Account
              </h3>
              
              <div className="space-y-2.5">
                {accounts.map((acc) => {
                  const initials = acc.name
                    .split(' ')
                    .filter((n: string) => !n.toLowerCase().includes('dr') && !n.toLowerCase().includes('د.'))
                    .map((n: string) => n[0])
                    .join('')
                    .substring(0, 2)
                    .toUpperCase() || 'Dr';
                  const isCurrent = docName === acc.name;
                  return (
                    <button
                      key={acc.id}
                      onClick={() => handleSwitchAccount(acc)}
                      className={`w-full p-3.5 rounded-xl text-left rtl:text-right transition-all flex items-center gap-3 border ${
                        isCurrent 
                          ? 'bg-[#1a6b6b]/5 border-[#1a6b6b]/20 ring-2 ring-teal-500/10' 
                          : 'bg-slate-50 border-slate-100 hover:bg-slate-100/80 hover:border-slate-200'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-[#1a6b6b]/10 text-[#1a6b6b] font-black text-sm flex items-center justify-center shrink-0 border border-[#1a6b6b]/5 overflow-hidden">
                        {isCurrent && avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          initials
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="block text-xs font-bold text-slate-800 text-left truncate">{acc.name}</span>
                        <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 text-left truncate">
                          {acc.specialty}
                        </span>
                      </div>
                      {isCurrent && (
                        <span className="text-[10px] bg-teal-500 text-white rounded-full px-2 py-0.5 font-bold shrink-0">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex gap-3">
                <button 
                  type="button"
                  onClick={() => {
                    setShowSwitchAccountModal(false);
                    setShowAddAccountModal(true);
                  }}
                  className="flex-1 bg-[#1a6b6b] hover:bg-[#155555] text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer border-0"
                >
                  ➕ Add Account
                </button>
                <button 
                  type="button"
                  onClick={() => setShowSwitchAccountModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer border-0"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Toast 
        message={toastMessage} 
        isVisible={isToastVisible} 
        onClose={() => setIsToastVisible(false)} 
      />
    </aside>
  );
}
