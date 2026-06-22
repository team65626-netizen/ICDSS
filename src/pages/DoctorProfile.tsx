import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Edit2, 
  Lock, 
  LogOut, 
  Check, 
  X, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../components/AuthProvider';
import { Toast } from '../components/UI';

interface DoctorProfileProps {
  t: any;
  language: 'en' | 'ar';
}

const LOCAL_STRINGS = {
  en: {
    title: "Doctor Profile",
    personalInfo: "Personal Information",
    changePassword: "Change Password",
    signOutAccount: "Sign out of your account",
    fullName: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    doctorId: "Doctor ID",
    joinedDate: "Joined Date",
    status: "Status",
    statusActive: "Active",
    currentPassword: "Current Password",
    newPassword: "New Password",
    confirmPassword: "Confirm New Password",
    saveChanges: "Save Changes",
    editBtn: "Edit Information",
    cancelBtn: "Cancel",
    logoutBtn: "Log Out",
    changePhoto: "Change Photo",
    specialty: "Internal Medicine",
    roleLabel: "Consultant",
    passwordChangedSuccess: "Password updated successfully!",
    profileSavedSuccess: "Profile saved successfully!",
    photoSimulated: "Photo upload simulated! Avatar initials updated.",
    errorPasswordsDoNotMatch: "New passwords do not match!",
    errorAllFieldsRequired: "All fields are required!",
    errorMinLength: "Password must be at least 6 characters!"
  },
  ar: {
    title: "ملف الطبيب الشخصي",
    personalInfo: "البيانات الشخصية",
    changePassword: "تغيير كلمة المرور",
    signOutAccount: "تسجيل الخروج من حسابك",
    fullName: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    doctorId: "معرف الطبيب",
    joinedDate: "تاريخ الانضمام",
    status: "حالة الحساب",
    statusActive: "نشط",
    currentPassword: "كلمة المرور الحالية",
    newPassword: "كلمة المرور الجديدة",
    confirmPassword: "تأكيد كلمة المرور الجديدة",
    saveChanges: "حفظ التغييرات",
    editBtn: "تعديل البيانات",
    cancelBtn: "إلغاء",
    logoutBtn: "تسجيل الخروج",
    changePhoto: "تغيير الصورة",
    specialty: "الباطنة العامة",
    roleLabel: "طبيب استشاري",
    passwordChangedSuccess: "تم تحديث كلمة المرور بنجاح!",
    profileSavedSuccess: "تم حفظ بيانات الملف الشخصي بنجاح!",
    photoSimulated: "تمت محاكاة رفع الصورة! تم تحديث الحروف الأولى للملف.",
    errorPasswordsDoNotMatch: "كلمات المرور الجديدة غير متطابقة!",
    errorAllFieldsRequired: "جميع الحقول مطلوبة!",
    errorMinLength: "يجب ألا تقل كلمة المرور عن 6 أحرف!"
  }
};

