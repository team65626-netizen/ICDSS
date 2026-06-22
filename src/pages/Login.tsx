import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Stethoscope, Mail, Lock, Eye, EyeOff, AlertTriangle, LifeBuoy, Info, Moon, Sun, CheckCircle2, HelpCircle, Headset } from 'lucide-react';
import { useAuth } from '../components/AuthProvider';
import { Modal } from '../components/UI';

interface LoginProps {
  language: 'en' | 'ar';
  setLanguage: (lang: 'en' | 'ar') => void;
  t: any;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

export function Login({ language, setLanguage, t, darkMode, toggleDarkMode }: LoginProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);

  const currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.includes('@')) {
      login(email);
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-[#0f172a]' : 'bg-gradient-to-br from-slate-50 via-white to-teal-50/20'} flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors duration-500`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      {/* Top-Right Toggles */}
      <div className="fixed top-6 right-6 z-20 flex items-center gap-3">
        <div className="flex bg-white/80 dark:bg-slate-800/80 backdrop-blur-md p-1 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <button 
            onClick={() => setLanguage('en')}
            className={`px-3 py-1 text-[10px] font-black rounded-lg transition-all ${language === 'en' ? 'bg-[#1a6b6b] text-white shadow-lg' : 'text-slate-400 dark:text-slate-500'}`}
          >
            EN
          </button>
          <button 
            onClick={() => setLanguage('ar')}
            className={`px-3 py-1 text-[10px] font-black rounded-lg transition-all ${language === 'ar' ? 'bg-[#1a6b6b] text-white shadow-lg' : 'text-slate-400 dark:text-slate-500'}`}
          >
            AR
          </button>
        </div>
        <button 
          onClick={toggleDarkMode}
          className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#1a6b6b] transition-all"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      {/* Identity Section (Outside Card) */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center mb-8"
      >
        <div className={`w-20 h-20 rounded-full border-2 ${darkMode ? 'border-teal-700/50 bg-teal-900/20 text-teal-400' : 'border-[#2d8f8f]/30 bg-[#b8e0e0]/15 text-[#1a6b6b]'} flex items-center justify-center shadow-lg shadow-teal-900/8 relative group`}>
          <Stethoscope size={32} className="group-hover:scale-110 transition-transform duration-300" />
        </div>
        
        <div className="mt-4">
          <h1 className={`text-2xl font-black tracking-tighter ${darkMode ? 'text-white' : 'text-black'}`}>
            I C D S <span className={darkMode ? 'text-[#2d8f8f]' : 'text-[#1a6b6b]'}>S</span>
          </h1>
          <p className={`text-[10px] uppercase font-bold tracking-widest mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Intelligent Clinical Decision Support
          </p>
          <div className={`mt-2 ${darkMode ? 'bg-teal-900/30 text-teal-300' : 'bg-[#b8e0e0]/20 text-[#1a6b6b]'} px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider inline-block`}>
            Internal Medicine
          </div>
        </div>
      </motion.div>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full max-w-[420px] z-10"
      >
        <div className={`${darkMode ? 'bg-slate-800 border-slate-700 shadow-slate-950/50' : 'bg-white border-slate-200 shadow-slate-200/50'} rounded-2xl shadow-xl border p-9 text-center`}>
          {/* Accent Line */}
          <div className="w-12 h-1 bg-gradient-to-r from-teal-400 via-teal-600 to-teal-400 rounded-full mx-auto mb-6"></div>
          
          <h2 className={`text-lg font-bold mb-1 ${darkMode ? 'text-white' : 'text-black'}`}>
            {t.clinicalPortal}
          </h2>
          <p className={`text-[13px] mb-8 ${darkMode ? 'text-slate-400' : 'text-slate-400'}`}>
            {t.verifyCredentials || "Verify your credentials to access the registry."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4 text-start">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block px-1">
                {t.medicalEmail}
              </label>
              <div className="relative group">
                <Mail className={`absolute ${language === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors`} size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="doctor@hospital.med"
                  className={`h-11 w-full ${language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'} ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'} border rounded-xl text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 transition-all font-medium placeholder:text-slate-400`}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block px-1">
                {t.accessKey}
              </label>
              <div className="relative group">
                <Lock className={`absolute ${language === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors`} size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className={`h-11 w-full ${language === 'ar' ? 'pr-10 pl-10' : 'pl-10 pr-10'} ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'} border rounded-xl text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 transition-all font-medium placeholder:text-slate-400`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute ${language === 'ar' ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600`}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="h-11 w-full bg-[#1a6b6b] hover:bg-[#155555] text-white font-bold rounded-xl shadow-lg shadow-teal-900/20 transition-all active:scale-[0.98] mt-4 uppercase tracking-widest text-[11px]"
            >
              {t.signIn}
            </button>
          </form>

          <div className="mt-6 flex flex-col items-center">
            <button 
              onClick={() => setIsForgotModalOpen(true)}
              className={`text-[13px] ${darkMode ? 'text-teal-400' : 'text-teal-600'} font-medium hover:underline hover:${darkMode ? 'text-teal-300' : 'text-teal-700'} transition-colors cursor-pointer`}
            >
              {t.forgotPassword}
            </button>
            <button 
              onClick={() => setIsSupportModalOpen(true)}
              className={`text-[13px] mt-1 ${darkMode ? 'text-teal-400' : 'text-teal-600'} font-medium hover:underline hover:${darkMode ? 'text-teal-300' : 'text-teal-700'} transition-colors cursor-pointer`}
            >
              {t.contactIT}
            </button>

            <div className={`w-full h-[1px] ${darkMode ? 'bg-slate-700' : 'bg-slate-100'} my-4`}></div>

            <button 
              onClick={() => setIsEmergencyModalOpen(true)}
              className="group flex flex-col items-center transition-transform active:scale-95"
            >
              <div className="flex items-center gap-1.5 text-red-500 group-hover:text-red-600 font-medium text-[12px] transition-colors">
                <AlertTriangle size={14} />
                <span>{t.emergencyAccess || "Emergency Access"}</span>
              </div>
              <span className="text-red-400 text-[10px] mt-0.5 tracking-tight font-medium">({t.breakGlass || "Break Glass — Emergency Access"})</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Footer HIPAA Info */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-6 text-center"
      >
        <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${darkMode ? 'text-slate-600' : 'text-slate-300'}`}>
          {t.hipaaCompliant || "HIPAA COMPLIANT | ISO 27001 CERTIFIED"}
        </p>
      </motion.div>

      {/* System Status (Bottom Right) */}
      <div className="fixed bottom-6 right-6 flex flex-col items-end gap-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse shadow-[0_0_8px_rgba(20,184,166,0.5)]"></div>
          <span className={`text-[10px] font-black tracking-widest uppercase ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            {t.systemsOperational || "ALL SYSTEMS OPERATIONAL"}
          </span>
        </div>
        <p className={`text-[9px] font-bold uppercase tracking-widest translate-x-4 ${darkMode ? 'text-slate-700' : 'text-slate-300'}`}>
          {(t.lastChecked || "LAST CHECKED: ")} {currentTime} GST
        </p>
      </div>

      {/* Modals */}
      <Modal 
        isOpen={isForgotModalOpen} 
        onClose={() => setIsForgotModalOpen(false)} 
        title={t.resetCredentials || "Reset Access Credentials"}
      >
        <div className="text-center">
          <HelpCircle className="text-teal-600 w-10 h-10 mx-auto mb-4" />
          <p className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'} leading-relaxed mb-6`}>
            {t.forgotPasswordInstruction || "For security reasons, you cannot reset your password yourself. Please contact the IT Support Desk for assistance."}
          </p>

          <div className="space-y-3 mb-6">
             <div className="flex flex-col items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.hotline || "Hotline"}</span>
                <a href="tel:+20123456789" className="text-teal-600 font-bold hover:underline">+20 123 456 789</a>
             </div>
             <div className="flex flex-col items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.email || "Email"}</span>
                <button onClick={() => navigator.clipboard.writeText('support@icdss.med')} className="text-teal-600 font-bold hover:underline cursor-pointer">support@icdss.med</button>
             </div>
             <div className="flex flex-col items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.responseTime || "Response Time"}</span>
                <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>{t.within15Minutes || "Within 15 minutes for clinical staff"}</span>
             </div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg text-start mb-6">
             <p className="text-xs text-slate-500 leading-relaxed italic">
               ⚠️ {t.forgotVerificationWarning || "You will need your Employee ID and Supervisor PIN for verification."}
             </p>
          </div>

          <button 
            onClick={() => setIsForgotModalOpen(false)}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2.5 rounded-xl font-bold transition-all"
          >
            {t.iUnderstand || "I UNDERSTAND"}
          </button>
        </div>
      </Modal>

      <Modal 
        isOpen={isSupportModalOpen} 
        onClose={() => setIsSupportModalOpen(false)} 
        title={t.itSupportAccess || "IT Support Access"}
      >
        <div className="text-center">
          <Headset className="text-teal-600 w-10 h-10 mx-auto mb-4" />
          <p className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'} leading-relaxed mb-6`}>
            {t.verifySupportIdentity || "Verify your identity to contact the support team."}
          </p>

          <div className="space-y-3 mb-6">
             <div className="flex flex-col items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.emergencyHotline || "Emergency Hotline"}</span>
                <a href="tel:19999" className="text-red-500 font-bold hover:underline text-lg">19999</a>
             </div>
             <div className="flex flex-col items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.emailSupport || "Email Support"}</span>
                <a href="mailto:support@icdss.med" className="text-teal-600 font-bold hover:underline">support@icdss.med</a>
             </div>
             <div className="flex flex-col items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.liveChat || "Live Chat"}</span>
                <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>{t.available247 || "Available 24/7 via MedService Portal"}</span>
             </div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg text-start mb-6">
             <p className="text-xs text-slate-500 leading-relaxed">
               ⚠️ {t.supportSecurityWarning || "For security, you will be asked for your Employee ID and department."}
             </p>
          </div>

          <button 
            onClick={() => setIsSupportModalOpen(false)}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2.5 rounded-xl font-bold transition-all"
          >
            {t.okClose || "OK — CLOSE"}
          </button>
        </div>
      </Modal>

      <Modal 
        isOpen={isEmergencyModalOpen} 
        onClose={() => setIsEmergencyModalOpen(false)} 
        title={t.breakGlassTitle || "Emergency Access — Break Glass"}
        variant="danger"
      >
        <div className="border-l-4 border-red-500 pl-4 py-1">
          <AlertTriangle className="text-red-500 w-12 h-12 mx-auto mb-4" />
          
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl p-4 mb-4">
            <p className="text-red-600 font-black text-[10px] uppercase tracking-widest mb-1">⚠️ {t.criticalWarning || "CRITICAL WARNING"}</p>
            <p className="text-red-800 dark:text-red-300 text-sm font-bold">
              {t.emergencyWarningDesc || "This is for LIFE-THREATENING MEDICAL EMERGENCIES only. Misuse may result in disciplinary action."}
            </p>
          </div>

          <div className={`space-y-4 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'} leading-relaxed mb-8`}>
            <p>• {t.emergencyAccessBypasses || "Emergency access bypasses standard authentication."}</p>
            <p>• {t.emergencyActionsLogged || "All actions will be logged, audited, and reported to the Chief Medical Officer within 24 hours."}</p>
            <p>• {t.emergencyIpRecorded || "Your IP address, session ID, and all clinical decisions will be permanently recorded."}</p>
          </div>

          <div className="space-y-3">
            <button 
              onClick={() => window.location.href='/dashboard?emergency=true'}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-red-500/20 transition-all uppercase tracking-widest text-[11px]"
            >
              {t.confirmEmergency || "CONFIRM EMERGENCY ACCESS"}
            </button>
            <button 
              onClick={() => setIsEmergencyModalOpen(false)}
              className={`w-full ${darkMode ? 'bg-slate-700 text-slate-200 hover:bg-slate-600' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'} font-bold py-3 rounded-xl transition-all uppercase tracking-widest text-[11px]`}
            >
              {t.cancelReturnLogin || "CANCEL — RETURN TO LOGIN"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

