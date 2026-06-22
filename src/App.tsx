import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './components/AuthProvider';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { PatientList } from './pages/PatientList';
import { PatientDetail } from './pages/PatientDetail';
import { RegisterPatient } from './pages/RegisterPatient';
import SmartDiagnosis from './pages/SmartDiagnosis';
import DiseasePrediction from './pages/DiseasePrediction';
import { Messages } from './pages/Messages';
import DrugInteraction from './pages/DrugInteraction';
import MedicalCoding from './pages/MedicalCoding';
import Explanation from './pages/Explanation';
import { DoctorProfile } from './pages/DoctorProfile';
import { ComingSoon } from './pages/ComingSoon';
import { MOCK_PATIENTS } from './constants';
import { translations } from './translations';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [currentPath, setCurrentPath] = useState('/dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('icdss_theme') === 'dark');
  const [language, setLanguage] = useState<'en' | 'ar'>(() => (localStorage.getItem('icdss_lang') as 'en' | 'ar') || 'en');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1366);
  
  const [patients, setPatients] = useState(() => {
    const local = localStorage.getItem('hospital_patients') || localStorage.getItem('patients') || localStorage.getItem('icdss_patients');
    const localPatients = local ? JSON.parse(local) : [];
    const combined = [...localPatients, ...MOCK_PATIENTS];
    const seen = new Set();
    return combined.filter(p => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
  });
  
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      if (width >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };
    
    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    
    const handleGlobalNavigate = (e: any) => {
      const patientId = e.detail;
      navigateToPatient(patientId);
    };
    window.addEventListener('navigate-patient', handleGlobalNavigate);

    const handleMessagesNavigate = () => {
      onNavigate('/messages');
    };
    window.addEventListener('navigate-messages', handleMessagesNavigate);

    const handlePatientsUpdate = () => {
      const local = localStorage.getItem('hospital_patients') || localStorage.getItem('patients') || localStorage.getItem('icdss_patients');
      const localPatients = local ? JSON.parse(local) : [];
      const combined = [...localPatients, ...MOCK_PATIENTS];
      const seen = new Set();
      const deduped = combined.filter(p => {
        if (seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });
      setPatients(deduped);
    };
    window.addEventListener('patients-updated', handlePatientsUpdate);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('navigate-patient', handleGlobalNavigate);
      window.removeEventListener('patients-updated', handlePatientsUpdate);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('icdss_theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('icdss_lang', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  if (!isAuthenticated) {
    return <Login language={language} setLanguage={setLanguage} t={translations[language]} darkMode={darkMode} toggleDarkMode={() => setDarkMode(!darkMode)} />;
  }

  const t = translations[language];

  const navigateToPatient = (id: string) => {
    setSelectedPatientId(id);
    setCurrentPath(`/patient/${id}`);
    if (window.innerWidth < 1024) setSidebarOpen(false);
  };

  const onNavigate = (path: string) => {
    setCurrentPath(path);
    if (window.innerWidth < 1024) setSidebarOpen(false);
  };

  const renderContent = () => {
    if (currentPath.startsWith('/patient/')) {
      const patient = patients.find((p) => p.id === selectedPatientId) || patients[0];
      return <PatientDetail patient={patient} onBack={() => setCurrentPath('/patients')} t={t} language={language} />;
    }

    switch (currentPath) {
      case '/dashboard':
        return <Dashboard 
          patients={patients}
          onPatientClick={navigateToPatient} 
          onNavigate={onNavigate} 
          t={t}
          language={language}
        />;
      case '/patients':
        return <PatientList patients={patients} onPatientClick={navigateToPatient} onRegister={() => setCurrentPath('/register')} t={t} />;
      case '/register':
        return <RegisterPatient 
          onBack={() => setCurrentPath('/dashboard')} 
          onSuccess={(id) => {
            const local = localStorage.getItem('hospital_patients') || localStorage.getItem('patients') || localStorage.getItem('icdss_patients');
            const localPatients = local ? JSON.parse(local) : [];
            const combined = [...localPatients, ...MOCK_PATIENTS];
            const seen = new Set();
            const deduped = combined.filter(p => {
              if (seen.has(p.id)) return false;
              seen.add(p.id);
              return true;
            });
            setPatients(deduped);
            navigateToPatient(id);
          }} 
          t={t} 
          language={language}
        />;
      case '/smart-diagnosis':
        return <SmartDiagnosis t={t} language={language} />;
      case '/disease-prediction':
        return <DiseasePrediction t={t} language={language} />;
      case '/messages':
        return <Messages t={t} language={language} />;
      case '/drug-interaction':
        return <DrugInteraction t={t} language={language} />;
      case '/medical-coding':
        return <MedicalCoding t={t} language={language} />;
      case '/explanation':
        return <Explanation t={t} language={language} selectedPatientId={selectedPatientId} patients={patients} />;
      case '/doctor-profile':
        return <DoctorProfile t={t} language={language} />;
      case '/drugs':
        return <ComingSoon title={t.drugInteraction} t={t} />;
      case '/matching':
        return <ComingSoon title={t.clinicalMatching} t={t} />;
      case '/icd10':
        return <ComingSoon title={t.icd10} t={t} />;
      case '/reports':
        return <ComingSoon title={t.reports} t={t} />;
      default:
        return <Dashboard 
          patients={patients}
          onPatientClick={navigateToPatient} 
          onNavigate={onNavigate} 
          t={t}
          language={language}
        />;
    }
  };

  const getPageTitle = (path: string) => {
    if (path === '/dashboard') return t.dashboard;
    if (path === '/patients') return t.patientHistory;
    if (path === '/register') return t.registerPatient;
    if (path.startsWith('/patient/')) return t.patientProfile;
    if (path === '/smart-diagnosis') return t.smartDiagnosis;
    if (path === '/drug-interaction') return t.drugInteractionMatching || 'Drug Interaction & Medication Matching';
    if (path === '/medical-coding') return t.medicalCoding || 'Medical Coding';
    if (path === '/explanation') return t.explanationModule || 'Clinical Explanation Assistant';
    if (path === '/doctor-profile') return language === 'ar' ? 'ملف الطبيب الشخصي' : 'Doctor Profile';
    if (path === '/disease-prediction') return t.diseasePrediction || 'Disease Prediction';
    if (path === '/messages') return t.messages || 'Internal Messaging';
    if (path === '/drugs') return t.drugInteraction;
    if (path === '/matching') return t.clinicalMatching;
    if (path === '/icd10') return t.icd10;
    if (path === '/reports') return t.reports;
    return 'ICDSS';
  };

  const sidebarWidthClass = windowWidth >= 1366 ? 'w-60' : windowWidth >= 1024 ? 'w-[220px]' : 'w-64';
  const mainMarginClass = sidebarOpen && windowWidth >= 1024 
    ? (language === 'ar' ? (windowWidth >= 1366 ? 'mr-60' : 'mr-[220px]') : (windowWidth >= 1366 ? 'ml-60' : 'ml-[220px]'))
    : 'ml-0 mr-0';

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className={`flex min-h-screen ${darkMode ? 'dark' : ''} font-sans bg-[#f1f5f9] relative overflow-x-hidden`}>
      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {sidebarOpen && window.innerWidth < 1024 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <div 
        className={`fixed inset-y-0 z-[60] transition-all duration-300 ease-in-out transform 
        ${sidebarOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-[110%]' : '-translate-x-[110%]')}
        ${sidebarWidthClass} overflow-hidden bg-[#0a4a4a]`}
      >
        <div className="w-full h-full">
          <Sidebar activePath={currentPath} onNavigate={onNavigate} t={t} />
        </div>
      </div>

      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out max-w-full overflow-x-hidden
        ${mainMarginClass}`}
      >
        <Header 
          darkMode={darkMode} 
          toggleDarkMode={() => setDarkMode(!darkMode)} 
          language={language}
          setLanguage={setLanguage}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          t={t}
          title={getPageTitle(currentPath)}
          onNavigate={onNavigate}
        />
        <main className="flex-1 overflow-y-auto w-full">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