export function DoctorProfile({ t: globalT, language }: DoctorProfileProps) {
  const { logout } = useAuth();
  
  const strings = LOCAL_STRINGS[language] || LOCAL_STRINGS.en;
  
  // Doctor Profile state loaded from localStorage, or defaults
  const [profile, setProfile] = useState(() => {
    try {
      const cached = localStorage.getItem('icdss_doctor_profile_v1');
      if (cached) return JSON.parse(cached);
    } catch (e) {
      console.error("Failed to parse doctor profile from local storage:", e);
    }
    return {
      fullName: "Dr. Sarah Ahmed",
      doctorId: "DR-001",
      email: "sarah.ahmed@icdss-hospital.med",
      phone: "+20 100 000 0000",
      joined: "January 2020",
      status: "Active",
      avatarInitials: "SA"
    };
  });

  const [avatarUrl, setAvatarUrl] = useState(() => {
    return localStorage.getItem('icdss_doctor_avatar') || '';
  });

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Edit Mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ ...profile });
  
  // Change Password state
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  // Feedback states
  const [toastMsg, setToastMsg] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setIsToastVisible(true);
    setErrorBanner(null);
  };

  // Synchronize state if profile is updated elsewhere
  useEffect(() => {
    const handleUpdate = () => {
      try {
        const cached = localStorage.getItem('icdss_doctor_profile_v1');
        if (cached) {
          const parsed = JSON.parse(cached);
          setProfile(parsed);
          setEditForm(parsed);
        }
        const img = localStorage.getItem('icdss_doctor_avatar') || '';
        setAvatarUrl(img);
      } catch (e) {}
    };
    window.addEventListener('user-profile-updated', handleUpdate);
    return () => window.removeEventListener('user-profile-updated', handleUpdate);
  }, []);

  // Synchronize initial app-level mock state if user is updated globally
  useEffect(() => {
    try {
      localStorage.setItem('icdss_doctor_profile_v1', JSON.stringify(profile));
      // Also update standard icdss_user email/name to match
      const existingUser = localStorage.getItem('icdss_user');
      if (existingUser) {
        const parsed = JSON.parse(existingUser);
        parsed.name = profile.fullName;
        parsed.email = profile.email;
        localStorage.setItem('icdss_user', JSON.stringify(parsed));
        // Dispatch an event to notify header/AppContent to reload
        window.dispatchEvent(new Event('user-profile-updated'));
      }
    } catch (e) {
      console.error("Failed to sync profile:", e);
    }
  }, [profile]);

  // Handle Profile Save
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.fullName.trim() || !editForm.email.trim() || !editForm.phone.trim()) {
      setErrorBanner(strings.errorAllFieldsRequired);
      return;
    }
    
    // Compute initials if name changed
    let initials = profile.avatarInitials;
    const nameParts = editForm.fullName.trim().split(' ');
    if (nameParts.length >= 2) {
      // e.g. Dr. Sarah Ahmed -> Dr. is excluded or included
      const filtered = nameParts.filter(p => !p.toLowerCase().includes('dr') && !p.toLowerCase().includes('د.'));
      if (filtered.length >= 2) {
        initials = (filtered[0][0] + filtered[1][0]).toUpperCase();
      } else if (filtered.length === 1) {
        initials = filtered[0].slice(0, 2).toUpperCase();
      } else {
        initials = (nameParts[0][0] + (nameParts[1] ? nameParts[1][0] : '')).toUpperCase();
      }
    } else if (nameParts.length === 1 && nameParts[0]) {
      initials = nameParts[0].slice(0, 2).toUpperCase();
    }

    const updatedProfile = {
      ...profile,
      fullName: editForm.fullName,
      email: editForm.email,
      phone: editForm.phone,
      avatarInitials: initials
    };

    setProfile(updatedProfile);
    setIsEditing(false);
    showToast(strings.profileSavedSuccess);
  };

  // Handle password submission
  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      setErrorBanner(strings.errorAllFieldsRequired);
      return;
    }
    if (passwords.new !== passwords.confirm) {
      setErrorBanner(strings.errorPasswordsDoNotMatch);
      return;
    }
    if (passwords.new.length < 6) {
      setErrorBanner(strings.errorMinLength);
      return;
    }

    // Success simulation
    showToast(strings.passwordChangedSuccess);
    setPasswords({ current: '', new: '', confirm: '' });
  };

  // Real photo upload
  const handlePhotoUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        setErrorBanner(language === 'ar' ? "حجم الصورة يجب أن لا يتجاوز 2 ميجابايت" : "Image size must not exceed 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        localStorage.setItem('icdss_doctor_avatar', base64String);
        setAvatarUrl(base64String);
        window.dispatchEvent(new Event('user-profile-updated'));
        showToast(language === 'ar' ? "تم تحديث الصورة الشخصية بنجاح!" : "Profile photo updated successfully!");
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
      {/* Page Title */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm font-sans shrink-0">
        <h1 className="text-xl font-bold text-slate-800 dark:text-white">
          {strings.title}
        </h1>
        <span className="text-xs font-black text-teal-600 bg-teal-50 dark:bg-teal-950 dark:text-teal-300 px-3 py-1 rounded-full uppercase tracking-wider border border-teal-100 dark:border-teal-900 border-dashed">
          {strings.roleLabel}
        </span>
      </div>

      {/* Error Alert Display */}
      {errorBanner && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-2xl flex items-center gap-3 text-red-700 dark:text-red-400 font-sans"
        >
          <AlertCircle size={18} className="shrink-0" />
          <span className="text-xs font-bold">{errorBanner}</span>
          <button onClick={() => setErrorBanner(null)} className="ml-auto p-1 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-lg transition-all text-red-500">
            <X size={14} />
          </button>
        </motion.div>
      )}

      {/* Profile Core Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start font-sans">
        
        {/* Left Column (1/3) */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6 flex flex-col items-center text-center space-y-5 transition-all">
          
          {/* Large initials circle */}
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 flex items-center justify-center text-3xl font-black border-4 border-teal-50 dark:border-teal-950 ring-2 ring-teal-500/10 shadow-inner overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Doctor Avatar" className="w-full h-full object-cover" />
              ) : (
                profile.avatarInitials
              )}
            </div>
            {/* Hover overlay or subtle badge */}
            <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#1a6b6b] text-white flex items-center justify-center border-2 border-white dark:border-slate-800 shadow-md cursor-pointer hover:bg-[#155555] transition-all animate-none"
              onClick={handlePhotoUploadClick}
              title={strings.changePhoto}
            >
              <Camera size={14} />
            </span>
          </div>

          <div>
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <button 
              type="button"
              onClick={handlePhotoUploadClick}
              className="text-[11px] font-black tracking-widest text-[#1a6b6b] dark:text-teal-400 hover:underline uppercase flex items-center gap-1.5 mx-auto bg-slate-50 dark:bg-slate-900/35 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800 cursor-pointer"
            >
              <Camera size={13} />
              <span>{strings.changePhoto}</span>
            </button>
          </div>

          <div className="space-y-1.5 w-full">
            <h2 className="text-xl font-bold text-slate-850 dark:text-white truncate">
              {profile.fullName}
            </h2>
            <div className="flex flex-wrap justify-center gap-2">
              <span className="bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 rounded-full px-3 py-0.5 text-xs font-bold border border-teal-100 dark:border-teal-900/60 max-w-full">
                {strings.specialty}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest pt-1">
              {strings.roleLabel}
            </p>
          </div>

          <div className="w-full border-t border-slate-100 dark:border-slate-700/60 pt-4 text-start">
            <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">{strings.doctorId}</p>
                <p className="text-slate-800 dark:text-slate-200 mt-1 font-bold">{profile.doctorId}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">{strings.joinedDate}</p>
                <p className="text-slate-800 dark:text-slate-200 mt-1 font-bold">{profile.joined}</p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card 1: Personal Information */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6 space-y-5 transition-all">
            <div className="flex justify-between items-center border-b border-slate-55 dark:border-slate-700/60 pb-3">
              <div className="flex items-center gap-2 text-[#1a6b6b] dark:text-teal-400">
                <User size={18} />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-white">
                  {strings.personalInfo}
                </h3>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setEditForm({ ...profile });
                    setIsEditing(true);
                  }}
                  className="flex items-center gap-1.5 text-xs font-bold text-[#1a6b6b] dark:text-teal-400 hover:bg-[#1a6b6b]/5 px-3 py-1.5 rounded-xl border border-[#1a6b6b]/20 dark:border-teal-500/10 transition-all cursor-pointer"
                >
                  <Edit2 size={13} />
                  <span>{strings.editBtn}</span>
                </button>
              )}
            </div>

            <AnimatePresence mode="wait">
              {isEditing ? (
                <motion.form 
                  key="edit-form"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  onSubmit={handleSaveProfile} 
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{strings.fullName}</label>
                      <input 
                        type="text" 
                        value={editForm.fullName} 
                        onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                        required
                      />
                    </div>
                    <div className="space-y-1.5 opacity-65">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{strings.doctorId}</label>
                      <input 
                        type="text" 
                        value={editForm.doctorId} 
                        className="w-full px-4 py-2.5 rounded-xl text-xs bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-slate-500 dark:text-slate-400 focus:outline-none cursor-not-allowed"
                        disabled 
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{strings.email}</label>
                      <input 
                        type="email" 
                        value={editForm.email} 
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{strings.phone}</label>
                      <input 
                        type="text" 
                        value={editForm.phone} 
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="bg-[#1a6b6b] hover:bg-[#155555] active:bg-[#0f3d3d] text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                    >
                      <Check size={14} />
                      <span>{strings.saveChanges}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300 font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <X size={14} />
                      <span>{strings.cancelBtn}</span>
                    </button>
                  </div>
                </motion.form>
              ) : (
                <motion.div 
                  key="view-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-5"
                >
                  <div className="flex gap-3 items-start">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-400 mt-0.5">
                      <User size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">{strings.fullName}</p>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">{profile.fullName}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-400 mt-0.5">
                      <ShieldCheck size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">{strings.doctorId}</p>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">{profile.doctorId}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-400 mt-0.5">
                      <Mail size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">{strings.email}</p>
                      <p className="text-sm font-bold text-slate-850 dark:text-slate-200 mt-1 truncate">{profile.email}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-400 mt-0.5">
                      <Phone size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">{strings.phone}</p>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">{profile.phone}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-400 mt-0.5">
                      <Calendar size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">{strings.joinedDate}</p>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">{profile.joined}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 mt-0.5">
                      <ShieldCheck size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">{strings.status}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{strings.statusActive}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Card 2: Change Password */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#1a6b6b] dark:text-teal-400 border-b border-slate-55 dark:border-slate-700/60 pb-3">
              <Lock size={18} />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-white">
                {strings.changePassword}
              </h3>
            </div>

            <form onSubmit={handleSavePassword} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{strings.currentPassword}</label>
                  <input 
                    type="password"
                    value={passwords.current}
                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    placeholder="••••••••"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{strings.newPassword}</label>
                  <input 
                    type="password"
                    value={passwords.new}
                    onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    placeholder="••••••••"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{strings.confirmPassword}</label>
                  <input 
                    type="password"
                    value={passwords.confirm}
                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="bg-[#1a6b6b] hover:bg-[#155555] active:bg-[#0f3d3d] text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow-sm transition-all text-center"
                >
                  {strings.saveChanges}
                </button>
              </div>
            </form>
          </div>

          {/* Card 3: Logout */}
          <div className="bg-slate-50 dark:bg-slate-900/45 rounded-2xl border border-red-100 dark:border-red-950/40 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex gap-3">
              <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-xl">
                <LogOut size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 font-sans">
                  {strings.signOutAccount}
                </h4>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-sans">
                  {strings.signOutAccount === "Sign out of your account" 
                    ? "Close your current session on this hospital terminal." 
                    : "إغلاق جلستك السريرية الحالية على هذه المحطة الطبية."}
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              className="bg-red-50 hover:bg-red-100 text-red-650 font-bold text-xs px-5 py-2.5 rounded-xl shrink-0 transition-all border border-red-250 cursor-pointer uppercase flex items-center gap-1.5 text-center"
            >
              <LogOut size={13} />
              <span>{strings.logoutBtn}</span>
            </button>
          </div>

        </div>

      </div>

      {/* Global Interactive Toast Notification */}
      <Toast 
        message={toastMsg} 
        isVisible={isToastVisible} 
        onClose={() => setIsToastVisible(false)} 
      />
    </div>
  );
}
