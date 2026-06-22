import React, { useState, useMemo, useEffect } from 'react';
import { Search, Bell, Mail, Moon, Sun, User as UserIcon, Menu, ShieldAlert, AlertTriangle, ChevronRight, Globe, LogOut, PlusCircle, Settings, Users } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_PATIENTS } from '../constants';
import { Patient } from '../types';

interface HeaderProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  language: 'en' | 'ar';
  setLanguage: (lang: 'en' | 'ar') => void;
  toggleSidebar: () => void;
  t: any;
  title: string;
  onNavigate: (path: string) => void;
}

export function Header({ darkMode, toggleDarkMode, language, setLanguage, toggleSidebar, t, title, onNavigate }: HeaderProps) {
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [recentMessages, setRecentMessages] = useState<any[]>([]);

  const [patientsTrigger, setPatientsTrigger] = useState(0);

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

  const [docName, setDocName] = useState(() => {
    try {
      const cached = localStorage.getItem('icdss_doctor_profile_v1');
      if (cached) {
        return JSON.parse(cached).fullName;
      }
    } catch (e) {}
    return user?.name || 'Dr. Sarah Ahmed';
  });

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
    // If icdss_doctor_accounts doesn't exist, seed it with current profile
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

    // Switch directly to newly added account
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
          setAvatarInitials(parsed.avatarInitials);
          setDocName(parsed.fullName);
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

  // Get patients for global search
  const patients = useMemo(() => {
    const local = localStorage.getItem('hospital_patients') || localStorage.getItem('patients') || localStorage.getItem('icdss_patients');
    const localPatients: Patient[] = local ? JSON.parse(local) : [];
    const combined = [...localPatients, ...MOCK_PATIENTS];
    const seen = new Set();
    return combined.filter(p => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
  }, [patientsTrigger]);

  const filteredPatients = useMemo(() => {
    if (searchQuery.length < 2) return [];
    return patients.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.mrn.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 5);
  }, [searchQuery, patients]);

  const [notifications, setNotifications] = useState([
    { 
      id: '1', 
      title: 'Drug Interaction Detected', 
      desc: 'Warfarin + Aspirin interaction risk for Sara Blake (MRN: #100005)', 
      time: '2 mins ago',
      type: 'critical' 
    },
    { 
      id: '2', 
      title: 'CKD Risk Alert', 
      desc: 'Lisinopril + Furosemide monitoring required for Karim Hassan', 
      time: '15 mins ago',
      type: 'critical' 
    },
    { 
      id: '3', 
      title: 'New Consultation Request', 
      desc: 'Dr. Sarah Smith requested a cardiology review for Patient #100012', 
      time: '1 hour ago',
      type: 'info' 
    }
  ]);

  const unreadCount = notifications.length;

  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    const handlePatientsUpdated = () => {
      setPatientsTrigger(prev => prev + 1);
    };
    window.addEventListener('patients-updated', handlePatientsUpdated);
    return () => window.removeEventListener('patients-updated', handlePatientsUpdated);
  }, []);

  useEffect(() => {
    const checkInbox = () => {
      const local = localStorage.getItem('icdss_messages');
      if (local) {
        const msgs = JSON.parse(local);
        const inbox = msgs.filter((m: any) => m.toId === 'dr-001' && !m.isArchived);
        const unreadCount = inbox.filter((m: any) => !m.isRead).length;
        setUnreadMessages(unreadCount);
        setRecentMessages(inbox.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4));
      }
    };
    checkInbox();
    window.addEventListener('messages-updated', checkInbox);
    return () => window.removeEventListener('messages-updated', checkInbox);
  }, []);

  return (
    <header className="h-14 bg-white border-b border-slate-200 sticky top-0 z-40 px-6 flex items-center justify-between transition-colors duration-300 no-print">
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={toggleSidebar}
          className="lg:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-xl transition-colors"
          aria-label="Toggle Sidebar"
        >
          <Menu size={20} />
        </button>

        <h2 className="text-black font-semibold text-lg whitespace-nowrap">{title}</h2>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 justify-center px-8">
          <div className="relative w-full max-w-md" id="global-search-container">
            <Search className={`absolute ${language === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} size={16} />
            <input 
              type="text" 
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearching(true)}
              className={`w-full ${language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2 bg-slate-100 border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all placeholder:text-slate-400`}
            />

            <AnimatePresence>
              {isSearching && searchQuery.length >= 2 && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsSearching(false)} />
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden"
                  >
                    <div className="p-2">
                       {filteredPatients.length > 0 ? (
                         filteredPatients.map(p => (
                           <button 
                             key={p.id}
                             className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors rounded-xl text-left"
                             onClick={() => {
                               // This should navigate to patient, assuming a navigate prop or using window dispatch
                               window.dispatchEvent(new CustomEvent('navigate-patient', { detail: p.id }));
                               setIsSearching(false);
                               setSearchQuery('');
                             }}
                           >
                             <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                               <UserIcon size={16} />
                             </div>
                             <div className="flex-1 min-w-0">
                               <p className="text-sm font-bold text-slate-800 truncate">{p.name}</p>
                               <p className="text-[10px] text-slate-400 font-medium">
                                 MRN: {p.mrn} • {p.diagnosis[0]?.name || 'No Diagnosis'} ({p.diagnosis[0]?.code || 'N/A'})
                               </p>
                             </div>
                             <ChevronRight size={14} className="text-slate-300" />
                           </button>
                         ))
                       ) : (
                         <div className="p-8 text-center">
                           <p className="text-xs font-bold text-slate-400">No patients found</p>
                         </div>
                       )}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 ml-4 rtl:mr-4 rtl:ml-0">
        {/* Language Toggle */}
        <button 
          onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
          className="p-2.5 text-slate-400 hover:text-[#1a6b6b] hover:bg-[#1a6b6b]/5 rounded-xl transition-all flex items-center gap-1.5"
          title={language === 'en' ? 'Switch to Arabic' : 'Switch to English'}
        >
          <Globe size={18} />
          <span className="text-[10px] font-black uppercase tracking-widest">{language === 'en' ? 'AR' : 'EN'}</span>
        </button>

        {/* Dark Mode Toggle */}
        <button 
          onClick={toggleDarkMode}
          className="p-2.5 text-slate-400 hover:text-[#1a6b6b] hover:bg-[#1a6b6b]/5 rounded-xl transition-all"
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div className="relative">
          <button 
            onClick={() => setShowMessages(!showMessages)}
            className="p-2 text-slate-400 hover:text-[#1a6b6b] hover:bg-[#1a6b6b]/5 rounded-xl transition-all relative"
          >
            <Mail size={18} />
            {unreadMessages > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-teal-500 text-white text-[9px] font-black flex items-center justify-center rounded-full border-2 border-white ring-1 ring-teal-500/20">
                {unreadMessages}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showMessages && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowMessages(false)}
                />
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className={`absolute ${language === 'ar' ? 'left-0' : 'right-0'} mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden shadow-slate-200`}
                >
                  <div className="p-4 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                    <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">{t.medicalEmail}</h3>
                    <button 
                      onClick={() => {
                        setShowMessages(false);
                        window.dispatchEvent(new CustomEvent('navigate-messages'));
                      }}
                      className="text-[10px] font-black text-[#1a6b6b] uppercase tracking-widest hover:underline"
                    >
                      {t.viewAll}
                    </button>
                  </div>
                  <div className="max-h-[360px] overflow-y-auto">
                    {recentMessages.length > 0 ? (
                      recentMessages.map((m: any) => (
                        <button 
                          key={m.id}
                          onClick={() => {
                            setShowMessages(false);
                            window.dispatchEvent(new CustomEvent('navigate-messages'));
                          }}
                          className={`w-full text-left rtl:text-right p-4 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 flex flex-col gap-1 ${
                            !m.isRead ? 'bg-[#1a6b6b]/5' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                             <p className="text-xs font-black text-slate-800 truncate">{m.subject}</p>
                             {!m.isRead && <div className="w-2 h-2 bg-teal-500 rounded-full flex-shrink-0" />}
                          </div>
                          <p className="text-[10px] text-slate-500 line-clamp-1">{m.body}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-[9px] font-bold text-slate-400">Dr. Sarah Smith</span>
                            <span className="text-[9px] font-bold text-slate-300">2h ago</span>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="p-8 text-center">
                        <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Mail size={18} className="text-slate-300" />
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase">Inbox is Empty</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-slate-400 hover:text-[#1a6b6b] hover:bg-[#1a6b6b]/5 rounded-xl transition-all relative"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-black flex items-center justify-center rounded-full border-2 border-white ring-1 ring-red-500/20">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowNotifications(false)}
                />
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className={`absolute ${language === 'ar' ? 'left-0' : 'right-0'} mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden shadow-slate-200`}
                >
                  <div className="p-4 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                    <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Active Alerts</h3>
                    <button 
                      onClick={() => setNotifications([])}
                      className="text-[10px] font-black text-[#1a6b6b] uppercase tracking-widest hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-[360px] overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((n: any) => (
                        <button 
                          key={n.id}
                          onClick={() => {
                            setShowNotifications(false);
                          }}
                          className="w-full text-left p-4 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 flex gap-3"
                        >
                          <div className={`p-2 rounded-xl h-fit ${
                            n.type === 'critical' ? 'bg-red-50 text-red-500' : 'bg-yellow-50 text-yellow-500'
                          }`}>
                            {n.type === 'critical' ? <ShieldAlert size={16} /> : <AlertTriangle size={16} />}
                          </div>
                          <div>
                            <p className="text-[11px] font-bold text-slate-800 mb-0.5">{n.title}</p>
                            <p className="text-[10px] font-medium text-slate-500 leading-relaxed">{n.desc}</p>
                            <p className="text-[9px] font-black text-slate-400 mt-2 uppercase tracking-tight">{n.time}</p>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="p-8 text-center">
                        <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Bell size={18} className="text-slate-300" />
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase">No Alerts</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
        
        <div className="h-8 w-[1px] bg-slate-200 mx-1"></div>

        <div className="relative">
          <button 
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="w-10 h-10 rounded-full bg-[#1a6b6b]/10 hover:bg-[#1a6b6b]/20 flex items-center justify-center text-[#1a6b6b] font-black text-sm border border-[#1a6b6b]/10 transition-all cursor-pointer shadow-sm overflow-hidden animate-none"
            title="User Profile and Session"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="Doctor Avatar" className="w-full h-full object-cover" />
            ) : (
              avatarInitials
            )}
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowUserMenu(false)}
                />
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className={`absolute ${language === 'ar' ? 'left-0' : 'right-0'} mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden font-sans`}
                >
                  <div className="p-4 border-b border-slate-50 bg-slate-50/50">
                    <p className="text-xs font-bold text-slate-800 truncate">{docName}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                      {language === 'ar' ? 'الباطنة العامة' : 'Internal Medicine'}
                    </p>
                  </div>
                  <div className="p-1.5 space-y-1">
                    <button 
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate('/doctor-profile');
                      }}
                      className="w-full text-left rtl:text-right px-3 py-2 text-xs font-bold text-slate-700 hover:text-[#1a6b6b] hover:bg-teal-500/5 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <UserIcon size={14} className="text-slate-400" />
                      <span>{language === 'ar' ? 'ملفي الشخصي' : 'My Profile'}</span>
                    </button>
                    
                    <div className="h-[1px] bg-slate-100 my-1 mx-1.5"></div>

                    {/* Switch Account */}
                    <button 
                      onClick={() => {
                        setShowUserMenu(false);
                        setShowSwitchAccountModal(true);
                      }}
                      className="w-full text-left rtl:text-right px-3 py-2 text-xs font-bold text-slate-700 hover:text-[#1a6b6b] hover:bg-teal-500/5 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Users size={14} className="text-slate-400" />
                      <span>{language === 'ar' ? 'تبديل الحساب' : 'Switch Account'}</span>
                    </button>

                    {/* Add Account */}
                    <button 
                      onClick={() => {
                        setShowUserMenu(false);
                        setShowAddAccountModal(true);
                      }}
                      className="w-full text-left rtl:text-right px-3 py-2 text-xs font-bold text-slate-700 hover:text-[#1a6b6b] hover:bg-teal-500/5 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <PlusCircle size={14} className="text-slate-400" />
                      <span>{language === 'ar' ? 'إضافة حساب ➕' : '➕ Add Account'}</span>
                    </button>

                    <div className="h-[1px] bg-slate-100 my-1 mx-1.5"></div>

                    <button 
                      onClick={() => {
                        setShowUserMenu(false);
                        logout();
                      }}
                      className="w-full text-left rtl:text-right px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut size={14} className="text-red-500" />
                      <span>{language === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add Account Modal */}
      <AnimatePresence>
        {showAddAccountModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowAddAccountModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md border border-slate-150 shadow-2xl relative z-10 font-sans"
            >
              <h3 className="text-sm font-black uppercase tracking-widest text-[#1a6b6b] mb-4">
                {language === 'ar' ? 'إضافة حساب طبيب جديد' : 'Add New Doctor Account'}
              </h3>
              
              <form onSubmit={handleAddNewAccountSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {language === 'ar' ? 'الاسم الكامل' : 'Full Name'}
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

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {language === 'ar' ? 'التخصص' : 'Specialty'}
                  </label>
                  <input 
                    type="text"
                    required
                    value={newAccSpecialty}
                    onChange={(e) => setNewAccSpecialty(e.target.value)}
                    placeholder="e.g. General Surgery"
                    className="w-full px-4 py-2.5 rounded-xl text-xs bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                  </label>
                  <input 
                    type="email"
                    required
                    value={newAccEmail}
                    onChange={(e) => setNewAccEmail(e.target.value)}
                    placeholder="e.g. john.doe@icdss.med"
                    className="w-full px-4 py-2.5 rounded-xl text-xs bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-slate-800"
                  />
                </div>

                <div className="flex gap-3 pt-3">
                  <button 
                    type="submit"
                    className="flex-1 bg-[#1a6b6b] hover:bg-[#155555] active:bg-[#0f3d3d] text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-sm cursor-pointer border-0"
                  >
                    {language === 'ar' ? 'حفظ الحساب' : 'Save Account'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowAddAccountModal(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer border-0"
                  >
                    {language === 'ar' ? 'إلغاء' : 'Cancel'}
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowSwitchAccountModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md border border-slate-150 shadow-2xl relative z-10 font-sans max-h-[80vh] overflow-y-auto"
            >
              <h3 className="text-sm font-black uppercase tracking-widest text-[#1a6b6b] mb-4">
                {language === 'ar' ? 'تبديل حساب الطبيب' : 'Switch Doctor Account'}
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
                        <span className="block text-xs font-bold text-slate-800 truncate">{acc.name}</span>
                        <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 truncate">
                          {acc.specialty}
                        </span>
                      </div>
                      {isCurrent && (
                        <span className="text-[10px] bg-teal-500 text-white rounded-full px-2 py-0.5 font-bold shrink-0">
                          {language === 'ar' ? 'نشط' : 'Active'}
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
                  className="flex-1 bg-[#1a6b6b] hover:bg-[#155555] active:bg-[#0f3d3d] text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-sm cursor-pointer border-0"
                >
                  {language === 'ar' ? '➕ إضافة حساب جديد' : '➕ Add Account'}
                </button>
                <button 
                  type="button"
                  onClick={() => setShowSwitchAccountModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer border-0"
                >
                  {language === 'ar' ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
