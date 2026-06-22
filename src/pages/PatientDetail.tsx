import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft,
  ArrowLeft,
  FileDown,
  Thermometer, 
  Activity, 
  Heart, 
  Wind, 
  Zap, 
  Smile,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Shield,
  ShieldCheck,
  FileText,
  FlaskConical,
  Beaker,
  Image as ImageIcon,
  History as HistoryIcon,
  Stethoscope,
  Brain,
  Calendar,
  Download,
  MoreHorizontal,
  MoreVertical,
  Eye,
  Plus,
  User as UserIcon,
  ShieldAlert,
  Microscope,
  Database,
  Pill,
  Mail,
  Printer,
  Copy,
  X,
  Trash2,
  Pencil,
  CheckCircle,
  XCircle,
  Info,
  Edit,
  Filter,
  Paperclip,
  ChevronDown,
  Maximize2,
  Save,
  Check,
  Search,
  Send,
  MessageSquare,
  Clipboard,
  ListChecks,
  Lock,
  Unlock
} from 'lucide-react';
import { Patient, Message } from '../types';
import { doctors } from '../data/doctors';

const CURRENT_DOCTOR_ID = 'dr-001';

interface PatientDetailProps {
  patient: Patient;
  onBack: () => void;
  t: any;
  language: 'en' | 'ar';
}

export function PatientDetail({ patient, onBack, t, language }: PatientDetailProps) {
  const [activeTab, setActiveTab] = useState('notes');
  const [promptRecoveryDateKey, setPromptRecoveryDateKey] = useState<string | null>(null);
  const [tempRecoveryDates, setTempRecoveryDates] = useState<Record<string, string>>({});
  const [newCondStatus, setNewCondStatus] = useState<string>('Active');
  const [newCondRecoveryPercent, setNewCondRecoveryPercent] = useState<number>(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showVisitDetail, setShowVisitDetail] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<any>(null);
  const [reschedulingAppointment, setReschedulingAppointment] = useState<any>(null);
  const [shareInput, setShareInput] = useState({
    toId: '',
    subject: '',
    body: '',
    sections: {
      vitals: true,
      diagnosis: true,
      medications: true,
      labs: true,
      imaging: true,
      notes: true
    }
  });
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [isEmailSending, setIsEmailSending] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    show: boolean;
    category: string;
    id: string;
    label: string;
    nameField?: string;
  } | null>(null);
  const [emailDetails, setEmailDetails] = useState({
    recipient: 'Cardiology Department',
    subject: `Medical Report: ${patient.name} — MRN ${patient.mrn} — ${new Date().toLocaleDateString()}`,
    message: ''
  });
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'info' | 'error' } | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isRTL = language === 'ar';

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'long', year: 'numeric' };
    return d.toLocaleDateString('en-GB', options);
  };

  const SearchField = ({ 
    label, 
    name, 
    placeholder, 
    options, 
    defaultValue = '', 
    required = false, 
    icon: Icon,
    onSelect
  }: {
    label: string;
    name: string;
    placeholder: string;
    options: string[];
    defaultValue?: string;
    required?: boolean;
    icon?: any;
    onSelect?: (val: string) => void;
  }) => {
    const [query, setQuery] = useState(defaultValue);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const filteredOptions = options.filter(opt => 
      opt.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 10);

    const handleSelect = (val: string) => {
      setQuery(val);
      setIsOpen(false);
      if (onSelect) onSelect(val);
    };

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
      <div className="relative" ref={dropdownRef}>
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{label}</label>
        <div className="relative">
          {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />}
          <input
            type="text"
            name={name}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                handleSelect(query.trim());
              }
            }}
            onFocus={() => setIsOpen(true)}
            className={`w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 p-3 ${Icon ? 'pl-10' : ''} rounded-xl text-sm font-bold focus:border-medical-primary outline-none transition-colors dark:text-white`}
            required={required}
            placeholder={placeholder}
            autoComplete="off"
          />
          <ChevronDown 
            className={`absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-transform cursor-pointer ${isOpen ? 'rotate-180' : ''}`} 
            size={16} 
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }}
          />
        </div>
        {isOpen && (
          <div className="absolute z-[130] w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-[200px] overflow-y-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, idx) => (
                <div
                  key={`${opt}-${idx}`}
                  className="p-3 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer text-slate-700 dark:text-slate-200 font-semibold border-b border-slate-50 last:border-0"
                  onClick={() => handleSelect(opt)}
                >
                  {opt}
                </div>
              ))
            ) : query.length > 0 && (
              <button
                type="button"
                className="w-full p-4 text-sm font-bold text-medical-primary hover:bg-slate-50 text-left flex items-center gap-2"
                onClick={() => handleSelect(query)}
              >
                <Plus size={16} />
                Add "{query}" as custom entry
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const [guardLogs, setGuardLogs] = useState([
    { id: '1', date: '2026-05-14', time: '09:15', type: 'Drug Check', description: 'Drug Check: Warfarin+Aspirin', status: 'Safe', clinician: 'Dr. Sarah Ahmed' },
    { id: '2', date: '2026-05-13', time: '14:30', type: 'Allergy Alert', description: 'Allergy Alert: Penicillin', status: 'Flagged', clinician: 'Dr. Sarah Ahmed' },
    { id: '3', date: '2026-05-12', time: '11:00', type: 'Risk Assessment', description: 'Risk Assessment', status: 'Safe', clinician: 'Dr. Sarah Ahmed' },
  ]);

  const [showLogFilters, setShowLogFilters] = useState(false);
  const [logFilters, setLogFilters] = useState({ dateRange: '', type: 'All', status: 'All' });

  const [selectedPatient, setSelectedPatient] = useState(patient);

  const savePatientData = (updatedPatient: any) => {
    if (!updatedPatient) {
      console.error('Invalid patient data');
      return false;
    }
    if (!updatedPatient.mrn) {
      updatedPatient.mrn = updatedPatient.id || 'N/A';
    }
    
    // Normalize keys
    const finalPatient = { ...updatedPatient };
    if (finalPatient.labResults && !finalPatient.labs) {
      finalPatient.labs = finalPatient.labResults;
    }
    if (finalPatient.labs && !finalPatient.labResults) {
      finalPatient.labResults = finalPatient.labs;
    }
    if (finalPatient.medicalHistory && !finalPatient.diagnosis) {
      finalPatient.diagnosis = finalPatient.medicalHistory;
    }
    if (finalPatient.diagnosis && !finalPatient.medicalHistory) {
      finalPatient.medicalHistory = finalPatient.diagnosis;
    }
    if (finalPatient.notes && !finalPatient.soapNotes) {
      finalPatient.soapNotes = finalPatient.notes;
    }
    if (finalPatient.soapNotes && !finalPatient.notes) {
      finalPatient.notes = finalPatient.soapNotes;
    }

    try {
      // Load all patients from standard keys
      let allPatients: any[] = [];
      const stored = localStorage.getItem('hospital_patients') || localStorage.getItem('patients') || localStorage.getItem('icdss_patients');
      if (stored) {
        allPatients = JSON.parse(stored);
      }
      
      if (!Array.isArray(allPatients) || allPatients.length === 0) {
        allPatients = [];
      }
      
      // Find and update the patient
      const index = allPatients.findIndex((p: any) => 
        p.mrn === finalPatient.mrn || 
        p.id === finalPatient.id ||
        p.mrn === `#${finalPatient.mrn}` ||
        String(p.mrn).replace('#', '') === String(finalPatient.mrn).replace('#', '')
      );
      
      if (index === -1) {
        allPatients.push(finalPatient);
      } else {
        allPatients[index] = { ...allPatients[index], ...finalPatient };
      }
      
      // Save to ALL keys
      const jsonData = JSON.stringify(allPatients);
      localStorage.setItem('icdss_patients', jsonData);
      localStorage.setItem('patients', jsonData);
      localStorage.setItem('hospital_patients', jsonData);
      
      // Update local states
      setSelectedPatient(finalPatient);
      setPatientData(prev => ({
        ...prev,
        ...finalPatient,
        vitals: finalPatient.vitals !== undefined ? finalPatient.vitals : prev.vitals,
        diagnosis: finalPatient.diagnosis !== undefined ? finalPatient.diagnosis : (finalPatient.medicalHistory !== undefined ? finalPatient.medicalHistory : prev.diagnosis),
        medications: finalPatient.medications !== undefined ? finalPatient.medications : prev.medications,
        allergies: finalPatient.allergies !== undefined ? finalPatient.allergies : prev.allergies,
        appointments: finalPatient.appointments !== undefined ? finalPatient.appointments : prev.appointments,
        pastVisits: finalPatient.pastVisits !== undefined ? finalPatient.pastVisits : prev.pastVisits,
        notes: finalPatient.notes !== undefined ? finalPatient.notes : (finalPatient.soapNotes !== undefined ? finalPatient.soapNotes : prev.notes),
        labs: finalPatient.labs !== undefined ? finalPatient.labs : (finalPatient.labResults !== undefined ? finalPatient.labResults : prev.labs),
        imaging: finalPatient.imaging !== undefined ? finalPatient.imaging : prev.imaging,
        timeline: finalPatient.timeline !== undefined ? finalPatient.timeline : prev.timeline,
        diseasePredictions: finalPatient.diseasePredictions !== undefined ? finalPatient.diseasePredictions : prev.diseasePredictions
      }));
      
      console.log('Patient data saved successfully:', finalPatient.mrn);
      window.dispatchEvent(new Event('patients-updated'));
      return true;
    } catch (error) {
      console.error('Save error:', error);
      return false;
    }
  };

  const updatePatientAndSave = (updatedPatient: any) => {
    return savePatientData(updatedPatient);
  };

  const updateDiagnosisItem = (diagIdOrCode: string, fields: Partial<any>) => {
    const updatedList = patientData.diagnosis.map((diag, index) => {
      const key = diag.id || diag.code || diag.icd10 || String(index);
      if (key === diagIdOrCode) {
        return { ...diag, ...fields };
      }
      return diag;
    });
    
    const updateObj = { diagnosis: updatedList, medicalHistory: updatedList };
    updatePatientAndSave({ ...selectedPatient, ...updateObj });
  };

  const cycleStatus = (diag: any, key: string) => {
    const current = diag.status || 'Active';
    let next = 'Active';
    let autoPercent = diag.recoveryPercent || 0;
    
    if (current === 'Active') {
      next = 'Managed';
      autoPercent = Math.max(autoPercent, 50);
    } else if (current === 'Managed') {
      next = 'Recovered';
      autoPercent = 100;
      setPromptRecoveryDateKey(key);
    } else {
      next = 'Active';
      autoPercent = 0;
      setPromptRecoveryDateKey(null);
    }

    updateDiagnosisItem(key, { 
      status: next, 
      recoveryPercent: autoPercent,
      recoveryDate: next === 'Recovered' ? (diag.recoveryDate || new Date().toISOString().split('T')[0]) : undefined
    });
  };

  const [updateTrigger, setUpdateTrigger] = useState(0);

  useEffect(() => {
    const handleUpdated = () => {
      setUpdateTrigger(prev => prev + 1);
    };
    window.addEventListener('patients-updated', handleUpdated);
    return () => window.removeEventListener('patients-updated', handleUpdated);
  }, []);

  useEffect(() => {
    const mrn = patient?.mrn || patient?.id;
    if (mrn) {
      let allPatients: any[] = [];
      try {
        const stored = localStorage.getItem('hospital_patients') || localStorage.getItem('patients') || localStorage.getItem('icdss_patients');
        if (stored) {
          allPatients = JSON.parse(stored);
        }
      } catch (e) {
        console.error(e);
      }
      
      const found = Array.isArray(allPatients) ? allPatients.find((p: any) => 
        p.mrn === mrn || 
        p.id === mrn ||
        p.mrn === `#${mrn}` || 
        String(p.mrn).replace('#', '') === String(mrn).replace('#', '')
      ) : null;
      
      if (found) {
        setSelectedPatient(found);
        setPatientData({
          vitals: found.vitals ? [...found.vitals] : [],
          diagnosis: found.diagnosis ? [...found.diagnosis] : (found.medicalHistory ? [...found.medicalHistory] : []),
          medications: found.medications ? [...found.medications] : [],
          allergies: found.allergies ? [...found.allergies] : [],
          appointments: found.appointments ? [...found.appointments] : [],
          pastVisits: found.pastVisits ? [...found.pastVisits] : [],
          notes: found.notes || found.soapNotes || [],
          labs: found.labs || found.labResults || [],
          imaging: found.imaging || [],
          timeline: found.timeline || [],
          diseasePredictions: found.diseasePredictions || []
        });
      } else {
        setSelectedPatient(patient);
        setPatientData({
          vitals: patient.vitals ? [...patient.vitals] : [],
          diagnosis: patient.diagnosis ? [...patient.diagnosis] : [],
          medications: patient.medications ? [...patient.medications] : [],
          allergies: patient.allergies ? [...patient.allergies] : [],
          appointments: patient.appointments ? [...patient.appointments] : [],
          pastVisits: patient.pastVisits ? [...patient.pastVisits] : [],
          notes: (patient as any).notes || (patient as any).soapNotes || [
             { 
               id: '1', 
               date: '2026-05-14', 
               clinician: 'Dr. Sarah Ahmed',
               subjective: language === 'ar' ? 'يشير المريض إلى تحسن في مستويات الطاقة. خفت كثرة التبول البسيطة التي لوحظت في وقت سابق من الأسبوع. الالتزام بالنظام الغذائي مستقر.' : 'Patient reports feeling improved energy levels. Mild polyuria noted earlier in the week has subsided. Adherence to diet is stable.',
               objective: 'HbA1c: 6.8% (last recorded). BP controlled at 128/82. Weight stable at 74kg. Chest clear, no edema.',
               assessment: 'DM Type 2 well controlled on Metformin. Hypertension stable.',
               plan: 'Continue current medications. Schedule routine cardio screening for next visit.'
             }
          ],
          labs: (patient as any).labs || (patient as any).labResults || [
            { id: '1', name: 'HbA1c', result: '7.2', unit: '%', range: '<5.7', date: '2026-05-10', status: 'critical', notes: 'Above target' },
            { id: '2', name: 'Creatinine', result: '0.9', unit: 'mg/dL', range: '0.6-1.2', date: '2026-05-10', status: 'normal', notes: 'Within normal limits' }
          ],
          imaging: (patient as any).imaging || [
            { id: '1', name: 'X-Ray', bodyPart: 'Chest', findings: 'No active lung disease. Heart size normal.', impression: 'Clear Lungs', date: '2026-05-10', radiologist: 'Dr. Miller' }
          ],
          timeline: (patient as any).timeline || [
             { id: '1', date: isRTL ? '١٠ مايو ٢٠٢٦' : 'May 10, 2026', title: t.currentAdmission, type: isRTL ? 'طوارئ' : 'EMERGENCY', color: 'bg-medical-primary', description: 'Patient admitted for routine screening and management.' },
             { id: '2', date: isRTL ? '١٥ يناير ٢٠٢٦' : 'Jan 15, 2026', title: t.followUp, type: isRTL ? 'روتين' : 'ROUTINE', color: 'bg-slate-400', description: 'Follow-up visit for DM control.' },
             { id: '3', date: isRTL ? '٠٢ نوفمبر ٢٠٢٥' : 'Nov 02, 2025', title: t.acuteGastric, type: isRTL ? 'عيادة' : 'CLINIC', color: 'bg-amber-500', description: 'Treated for acute gastric irritation.' },
          ],
          diseasePredictions: (patient as any).diseasePredictions || []
        });
      }
    }
  }, [patient?.id, patient?.mrn, updateTrigger]);

  // Interactive Data State
  const [patientData, setPatientData] = useState({
    vitals: [...patient.vitals],
    diagnosis: [...patient.diagnosis],
    medications: [...patient.medications],
    allergies: [...patient.allergies],
    appointments: patient.appointments ? [...patient.appointments] : [],
    pastVisits: patient.pastVisits ? [...patient.pastVisits] : [],
    notes: [
       { 
         id: '1', 
         date: '2026-05-14', 
         clinician: 'Dr. Sarah Ahmed',
         subjective: language === 'ar' ? 'يشير المريض إلى تحسن في مستويات الطاقة. خفت كثرة التبول البسيطة التي لوحظت في وقت سابق من الأسبوع. الالتزام بالنظام الغذائي مستقر.' : 'Patient reports feeling improved energy levels. Mild polyuria noted earlier in the week has subsided. Adherence to diet is stable.',
         objective: 'HbA1c: 6.8% (last recorded). BP controlled at 128/82. Weight stable at 74kg. Chest clear, no edema.',
         assessment: 'DM Type 2 well controlled on Metformin. Hypertension stable.',
         plan: 'Continue current medications. Schedule routine cardio screening for next visit.'
       }
    ],
    labs: (patient as any).labs ? [...(patient as any).labs] : [
      { id: '1', name: 'HbA1c', result: '7.2', unit: '%', range: '<5.7', date: '2026-05-10', status: 'critical', notes: 'Above target' },
      { id: '2', name: 'Creatinine', result: '0.9', unit: 'mg/dL', range: '0.6-1.2', date: '2026-05-10', status: 'normal', notes: 'Within normal limits' }
    ],
    imaging: [
      { id: '1', name: 'X-Ray', bodyPart: 'Chest', findings: 'No active lung disease. Heart size normal.', impression: 'Clear Lungs', date: '2026-05-10', radiologist: 'Dr. Miller' }
    ],
    timeline: [
       { id: '1', date: isRTL ? '١٠ مايو ٢٠٢٦' : 'May 10, 2026', title: t.currentAdmission, type: isRTL ? 'طوارئ' : 'EMERGENCY', color: 'bg-medical-primary', description: 'Patient admitted for routine screening and management.' },
       { id: '2', date: isRTL ? '١٥ يناير ٢٠٢٦' : 'Jan 15, 2026', title: t.followUp, type: isRTL ? 'روتين' : 'ROUTINE', color: 'bg-slate-400', description: 'Follow-up visit for DM control.' },
       { id: '3', date: isRTL ? '٠٢ نوفمبر ٢٠٢٥' : 'Nov 02, 2025', title: t.acuteGastric, type: isRTL ? 'عيادة' : 'CLINIC', color: 'bg-amber-500', description: 'Treated for acute gastric irritation.' },
    ],
    diseasePredictions: (patient as any).diseasePredictions || []
  });

  const [isAddingLog, setIsAddingLog] = useState(false);
  const [modalType, setModalType] = useState<any>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [tempVital, setTempVital] = useState<{label: string, value: string, sys?: string, dia?: string} | null>(null);
  const [activeLabDropdownId, setActiveLabDropdownId] = useState<string | null>(null);
  const [selectedViewLab, setSelectedViewLab] = useState<any | null>(null);
  const [showAllLabArchive, setShowAllLabArchive] = useState<boolean>(false);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const calculateVitalStatus = (label: string, value: string): 'normal' | 'caution' | 'critical' => {
    const val = parseFloat(value);
    
    switch (label) {
      case 'Temperature':
        if (isNaN(val)) return 'normal';
        if (val < 35.0 || val > 39.0) return 'critical';
        if (val < 36.1 || val > 37.2) return 'caution';
        return 'normal';
      case 'Heart Rate':
        if (isNaN(val)) return 'normal';
        if (val < 50 || val > 120) return 'critical';
        if (val < 60 || val > 100) return 'caution';
        return 'normal';
      case 'BP':
      case 'Blood Pressure': {
        const parts = value.split('/');
        const sys = parseFloat(parts[0]);
        const dia = parseFloat(parts[1]);
        if (isNaN(sys) || isNaN(dia)) return 'normal';
        if (sys > 180 || sys < 90 || dia > 110 || dia < 60) return 'critical';
        if (sys > 140 || sys < 100 || dia > 90 || dia < 70) return 'caution';
        return 'normal';
      }
      case 'O2 Sat':
      case 'O2 Saturation':
        if (isNaN(val)) return 'normal';
        if (val < 90) return 'critical';
        if (val < 94) return 'caution';
        return 'normal';
      case 'Respiration':
      case 'Respiratory Rate':
        if (isNaN(val)) return 'normal';
        if (val < 8 || val > 24) return 'critical';
        if (val < 12 || val > 20) return 'caution';
        return 'normal';
      case 'Pain Score':
        if (isNaN(val)) return 'normal';
        if (val >= 8) return 'critical';
        if (val >= 4) return 'caution';
        return 'normal';
      default:
        return 'normal';
    }
  };

  const calculateLabStatus = (testName: string, value: string, range: string): 'normal' | 'caution' | 'critical' => {
    const val = parseFloat(value);
    if (isNaN(val)) return 'normal';
    
    // Simple range parsing (e.g. "70-110")
    const match = range.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/);
    if (match) {
      const min = parseFloat(match[1]);
      const max = parseFloat(match[2]);
      if (val < min || val > max) {
        // Critical if 20% beyond range
        const buffer = (max - min) * 0.2;
        if (val < min - buffer || val > max + buffer) return 'critical';
        return 'caution';
      }
    }
    return 'normal';
  };

  const icd10Map: Record<string, string> = {
    'Diabetes Type 2': 'E11',
    'Hypertension': 'I10',
    'Asthma': 'J45',
    'Chronic Kidney Disease': 'N18',
    'Gout': 'M10',
    'Iron Deficiency Anemia': 'D50',
    'Heart Failure': 'I50',
    'Rheumatoid Arthritis': 'M06',
    'Hepatitis C': 'B18',
    'Cirrhosis': 'K74',
    'Migraine': 'G43',
    'IBS': 'K58',
    'Hypothyroidism': 'E03',
    'Hyperlipidemia': 'E78',
    'GERD': 'K21',
    'COPD': 'J44',
    'Ischemic Heart Disease': 'I25',
    'Atrial Fibrillation': 'I48',
    'Anemia': 'D64',
    'Diabetes Mellitus Type 2': 'E11',
    'Pneumonia': 'J18',
    'Acute Kidney Injury (AKI)': 'N17',
    'Depression': 'F32',
    'Anxiety Disorder': 'F41',
    'Osteoporosis': 'M81',
    'Vitamin D Deficiency': 'E55',
    'Obesity': 'E66',
    'Deep Vein Thrombosis (DVT)': 'I82',
    'Pulmonary Embolism': 'I26',
    'Epilepsy': 'G40',
    'Parkinson Disease': 'G20',
    'Alzheimer Disease': 'G30',
    'Psoriasis': 'L40',
    'Systemic Lupus Erythematosus (SLE)': 'M32',
    'Urinary Tract Infection (UTI)': 'N39',
    'Acute Coronary Syndrome (ACS)': 'I24',
    'Sleep Apnea': 'G47',
    'Pancreatitis': 'K85',
    'Fatty Liver Disease': 'K76.0',
    'Sepsis': 'A41'
  };

  const autocompleteOptions = {
    labs: [
      { name: 'HbA1c', unit: '%', range: '<5.7' },
      { name: 'CBC', unit: 'g/dL', range: '13.5-17.5' },
      { name: 'Creatinine', unit: 'mg/dL', range: '0.6-1.2' },
      { name: 'Lipid Panel', unit: 'mg/dL', range: '<200' },
      { name: 'FBS', unit: 'mg/dL', range: '70-99' },
      { name: 'TSH', unit: 'mIU/L', range: '0.4-4.2' },
      { name: 'ALT', unit: 'U/L', range: '7-55' },
      { name: 'AST', unit: 'U/L', range: '8-48' },
      { name: 'Sodium', unit: 'mEq/L', range: '135-145' },
      { name: 'Potassium', unit: 'mEq/L', range: '3.6-5.2' },
      { name: 'BUN', unit: 'mg/dL', range: '7-20' },
      { name: 'eGFR', unit: 'mL/min', range: '>90' },
      { name: 'Albumin', unit: 'g/dL', range: '3.4-5.4' },
      { name: 'Bilirubin', unit: 'mg/dL', range: '0.1-1.2' },
      { name: 'Uric Acid', unit: 'mg/dL', range: '2.4-6.0' },
      { name: 'CRP', unit: 'mg/L', range: '<10' },
      { name: 'ESR', unit: 'mm/hr', range: '0-22' },
      { name: 'PT/INR', unit: 'ratio', range: '0.8-1.2' },
      { name: 'aPTT', unit: 'sec', range: '25-35' },
      { name: 'Troponin', unit: 'ng/mL', range: '<0.04' },
      { name: 'BNP', unit: 'pg/mL', range: '<100' }
    ],
    drugs: [
      'Metformin', 'Lisinopril', 'Atorvastatin', 'Amlodipine', 'Omeprazole', 
      'Metoprolol', 'Furosemide', 'Levothyroxine', 'Warfarin', 'Aspirin',
      'Clopidogrel', 'Spironolactone', 'Allopurinol', 'Colchicine', 'Ferrous Sulfate',
      'Methotrexate', 'Prednisone', 'Salmeterol/Fluticasone', 'Tiotropium', 'Sumatriptan',
      'Mebeverine', 'Sofosbuvir', 'Velpatasvir', 'Amoxicillin', 'Azithromycin'
    ],
    imaging: ['X-Ray', 'CT Scan', 'MRI', 'Ultrasound', 'Echocardiogram', 'Mammogram', 'DEXA Scan'],
    frequencies: ['Once Daily (QD)', 'Twice Daily (BID)', 'Three Times Daily (TID)', 'Four Times Daily (QID)', 'As Needed (PRN)', 'Once Weekly'],
    routes: ['Oral (PO)', 'Intravenous (IV)', 'Intramuscular (IM)', 'Subcutaneous (SC)', 'Inhalation', 'Topical'],
    bodyParts: ['Chest', 'Abdomen', 'Pelvis', 'Brain', 'Spine', 'Knee', 'Shoulder', 'Hip', 'Ankle', 'Wrist', 'Neck', 'Thyroid'],
    allergies: ['Penicillin', 'Latex', 'Aspirin', 'Sulfa', 'Codeine', 'Peanuts', 'Shellfish', 'Eggs'],
    conditions: Object.keys(icd10Map),
    events: ['Diagnosis', 'Procedure', 'Hospitalization', 'Surgery', 'Medication Change', 'Allergic Reaction', 'Other']
  };

  const confirmDelete = (category: string, id: string, label: string, nameField: string = 'name') => {
    console.log('DELETE BUTTON CLICKED - category:', category, 'id:', id, 'label:', label);
    console.log('DELETE ACTION TRIGGERED');
    setDeleteConfirmation({
      show: true,
      category,
      id,
      label,
      nameField
    });
  };

  const saveLabResults = (updatedLabs: any[]) => {
    updatePatientAndSave({ ...selectedPatient, labs: updatedLabs, labResults: updatedLabs });
  };

  const saveItem = (category: string, item: any) => {
    if (category === 'guardLogs') {
      const list = [...guardLogs];
      const index = list.findIndex(i => i.id === item.id);
      if (index > -1) {
        list[index] = { ...list[index], ...item };
        setToast({ message: `Entry updated`, type: 'success' });
      } else {
        list.unshift({ 
          ...item, 
          id: Math.random().toString(36).substr(2, 9), 
          clinician: 'Dr. Sarah Ahmed', 
          date: item.date || new Date().toISOString().split('T')[0], 
          time: item.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        });
        setToast({ message: `Entry added`, type: 'success' });
      }
      setGuardLogs(list);
    } else {
      let itemCopy = { ...item };
      if (category === 'diagnosis') {
        itemCopy.recoveryPercent = itemCopy.recoveryPercent ? parseInt(itemCopy.recoveryPercent, 10) : 0;
        if (itemCopy.status !== 'Recovered') {
          delete itemCopy.recoveryDate;
        }
      }
      const list = [...(patientData[category as keyof typeof patientData] as any[])];
      const nameField = category === 'timeline' ? 'title' : category === 'notes' ? 'clinician' : 'name';
      
      const index = list.findIndex(i => (itemCopy.id && i.id === itemCopy.id) || (itemCopy[nameField] && i[nameField] === itemCopy[nameField] && category !== 'notes' && category !== 'timeline'));
      
      let message = '';
      if (index > -1) {
        list[index] = { ...list[index], ...itemCopy };
        if (category === 'labs') {
          list[index].status = calculateLabStatus(itemCopy.name, itemCopy.result, itemCopy.range || '');
        }
        if (category === 'diagnosis') {
          list[index].isLocked = true; // Re-lock on save
        }
        message = `${itemCopy[nameField] || 'Item'} updated`;
      } else {
        const newItem = { 
          ...itemCopy, 
          id: Math.random().toString(36).substr(2, 9), 
          date: itemCopy.date || new Date().toISOString().split('T')[0],
          clinician: 'Dr. Sarah Ahmed',
          ...(category === 'diagnosis' ? { isLocked: false } : {}) // Starts out unlocked for inline-editing!
        };
        if (category === 'labs') {
          newItem.status = calculateLabStatus(itemCopy.name, itemCopy.result, itemCopy.range || '');
        }
        list.unshift(newItem);
        message = `${itemCopy[nameField] || 'Item'} saved successfully`;
      }
      
      if (category === 'labs') {
        saveLabResults(list);
      } else {
        const updateObj = { [category]: list } as any;
        if (category === 'diagnosis') {
          updateObj.medicalHistory = list;
        }
        updatePatientAndSave({ ...selectedPatient, ...updateObj });
      }
      setToast({ message, type: 'success' });
    }
    setModalType(null);
    setEditingItem(null);
  };

  const handleScheduleAppointment = (formData: any) => {
    const newAppointment = {
      id: reschedulingAppointment ? reschedulingAppointment.id : 'apt-' + Date.now(),
      date: formData.date,
      time: formData.time,
      type: formData.type,
      department: formData.department,
      doctor: formData.doctorName,
      doctorId: formData.doctorId,
      status: 'confirmed',
      notes: formData.notes,
      createdAt: reschedulingAppointment ? reschedulingAppointment.createdAt : new Date().toISOString()
    };

    const updatedAppointments = reschedulingAppointment 
      ? patientData.appointments.map(a => a.id === reschedulingAppointment.id ? newAppointment : a)
      : [newAppointment, ...patientData.appointments];
    
    updatePatientAndSave({ ...selectedPatient, appointments: updatedAppointments });

    setToast({ 
      message: reschedulingAppointment ? `Appointment rescheduled` : `Appointment scheduled for ${formData.date}`, 
      type: 'success' 
    });
    setShowAppointmentModal(false);
    setReschedulingAppointment(null);
  };

  const handleCancelAppointment = (aptId: string) => {
    console.log('DELETE ACTION TRIGGERED');
    const apt_to_remove = patientData.appointments.find(a => a.id === aptId);
    if (!apt_to_remove) return;

    const updatedAppointments = patientData.appointments.filter(a => a.id !== aptId);
    const cancelledVisit = {
      id: 'pv-' + Date.now(),
      date: apt_to_remove.date,
      time: apt_to_remove.time,
      type: apt_to_remove.type,
      department: apt_to_remove.department,
      doctor: apt_to_remove.doctor,
      status: 'cancelled' as const,
      summary: 'Appointment was cancelled by clinician.'
    };
    
    const updatedPastVisits = [cancelledVisit, ...patientData.pastVisits];
    
    updatePatientAndSave({ ...selectedPatient, appointments: updatedAppointments, pastVisits: updatedPastVisits });

    setToast({ message: 'Appointment cancelled', type: 'error' });
  };

  const executeDelete = () => {
    console.log('DELETE ACTION TRIGGERED');
    if (!deleteConfirmation) return;
    const { category, id, label, nameField = 'name' } = deleteConfirmation;
    
    if (category === 'guardLogs') {
      setGuardLogs(prev => prev.filter(i => i.id !== id));
      setToast({ message: `Entry deleted`, type: 'error' });
      setDeleteConfirmation(null);
      return;
    }

    const patientMRN = selectedPatient?.mrn || patientData?.mrn || patient?.mrn || selectedPatient?.id || patient?.id;
    if (!patientMRN) {
      console.error('No patient MRN found');
      setDeleteConfirmation(null);
      return;
    }

    // Load from local storage
    const pts = JSON.parse(localStorage.getItem('icdss_patients') || localStorage.getItem('patients') || localStorage.getItem('hospital_patients') || '[]');
    const idx = pts.findIndex((p: any) => 
      p.mrn === patientMRN || 
      p.id === patientMRN ||
      p.mrn === `#${patientMRN}` ||
      String(p.mrn).replace('#', '') === String(patientMRN).replace('#', '')
    );

    if (idx !== -1) {
      // Filter function to remove the correct item
      const filterItemFn = (item: any) => {
        if (typeof item === 'string') {
          const strI = String(item).trim().toLowerCase();
          const strId = id ? String(id).trim().toLowerCase() : '';
          const strLabel = label ? String(label).trim().toLowerCase() : '';
          return strI !== strId && strI !== strLabel;
        }

        // Check ID matches
        if (id && item.id && String(item.id).trim().toLowerCase() === String(id).trim().toLowerCase()) {
          return false;
        }

        // Field value matches id (e.g., name match or field value match)
        if (id) {
          const strId = String(id).trim().toLowerCase();
          if (item.name && String(item.name).trim().toLowerCase() === strId) return false;
          if (item.title && String(item.title).trim().toLowerCase() === strId) return false;
          if (item.type && String(item.type).trim().toLowerCase() === strId) return false;
          if (nameField && item[nameField] && String(item[nameField]).trim().toLowerCase() === strId) return false;
        }

        // Field value matches label 
        if (label) {
          const strLabel = String(label).trim().toLowerCase();
          if (item.name && String(item.name).trim().toLowerCase() === strLabel) return false;
          if (item.title && String(item.title).trim().toLowerCase() === strLabel) return false;
          if (item.type && String(item.type).trim().toLowerCase() === strLabel) return false;
        }

        // Clinician note specific fallback
        if ((category === 'notes' || category === 'soapNotes') && item.clinician && label) {
          if (label.includes(item.clinician)) return false;
        }

        return true;
      };

      // Synchronize category array names
      const categoriesToUpdate = [category];
      if (category === 'labs') {
        categoriesToUpdate.push('labResults');
      } else if (category === 'labResults') {
        categoriesToUpdate.push('labs');
      } else if (category === 'notes') {
        categoriesToUpdate.push('soapNotes');
      } else if (category === 'soapNotes') {
        categoriesToUpdate.push('notes');
      } else if (category === 'medicalHistory') {
        categoriesToUpdate.push('diagnosis');
      } else if (category === 'diagnosis') {
        categoriesToUpdate.push('medicalHistory');
      }

      categoriesToUpdate.forEach((catName) => {
        const arrKey = catName as string;
        if (pts[idx][arrKey]) {
          pts[idx][arrKey] = pts[idx][arrKey].filter(filterItemFn);
        }
      });

      // Save to localStorage
      const ptsJson = JSON.stringify(pts);
      localStorage.setItem('icdss_patients', ptsJson);
      localStorage.setItem('patients', ptsJson);
      localStorage.setItem('hospital_patients', ptsJson);

      // Update state
      const updatedPatientFromStorage = pts[idx];
      setSelectedPatient(updatedPatientFromStorage);

      setPatientData(prev => ({
        ...prev,
        ...updatedPatientFromStorage,
        vitals: updatedPatientFromStorage.vitals !== undefined ? updatedPatientFromStorage.vitals : prev.vitals,
        diagnosis: updatedPatientFromStorage.diagnosis !== undefined ? updatedPatientFromStorage.diagnosis : (updatedPatientFromStorage.medicalHistory !== undefined ? updatedPatientFromStorage.medicalHistory : prev.diagnosis),
        medications: updatedPatientFromStorage.medications !== undefined ? updatedPatientFromStorage.medications : prev.medications,
        allergies: updatedPatientFromStorage.allergies !== undefined ? updatedPatientFromStorage.allergies : prev.allergies,
        appointments: updatedPatientFromStorage.appointments !== undefined ? updatedPatientFromStorage.appointments : prev.appointments,
        pastVisits: updatedPatientFromStorage.pastVisits !== undefined ? updatedPatientFromStorage.pastVisits : prev.pastVisits,
        notes: updatedPatientFromStorage.notes !== undefined ? updatedPatientFromStorage.notes : (updatedPatientFromStorage.soapNotes !== undefined ? updatedPatientFromStorage.soapNotes : prev.notes),
        labs: updatedPatientFromStorage.labs !== undefined ? updatedPatientFromStorage.labs : (updatedPatientFromStorage.labResults !== undefined ? updatedPatientFromStorage.labResults : prev.labs),
        imaging: updatedPatientFromStorage.imaging !== undefined ? updatedPatientFromStorage.imaging : prev.imaging,
        timeline: updatedPatientFromStorage.timeline !== undefined ? updatedPatientFromStorage.timeline : prev.timeline,
        diseasePredictions: updatedPatientFromStorage.diseasePredictions !== undefined ? updatedPatientFromStorage.diseasePredictions : prev.diseasePredictions
      }));

      window.dispatchEvent(new Event('patients-updated'));
      setToast({ message: `${label || 'Item'} deleted`, type: 'error' });
    }
    setDeleteConfirmation(null);
  };

  const handleVitalUpdate = (label: string, value: string) => {
    const updatedVitals = patientData.vitals.map(v => v.label === label ? {
      ...v,
      value,
      status: calculateVitalStatus(label, value)
    } : v);
    updatePatientAndSave({ ...selectedPatient, vitals: updatedVitals });
    setTempVital(null);
    setToast({ message: `${label} updated`, type: 'success' });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setToast({ 
      message: isRTL ? `تم نسخ رقم الملف ${text}` : `MRN ${text} copied to clipboard`, 
      type: 'success' 
    });
    setShowDropdown(false);
  };

  const handleShareClick = () => {
    setShareInput({
      ...shareInput,
      subject: `Clinical Case: ${patient.name} (${patient.mrn})`,
      body: `Dear Dr. [Name],\n\nI am sharing the clinical profile of ${patient.name} for your review and consultation.\n\nPlease find the attached patient data below.\n\nBest regards,\nDr. Sarah Ahmed`
    });
    setShowShareModal(true);
    setShowDropdown(false);
  };

  const handleInternalShareSend = () => {
    if (!shareInput.toId) return;

    const recipient = doctors.find(d => d.id === shareInput.toId);
    const finalBody = shareInput.body.replace('[Name]', recipient?.name.replace('Dr. ', '') || 'Colleague');

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      fromId: CURRENT_DOCTOR_ID,
      toId: shareInput.toId,
      subject: shareInput.subject,
      body: finalBody,
      isRead: false,
      isArchived: false,
      createdAt: new Date().toISOString(),
      attachedPatientCase: {
        patientName: patient.name,
        patientMrn: patient.mrn,
        patientAge: patient.age,
        patientGender: patient.gender,
        summary: {
          vitals: shareInput.sections.vitals ? patientData.vitals : undefined,
          diagnosis: shareInput.sections.diagnosis ? patientData.diagnosis : undefined,
          medications: shareInput.sections.medications ? patientData.medications : undefined,
          labs: shareInput.sections.labs ? patientData.labs.slice(0, 10) : undefined,
          imaging: shareInput.sections.imaging ? patientData.imaging.slice(0, 5) : undefined,
          notes: shareInput.sections.notes ? patientData.notes.slice(0, 3) : undefined,
        }
      }
    };

    const localMsgs = localStorage.getItem('icdss_messages');
    const messages = localMsgs ? JSON.parse(localMsgs) : [];
    localStorage.setItem('icdss_messages', JSON.stringify([newMessage, ...messages]));
    
    window.dispatchEvent(new Event('messages-updated'));

    setToast({ 
      message: `Case shared with ${recipient?.name}`, 
      type: 'success' 
    });
    setShowShareModal(false);
  };

  const handleEmailSubmit = () => {
    setIsEmailSending(true);
    setTimeout(() => {
      setIsEmailSending(false);
      setShowEmailModal(false);
      setToast({ 
        message: isRTL ? `تم إرسال التقرير إلى ${emailDetails.recipient}` : `Report sent to ${emailDetails.recipient}`, 
        type: 'info' 
      });
    }, 1500);
  };

  const handlePrint = () => {
    const reportElement = document.getElementById('printable-report');
    if (!reportElement) return;
    const reportContent = reportElement.innerHTML;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Patient Report - ${patient.name}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; color: #000; }
            h1 { color: #1a6b6b; font-size: 20px; }
            h3 { color: #1a6b6b; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
            p { font-size: 13px; margin: 3px 0; }
            .footer { margin-top: 20px; font-size: 10px; color: #666; text-align: center; }
          </style>
        </head>
        <body>
          <h1>ICDSS — Patient Medical Report</h1>
          <p><strong>Patient:</strong> ${patient.name} | <strong>MRN:</strong> ${patient.mrn} | <strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          ${reportContent}
          <div class="footer">Generated by ICDSS — Internal Medicine CDSS</div>
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    }
    setShowDropdown(false);
  };

  const printVisitReport = (visit: any) => {
    if (!visit) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to print report.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Clinical Visit Report - ${visit.id || 'N/A'}</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Arial, sans-serif;
              color: #1e293b;
              margin: 40px;
              line-height: 1.5;
            }
            .header {
              border-bottom: 2px solid #1a6b6b;
              padding-bottom: 15px;
              margin-bottom: 30px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            .title {
              font-size: 24px;
              font-weight: bold;
              color: #1a6b6b;
              text-transform: uppercase;
              margin: 0;
            }
            .meta-info {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              margin-bottom: 30px;
              background-color: #f8fafc;
              padding: 15px;
              border-radius: 8px;
              border: 1px solid #e2e8f0;
            }
            .meta-item {
              font-size: 13px;
            }
            .meta-label {
              font-weight: bold;
              color: #64748b;
              text-transform: uppercase;
              font-size: 11px;
            }
            .section {
              margin-bottom: 25px;
            }
            .section-title {
              font-size: 14px;
              font-weight: bold;
              color: #1a6b6b;
              text-transform: uppercase;
              border-bottom: 1px solid #cbd5e1;
              padding-bottom: 5px;
              margin-bottom: 10px;
            }
            .section-content {
              font-size: 14px;
              white-space: pre-wrap;
            }
            .footer {
              margin-top: 50px;
              border-top: 1px solid #e2e8f0;
              padding-top: 15px;
              font-size: 11px;
              color: #64748b;
              display: flex;
              justify-content: space-between;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="title">Clinical Visit Report</h1>
              <p style="margin: 5px 0 0 0; font-size: 12px; color: #64748b;">ICDSS Internal Medicine System</p>
            </div>
            <div style="text-align: right; font-size: 12px; color: #64748b;">
              ID: ${visit.id || 'N/A'}
            </div>
          </div>

          <div class="meta-info">
            <div class="meta-item">
              <span class="meta-label">Patient Name:</span>
              <div style="font-weight: bold; font-size: 14px;">${patientData.name || 'Sara Blake'}</div>
            </div>
            <div class="meta-item">
              <span class="meta-label">MRN:</span>
              <div style="font-weight: bold; font-size: 14px;">${patientData.mrn || 'N/A'}</div>
            </div>
            <div class="meta-item">
              <span class="meta-label">Date of Visit:</span>
              <div>${visit.date} • ${visit.time || 'N/A'}</div>
            </div>
            <div class="meta-item">
              <span class="meta-label">Attending Clinician:</span>
              <div>${visit.doctor || 'Dr. Sarah Ahmed'}</div>
            </div>
            <div class="meta-item">
              <span class="meta-label">Department:</span>
              <div>${visit.department || 'Internal Medicine'}</div>
            </div>
            <div class="meta-item">
              <span class="meta-label">Visit Type:</span>
              <div>${visit.type || 'N/A'}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Primary Diagnosis</div>
            <div class="section-content" style="font-weight: bold; font-size: 15px; color: #1e293b;">
              ${visit.diagnosis?.name || 'N/A'} (${visit.diagnosis?.code || 'N/A'})
            </div>
          </div>

          <div class="section">
            <div class="section-title">Visit Summary & Findings</div>
            <div class="section-content">${visit.summary || 'No summary text recorded.'}</div>
          </div>

          <div class="footer">
            <span>Report Generated on: ${new Date().toLocaleString()}</span>
            <span>Attending Signature: _______________________</span>
          </div>

          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handleSavePDF = () => {
    const reportElement = document.getElementById('printable-report');
    if (!reportElement) return;
    const reportContent = (reportElement as HTMLElement).innerText;

    const pdfContent = 
    'ICDSS — Patient Medical Report\n' +
    '================================\n\n' +
    'Patient: ' + patient.name + ' | MRN: ' + patient.mrn + ' | Date: ' + new Date().toLocaleDateString() + '\n\n' +
    reportContent + '\n\n' +
    'Generated by ICDSS — Internal Medicine CDSS\n';

    const blob = new Blob([pdfContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Patient_Report_' + patient.mrn + '_' + new Date().toISOString().split('T')[0] + '.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowDropdown(false);
  };

  const exportLogsCSV = () => {
    const headers = ['Date', 'Time', 'Event', 'Description', 'Status', 'Clinician'];
    const rows = guardLogs.map(log => [
      log.date,
      log.time,
      log.type,
      log.description,
      log.status,
      log.clinician
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Guard_Logs_${patient.name.replace(/\s+/g, '_')}_${patient.mrn}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setToast({ message: 'Logs exported to CSV', type: 'success' });
  };

  const TABS = [
    { id: 'notes', label: 'SOAP Notes', icon: FileText },
    { id: 'labs', label: 'Lab Results', icon: FlaskConical },
    { id: 'imaging', label: 'Imaging', icon: ImageIcon },
    { id: 'appointments', label: 'Appointments & Visits', icon: Calendar },
  ];

  const getVitalColor = (status: string) => {
    switch (status) {
      case 'normal': return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-100 dark:border-emerald-800';
      case 'caution': return 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 border-amber-100 dark:border-amber-800';
      case 'critical': return 'text-red-600 bg-red-50 dark:bg-red-900/30 border-red-100 dark:border-red-800';
      default: return 'text-slate-600 bg-slate-50 dark:bg-slate-700/50 border-slate-100 dark:border-slate-600';
    }
  };

  const getVitalIcon = (iconName: string) => {
    switch (iconName) {
      case 'Thermometer': return <Thermometer size={18} />;
      case 'Activity': return <Activity size={18} />;
      case 'Heart': return <Heart size={18} />;
      case 'Wind': return <Wind size={18} />;
      case 'Zap': return <Zap size={18} />;
      case 'Smile': return <Smile size={18} />;
      default: return <Activity size={18} />;
    }
  };

  const lastVisitDate = patientData.pastVisits.length > 0 
    ? formatDate(patientData.pastVisits[0].date) 
    : 'No previous visits';

  return (
    <div className="p-4 sm:p-8 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 overflow-x-hidden max-w-[1366px] mx-auto" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Print styles */}
      <style>{`
        @media print {
          body.printing * { visibility: hidden; }
          body.printing #printable-report,
          body.printing #printable-report * { visibility: visible; }
          body.printing #printable-report { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%; 
            height: auto !important;
            max-height: none !important;
            background: white !important;
            color: black !important;
            padding: 20px !important;
            border: none !important;
            overflow: visible !important;
            visibility: visible !important;
          }
          body.printing nav,
          body.printing aside,
          body.printing button,
          body.printing .sidebar,
          body.printing header,
          body.printing .no-print {
            display: none !important;
          }
          @page { size: A4; margin: 20mm; }
          body.printing { background: white !important; }
          * { -webkit-print-color-adjust: exact !important; color-adjust: exact !important; }
        }
        .print-only { display: none; }
      `}</style>

      {/* Back Button and Name Header */}
      <div className="space-y-4">
        <button 
          onClick={onBack}
          className={`flex items-center gap-1.5 text-teal-600 hover:text-teal-700 font-medium text-sm transition-colors cursor-pointer ${isRTL ? 'flex-row-reverse' : ''}`}
        >
          <ArrowLeft size={16} className={isRTL ? 'rotate-180' : ''} />
          <span>{isRTL ? 'العودة لقائمة المرضى' : 'Back to Patient List'}</span>
        </button>

        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 w-full ${isRTL ? 'text-right' : 'text-left'}`}>
          <div className="space-y-2">
            <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className="w-14 h-14 rounded-full bg-medical-primary text-white flex items-center justify-center font-bold text-lg shadow-inner shrink-0 leading-none">
                {patient.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)}
              </div>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">
                {patient.name}
              </h1>
            </div>
            <div className={`flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 font-bold ${isRTL ? 'flex-row-reverse' : ''}`}>
              <span>{patient.age}Y</span>
              <span className="text-slate-300">•</span>
              <span>{patient.gender === 'F' ? t.female : t.male}</span>
              <span className="text-slate-300">•</span>
              <span>{patient.bloodType}</span>
            </div>
            <div className={`flex items-center gap-2 text-sm text-slate-500 font-bold ${isRTL ? 'flex-row-reverse' : ''}`}>
               <span>Last Visit: {lastVisitDate}</span>
            </div>
          </div>

          <div className={`space-y-2 flex flex-col ${isRTL ? 'items-start' : 'items-end'} justify-center`}>
            <button 
              onClick={() => copyToClipboard(patient.mrn)}
              className="flex items-center gap-1 font-black text-medical-primary hover:text-medical-hover transition-colors group cursor-pointer text-base"
            >
              {isRTL ? 'رقم الملف: ' : 'MRN: '} #{patient.mrn}
              <Copy size={14} className="opacity-60 group-hover:opacity-100" />
            </button>
            <div className="text-sm text-slate-500 font-bold">
              DOB: {patient.dob}
            </div>
            <div className="text-sm text-slate-500 font-bold">
              {patient.insurance}
            </div>
          </div>
        </div>

        <div className={`flex flex-col gap-2 ${isRTL ? 'items-end' : 'items-start'}`}>
           <button 
             onClick={() => {
               const element = document.getElementById('medical-history-section');
               if (element) {
                 element.scrollIntoView({ behavior: 'smooth', block: 'start' });
               }
             }}
             className="flex items-center gap-2 text-xs text-slate-500 font-bold hover:text-[#1a6b6b] dark:hover:text-teal-400 transition-colors cursor-pointer text-left focus:outline-none"
           >
             <Brain size={14} className="text-teal-600" />
             <span>
               Last Diagnosis: {patient.lastDiagnosis ? (
                 `${patient.lastDiagnosis}${patient.lastVisit ? ` — ${formatDate(patient.lastVisit)}` : ''}`
               ) : '—'}
             </span>
           </button>
        </div>

        {/* Action Buttons - CENTERED Below info */}
        <div className="w-full flex justify-center py-2">
          <div className={`flex flex-col sm:flex-row items-center gap-2 relative ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
            <button 
              onClick={() => setShowReportModal(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2 bg-[#1a6b6b] hover:bg-[#155555] text-white rounded-xl font-medium text-sm transition-colors shadow-sm whitespace-nowrap cursor-pointer"
            >
              <FileText size={16} />
              {isRTL ? 'إنشاء تقرير' : 'Generate Report'}
            </button>
            
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setShowDropdown(!showDropdown)}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors cursor-pointer"
              >
                <MoreHorizontal size={20} />
              </button>
              
              <AnimatePresence>
                {showDropdown && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className={`absolute ${isRTL ? 'left-0' : 'right-0'} top-full mt-1 z-30 min-w-[180px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1 overflow-hidden`}
                  >
                    <button 
                      onClick={() => copyToClipboard(patient.mrn)}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors border-b border-slate-50 dark:border-slate-700/50 cursor-pointer text-left rtl:text-right"
                    >
                      <Copy size={16} className="text-medical-primary shrink-0" />
                      <span>{isRTL ? 'نسخ رقم الملف' : 'Copy MRN'}</span>
                    </button>
                    <button 
                      onClick={() => {
                        setShowEmailModal(true);
                        setShowDropdown(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer text-left rtl:text-right"
                    >
                      <Send size={16} className="text-medical-primary shrink-0" />
                      <span>{isRTL ? 'مشاركة حالة مريض' : 'Share Patient Case'}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

           {/* Allergy Alert */}
           <div className={`w-full max-w-4xl pt-4 ${isRTL ? 'text-right' : 'text-left'}`}>
              <div className="flex flex-col gap-2">
                {patientData.allergies.length === 0 ? (
                  <div className="flex items-center gap-3 bg-green-50 rounded-xl p-3 mb-4 shadow-sm animate-in fade-in slide-in-from-left-2">
                    <ShieldCheck className="text-green-600 w-4 h-4 shrink-0" />
                    <span className="text-green-700 text-sm font-medium">No Known Allergies</span>
                  </div>
                ) : (
                  <div className="flex flex-col md:flex-row md:items-center gap-3 bg-red-50 border-l-4 border-red-500 rounded-r-xl p-4 mb-4 shadow-sm animate-in fade-in slide-in-from-left-2">
                    <div className="flex items-center gap-2 text-red-600 shrink-0">
                      <AlertTriangle className="text-red-500 w-4 h-4 shrink-0" />
                      <span className="text-sm font-bold uppercase tracking-tight">ALLERGY ALERT:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {patientData.allergies.map((a, idx) => {
                        const val = typeof a === 'string' ? a : a.name;
                        const id = typeof a === 'string' ? a : a.id || a.name;
                        return (
                          <div key={idx} className="flex items-center gap-1.5 bg-white border border-red-100 px-2.5 py-1 rounded-lg text-xs font-bold text-red-700 select-none shadow-sm h-7">
                            <span>{val}</span>
                            <button
                              onClick={() => confirmDelete('allergies', id, val)}
                              className="text-red-400 hover:text-red-600 cursor-pointer p-0.5 shrink-0 flex items-center justify-center"
                              title="Delete allergy"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <button 
                    onClick={() => setModalType('allergy')}
                    className="text-red-500 hover:text-red-700 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Plus size={12} />
                    {isRTL ? 'إضافة حساسية' : 'Add Allergy'}
                  </button>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.lastReviewed}: 15 March 2026</span>
                </div>
              </div>
            </div>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Column: Identity & Vitals */}
        <div className="md:col-span-4 space-y-6">
          {/* AI Critical Guard */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-slate-900 dark:to-black p-6 rounded-2xl shadow-xl border border-slate-700/50 group hover:border-medical-accent/50 transition-all duration-500 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-125 transition-transform duration-700 pointer-events-none">
                <Shield size={120} />
             </div>
             <div className={`flex items-center gap-2 mb-6 relative z-10 ${isRTL ? 'flex-row-reverse' : ''}`}>
               <div className="p-2 bg-medical-primary rounded-xl shadow-lg shadow-medical-primary/30">
                 <ShieldAlert size={20} className="text-white" />
               </div>
               <h3 className="font-black text-white text-[10px] tracking-widest uppercase">{t.criticalGuard}</h3>
             </div>
             <div className="space-y-4 relative z-10">
                <div className={`p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm ${isRTL ? 'text-right' : ''}`}>
                   <p className="text-xs text-[#b8e0e0] leading-relaxed font-medium">
                     {t.noCriticalRisks}
                   </p>
                </div>
                <div className={`flex items-center gap-3 p-3 bg-red-500/10 rounded-xl border border-red-500/20 ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
                   <AlertTriangle size={18} className="text-red-400 shrink-0" />
                   <p className="text-[10px] font-bold text-red-200 uppercase tracking-tighter leading-tight">
                     {isRTL ? 'مطلوب التحقق من تعارض الأدوية للتفاعلات المحتملة.' : 'Medication Conflict Check required for potential interaction.'}
                   </p>
                </div>
                <div className={`flex items-center justify-between pt-2 border-t border-white/10 ${isRTL ? 'flex-row-reverse' : ''}`}>
                   <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest text-left rtl:text-right">{t.lastAssessment}: {new Date().toLocaleTimeString()}</span>
                   <button 
                     onClick={() => setModalType('guardLogs')}
                     className="text-[9px] font-black text-medical-accent uppercase tracking-widest hover:text-[#b8e0e0] transition-colors cursor-pointer"
                   >
                     {t.viewGuardLogs}
                   </button>
                </div>
             </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 shadow-sm space-y-4 transition-colors">
            <h3 className={`text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <UserIcon size={12} className="text-medical-primary" />
              {t.identity}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className={isRTL ? 'text-right' : ''}>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mb-1">{t.dob}</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{patient.dob} ({patient.age}Y)</p>
              </div>
              <div className={isRTL ? 'text-right' : ''}>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mb-1">Blood Group</p>
                <p className="text-sm font-bold text-red-600">{patient.bloodType}</p>
              </div>
              <div className={`col-span-2 ${isRTL ? 'text-right' : ''} pt-2 border-t border-slate-50 dark:border-slate-800`}>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mb-1">Insurance Provider</p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/20" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{patient.insurance}</p>
                </div>
              </div>
              <div className={`col-span-2 ${isRTL ? 'text-right' : ''}`}>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mb-1">Policy Number</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 opacity-60">#9834759348</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className={`text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Activity size={12} className="text-medical-primary" />
              {t.vitals}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {patientData.vitals.map((vital, idx) => (
                <div 
                  key={`${vital.label}-${idx}`}
                  className={`p-4 rounded-2xl border transition-all relative group overflow-hidden ${getVitalColor(vital.status)} ${isRTL ? 'text-right' : ''}`}
                >
                  <button 
                    onClick={() => {
                      setTempVital({ label: vital.label, value: vital.value });
                      setModalType('vital');
                    }}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all p-2 bg-white/50 dark:bg-black/20 rounded-xl hover:bg-white dark:hover:bg-black/40 cursor-pointer z-10"
                  >
                    <Pencil size={12} />
                  </button>
                  <div className={`flex items-center justify-between mb-2 relative z-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <span className="opacity-80">{getVitalIcon(vital.icon)}</span>
                    {vital.status !== 'normal' && <AlertCircle size={14} className="animate-pulse" />}
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-tight opacity-70 mb-1">
                    {vital.label === 'Temperature' ? t.temperature :
                     vital.label === 'Heart Rate' ? t.heartRate :
                     vital.label === 'Blood Pressure' ? t.bloodPressure :
                     vital.label === 'O2 Saturation' ? t.o2Saturation :
                     vital.label === 'Respiratory Rate' ? t.respiratoryRate :
                     vital.label === 'Pain Score' ? t.painScore : vital.label}
                  </p>
                  <div className={`flex items-baseline gap-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <span className="text-xl font-black">{vital.value}</span>
                    <span className="text-[10px] font-bold opacity-60 uppercase">{isRTL ? (vital.label === 'Temperature' ? 'م' : vital.unit) : vital.unit}</span>
                  </div>
                  
                  {/* Subtle progress bar bg */}
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-current opacity-5"></div>
                </div>
              ))}
            </div>
          </div>
        </div>


        {/* Right Column: Clinical Data */}
        <div className="md:col-span-8 space-y-6">
          <div id="medical-history-section" className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 shadow-sm transition-colors duration-300">
            <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h3 className={`text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Stethoscope size={16} className="text-medical-primary" />
                {t.medicalHistory}
              </h3>
              <button 
                onClick={() => {
                  setNewCondStatus('Active');
                  setNewCondRecoveryPercent(0);
                  setModalType('condition');
                }}
                className="text-[10px] font-black text-medical-primary uppercase tracking-widest hover:text-medical-hover cursor-pointer"
              >
                + {isRTL ? 'إضافة حالة' : 'Add Condition'}
              </button>
            </div>
            
            <div className="space-y-3">
              {patientData.diagnosis.length > 0 ? (
                patientData.diagnosis.map((diag, idx) => {
                  const isSmartDx = diag.source === 'Smart Diagnosis';
                  const key = diag.id || diag.code || diag.icd10 || String(idx);
                  const isLocked = diag.isLocked !== false;
                  const isRecovered = diag.status === 'Recovered';
                  const isDisabled = isLocked || isRecovered;

                  return (
                    <div 
                      key={`${diag.code || diag.icd10}-${idx}`} 
                      className={`p-3 rounded-2xl border shadow-sm transition-all duration-300 group ${
                        isRecovered && isLocked
                          ? 'bg-emerald-50/10 dark:bg-emerald-950/5 border-emerald-200/40 dark:border-emerald-900/15 opacity-80' 
                          : isRecovered 
                            ? 'bg-slate-50/50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800/60 opacity-80' 
                            : isLocked 
                              ? 'bg-slate-50/70 dark:bg-slate-800/35 border-slate-150 dark:border-slate-800/40 opacity-95' 
                              : 'bg-white dark:bg-slate-850 border-medical-primary/40 shadow-medical-primary/5 shadow'
                      }`}
                    >
                      <div className={`flex items-start justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <div className="flex items-start gap-4 w-full">
                          <div className={`w-10 h-10 flex items-center justify-center text-white text-xs font-black rounded-xl shrink-0 ${isSmartDx ? 'bg-teal-600' : 'bg-medical-primary'}`}>
                            {diag.code || diag.icd10 || 'DX'}
                          </div>
                          
                          <div className={`w-full ${isRTL ? 'text-right' : ''}`}>
                            {isRecovered && isLocked ? (
                              /* Recovered & Saved (Locked) collapsed / simple view */
                              <div className="space-y-1">
                                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 flex-wrap">
                                  <span>{diag.name}</span>
                                  {isSmartDx && (
                                    <span className="text-[8px] font-black bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded-full border border-teal-100 uppercase">Smart Diagnosis</span>
                                  )}
                                </p>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="inline-flex items-center text-[10px] font-black text-[#064e3b] dark:text-emerald-400 bg-[#e6f4ea] dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-250/20 dark:border-emerald-900/30 gap-1 uppercase">
                                    <Lock size={10} />
                                    {isRTL ? 'تم التعافي' : 'Recovered'}
                                  </span>
                                  <span className="text-[10px] font-bold text-[#064e3b] dark:text-emerald-500 bg-[#e6f4ea]/40 dark:bg-emerald-950/20 px-2 py-0.5 rounded-lg border border-emerald-200/10">
                                    {isRTL ? 'تاريخ التعافي:' : 'Recovered on:'} {formatDate(diag.recoveryDate || diag.date)}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              /* Normal display / edit view */
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 flex-wrap">
                                    <span>{diag.name}</span>
                                    {isRecovered ? (
                                      <span className="inline-flex items-center text-[9px] font-black bg-green-50 text-green-700 px-2 py-0.5 rounded-full border border-green-100/60 uppercase gap-1 dark:bg-green-950/20 dark:text-green-300 dark:border-green-800">
                                        <Lock size={10} />
                                        {isRTL ? 'مغلق (تعافى)' : 'Locked (Recovered)'}
                                      </span>
                                    ) : isLocked ? (
                                      <span className="inline-flex items-center text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200 uppercase gap-1 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700">
                                        <Lock size={10} />
                                        {isRTL ? 'مغلق' : 'Locked'}
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center text-[9px] font-black bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200/65 uppercase gap-1 dark:bg-amber-950/25 dark:text-amber-300 dark:border-amber-805 animate-pulse">
                                        <Unlock size={10} />
                                        {isRTL ? 'تعديل نشط' : 'Editing...'}
                                      </span>
                                    )}
                                  </p>
                                  {isSmartDx && (
                                    <span className="text-[8px] font-black bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded-full border border-teal-100 uppercase">Smart Diagnosis</span>
                                  )}
                                  
                                  {/* Clinical Status cycle badge */}
                                  {(() => {
                                    const status = diag.status || 'Active';
                                    let badgeClass = '';
                                    if (status === 'Active') badgeClass = 'bg-blue-50 text-blue-700 border-blue-105 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800';
                                    else if (status === 'Managed') badgeClass = 'bg-amber-50 text-amber-700 border-amber-105 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800';
                                    else badgeClass = 'bg-green-50 text-green-700 border-green-105 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800';
                                    
                                    return (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (isDisabled) return;
                                          cycleStatus(diag, key);
                                        }}
                                        disabled={isDisabled}
                                        title={isDisabled ? (isRecovered ? "Recovered (Final State)" : "Entry locked. Unlock to edit status.") : "Click to cycle status"}
                                        className={`text-[10px] font-black px-2 py-0.5 rounded-full border transition-all uppercase leading-none ${badgeClass} inline-flex items-center gap-1 ${
                                          isDisabled ? 'cursor-not-allowed opacity-75' : 'cursor-pointer hover:opacity-80'
                                        }`}
                                      >
                                        <span className={`inline-block w-1.5 h-1.5 rounded-full bg-current ${isDisabled ? '' : 'animate-pulse'}`} />
                                        {status}
                                      </button>
                                    );
                                  })()}
                                </div>
                                
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                                  {formatDate(diag.date)} {isSmartDx && diag.probability && `• Probability: ${diag.probability}%`}
                                </p>
                                
                                {/* Recovery progress bar & slider */}
                                {(() => {
                                  const pct = diag.recoveryPercent || 0;
                                  return (
                                    <div className="mt-2.5 flex items-center gap-3 bg-slate-50 dark:bg-slate-800/40 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800 select-none max-w-sm">
                                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none shrink-0">Recovery ({pct}%):</span>
                                      <input 
                                        type="range" 
                                        min="0" 
                                        max="100" 
                                        value={pct} 
                                        disabled={isDisabled}
                                        title={isDisabled ? (isRecovered ? "Recovered (Final State)" : "Entry locked. Unlock to edit recovery percentage.") : "Drag to update recovery progress"}
                                        onChange={(e) => {
                                          if (isDisabled) return;
                                          const val = parseInt(e.target.value, 10);
                                          const fields: any = { recoveryPercent: val };
                                          if (val === 100 && diag.status !== 'Recovered') {
                                            fields.status = 'Recovered';
                                            fields.recoveryDate = diag.recoveryDate || new Date().toISOString().split('T')[0];
                                            setPromptRecoveryDateKey(key);
                                          } else if (val < 100 && diag.status === 'Recovered') {
                                            fields.status = 'Managed';
                                          }
                                          updateDiagnosisItem(key, fields);
                                        }}
                                        className={`accent-medical-primary h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none w-24 shrink-0 ${
                                          isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                                        }`}
                                      />
                                      <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden shrink-0">
                                        <div className="bg-medical-primary h-full rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
                                      </div>
                                    </div>
                                  );
                                })()}
                                
                                {/* Recovered date input section */}
                                {diag.status === 'Recovered' && (
                                  <div className="text-[11px] font-semibold text-green-700 dark:text-green-400 flex items-center gap-1.5 mt-2 bg-green-50/70 dark:bg-green-950/20 px-2.5 py-1 rounded-lg w-fit border border-green-100/50 dark:border-green-905/30">
                                    <span>Recovered on:</span>
                                    <input 
                                      type="date" 
                                      value={diag.recoveryDate || new Date().toISOString().split('T')[0]} 
                                      disabled={isLocked}
                                      onChange={(e) => {
                                        if (isLocked) return;
                                        updateDiagnosisItem(key, { recoveryDate: e.target.value });
                                      }}
                                      className="bg-transparent border-b border-green-300 dark:border-green-700 font-bold outline-none cursor-pointer text-[11px] focus:border-green-500 disabled:opacity-75 disabled:cursor-not-allowed" 
                                    />
                                  </div>
                                )}

                                {/* Prompt Recovery Date inline box */}
                                {promptRecoveryDateKey === key && (
                                  <div className="mt-2.5 p-3 bg-teal-50 dark:bg-slate-800 border-2 border-teal-200/50 dark:border-teal-900/50 rounded-xl space-y-2 max-w-sm animate-in fade-in slide-in-from-top-1">
                                    <p className="text-[10px] font-black text-[#1a6b6b] dark:text-teal-400 uppercase tracking-wider">Set Recovery Date:</p>
                                    <div className="flex items-center gap-2">
                                      <input 
                                        type="date" 
                                        defaultValue={new Date().toISOString().split('T')[0]} 
                                        onChange={(e) => {
                                          setTempRecoveryDates(prev => ({ ...prev, [key]: e.target.value }));
                                        }}
                                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded text-xs text-slate-800 dark:text-slate-100 outline-none font-bold"
                                      />
                                      <button 
                                        type="button"
                                        onClick={() => {
                                          const rDate = tempRecoveryDates[key] || new Date().toISOString().split('T')[0];
                                          updateDiagnosisItem(key, { recoveryDate: rDate });
                                          setPromptRecoveryDateKey(null);
                                          setToast({ message: `Recovery date set: ${rDate}`, type: 'success' });
                                        }}
                                        className="bg-medical-primary hover:bg-[#155555] text-white text-xs px-2.5 py-1 rounded font-bold cursor-pointer transition-colors shrink-0"
                                      >
                                        Save Date
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1 shrink-0">
                          {/* EDIT / SAVE buttons for medical history item */}
                          {isLocked ? (
                            <button
                              onClick={() => {
                                updateDiagnosisItem(key, { isLocked: false });
                                setToast({ message: isRTL ? 'تم إلغاء قفل السجل للتعديل' : 'Record unlocked for editing', type: 'info' });
                              }}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 transition-colors cursor-pointer shrink-0"
                              title="Unlock entry to edit status and recovery"
                            >
                              <Pencil size={14} />
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                updateDiagnosisItem(key, { isLocked: true });
                                setToast({ message: isRTL ? 'تم حفظ السجل للتعديل وإغلاقه' : 'Record saved and locked successfully', type: 'success' });
                              }}
                              className="p-1.5 hover:bg-green-50 dark:hover:bg-green-950/30 rounded-lg text-green-600 transition-colors cursor-pointer shrink-0"
                              title="Save and lock record"
                            >
                              <Save size={14} />
                            </button>
                          )}

                          <button
                            onClick={() => confirmDelete('medicalHistory', diag.id || diag.code || diag.icd10 || '', diag.name)}
                            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg text-red-500 transition-colors cursor-pointer shrink-0"
                            title="Delete medical history"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="w-full py-8 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl">
                  <p className="text-xs font-bold text-slate-400 uppercase italic leading-loose tracking-widest">{t.noMedicalHistory}</p>
                </div>
              )}
            </div>
          </div>

          {/* Disease Risk Predictions Section */}
          <div id="disease-predictions-section" className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 shadow-sm transition-colors duration-300">
            <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h3 className={`text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Microscope size={16} className="text-amber-500 shrink-0" />
                <span>{isRTL ? 'توقعات مخاطر الأمراض' : 'Disease Risk Predictions'}</span>
              </h3>
            </div>
            
            <div className="space-y-3">
              {(() => {
                const patient = {
                  ...selectedPatient,
                  diseasePredictions: patientData.diseasePredictions || (selectedPatient as any)?.diseasePredictions || []
                };
                return patient?.diseasePredictions && patient.diseasePredictions.length > 0 ? (
                  <div className="space-y-2">
                    {patient.diseasePredictions.map((pred: any) => (
                      <div key={pred.id} className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/30">
                        <div className="flex items-center gap-3">
                          <Microscope className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                          <div>
                            <p className="font-medium text-slate-800 dark:text-slate-100 text-sm">{pred.diseaseName}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Risk: {pred.risk}% | {pred.riskLevel} | {pred.date} | Source: {pred.source || 'Disease Prediction'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-full">Prediction</span>
                          <button
                            onClick={() => confirmDelete('diseasePredictions', pred.id, pred.diseaseName)}
                            className="p-1 hover:bg-amber-200/50 dark:hover:bg-amber-900/30 rounded text-red-500 hover:text-red-700 cursor-pointer transition-colors"
                            title="Delete disease prediction"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Microscope className="w-8 h-8 text-slate-200 dark:text-slate-700 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">No Disease Risk Predictions on Record</p>
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300">
            <div className={`p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h3 className={`text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Pill size={16} className="text-medical-primary" />
                {t.currentMedications}
              </h3>
              <button 
                onClick={() => setModalType('medication')}
                className="text-[10px] font-black text-medical-primary uppercase tracking-widest hover:text-medical-hover cursor-pointer"
              >
                + {isRTL ? 'إضافة دواء' : 'Add Medication'}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-slate-800/50">
                    <th className="px-6 py-4 text-left rtl:text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.drugName}</th>
                    <th className="px-6 py-4 text-left rtl:text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.dose}</th>
                    <th className="px-6 py-4 text-left rtl:text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.frequency}</th>
                    {patientData.medications.some(m => m.route && m.route.trim() !== '') && (
                      <th className="px-6 py-4 text-left rtl:text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'المسار' : 'Route'}</th>
                    )}
                    <th className="px-6 py-4 text-left rtl:text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.status}</th>
                    <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'إجراءات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  {patientData.medications.length > 0 ? (
                    patientData.medications.map((med, idx) => (
                      <tr key={`${med.name}-${idx}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                        <td className="px-6 py-4 text-sm font-bold text-slate-800 dark:text-slate-100">{med.name}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-400">{med.dosage}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-400">{med.frequency}</td>
                        {patientData.medications.some(m => m.route && m.route.trim() !== '') && (
                          <td className="px-6 py-4 text-xs font-medium text-slate-400 uppercase">{med.route}</td>
                        )}
                        <td className="px-6 py-4">
                           <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border shrink-0 flex items-center gap-1 w-fit ${
                             med.status === 'Active' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'
                           }`}>
                             <div className={`w-1 h-1 rounded-full ${med.status === 'Active' ? 'bg-green-600' : 'bg-red-600'}`} />
                             {med.status === 'Active' ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'متوقف' : 'Discontinued')}
                           </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                               onClick={() => { setEditingItem(med); setModalType('medication'); }}
                               className="p-1.5 hover:bg-medical-light/10 rounded-lg text-medical-primary transition-colors cursor-pointer"
                             >
                               <Pencil size={14} />
                             </button>
                             <button 
                               onClick={() => confirmDelete('medications', med.id, med.name, 'name')}
                               className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-red-500 transition-colors cursor-pointer"
                             >
                               <Trash2 size={14} />
                             </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-xs font-bold text-slate-400 uppercase tracking-widest leading-loose">
                        {t.noMedications}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>


          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300 min-h-[500px]">
            <div className={`flex border-b border-slate-50 dark:border-slate-800 flex-wrap overflow-x-auto ${isRTL ? 'flex-row-reverse' : ''}`}>
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative whitespace-nowrap ${
                    activeTab === tab.id ? 'text-medical-primary' : 'text-slate-400 hover:text-slate-600'
                  } ${isRTL ? 'flex-row-reverse' : ''}`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div layoutId="tabLine" className="absolute bottom-0 left-0 right-0 h-1 bg-medical-primary" />
                  )}
                </button>
              ))}
            </div>
            <div className="p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {activeTab === 'notes' && (
                  <motion.div 
                    key="notes"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                  >
                    <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'ملاحظات التقدم (SOAP)' : 'Progress Notes (SOAP)'}</h4>
                      <button 
                        onClick={() => setModalType('note')}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-medical-primary text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-medical-primary/20 cursor-pointer"
                      >
                        <Plus size={14} />
                        {t.addNote}
                      </button>
                    </div>

                    <div className="space-y-6">
                      {patientData.notes.length > 0 ? (
                        patientData.notes.map((note) => (
                          <div key={note.id} className="relative group border-b border-slate-50 dark:border-slate-800 pb-8 last:border-0">
                            <div className={`flex items-start justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                              <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-500 text-xs shadow-inner">
                                  {note.clinician.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{note.clinician}</p>
                                  <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{note.date}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => { setEditingItem(note); setModalType('note'); }}
                                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-medical-primary transition-colors cursor-pointer"
                                >
                                  <Pencil size={14} />
                                </button>
                                <button 
                                  onClick={() => confirmDelete('notes', note.id, `Note by ${note.clinician}`)}
                                  className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                            
                            <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 ${isRTL ? 'md:pr-12' : 'md:pl-12 text-left'}`}>
                              <div className="space-y-4">
                                <div className={isRTL ? 'text-right' : ''}>
                                  <p className="text-[9px] font-black text-medical-primary uppercase tracking-widest mb-1">{isRTL ? 'ذاتي (S)' : 'SUBJECTIVE (S)'}</p>
                                  <p className="text-sm text-slate-600 dark:text-slate-300" dir="auto">{note.subjective}</p>
                                </div>
                                <div className={isRTL ? 'text-right' : ''}>
                                  <p className="text-[9px] font-black text-rose-600 uppercase tracking-widest mb-1">{isRTL ? 'موضوعي (O)' : 'OBJECTIVE (O)'}</p>
                                  <p className="text-sm text-slate-600 dark:text-slate-300" dir="auto">{note.objective}</p>
                                </div>
                              </div>
                              <div className="space-y-4">
                                <div className={isRTL ? 'text-right' : ''}>
                                  <p className="text-[9px] font-black text-medical-primary uppercase tracking-widest mb-1">{isRTL ? 'تقييم (A)' : 'ASSESSMENT (A)'}</p>
                                  <p className="text-sm text-slate-600 dark:text-slate-300 font-medium" dir="auto">{note.assessment}</p>
                                </div>
                                <div className={isRTL ? 'text-right' : ''}>
                                  <p className="text-[9px] font-black text-purple-600 uppercase tracking-widest mb-1">{isRTL ? 'خطة (P)' : 'PLAN (P)'}</p>
                                  <p className="text-sm text-slate-600 dark:text-slate-300" dir="auto">{note.plan}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
                          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700/50 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-600">
                             <FileText size={32} />
                          </div>
                          <div>
                             <h4 className="font-bold text-slate-800 dark:text-slate-100">{t.noNotes}</h4>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'labs' && (
                  <motion.div 
                    key="labs"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                  >
                      <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'تقارير المختبر' : 'Laboratory Reports'}</h4>
                        <div className="flex items-center gap-2">
                          <button 
                             onClick={() => setShowAllLabArchive(true)}
                             className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-250 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 rounded-lg text-[10px] font-black uppercase tracking-widest cursor-pointer transition-colors"
                          >
                             <Eye size={12} />
                             {isRTL ? 'الأرشيف التشخيصي' : 'Diagnostic Archives'}
                          </button>
                          <button 
                             onClick={() => setModalType('lab')}
                             className="flex items-center gap-1.5 px-3 py-1.5 bg-medical-primary text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-medical-primary/20 cursor-pointer"
                          >
                             <Plus size={14} />
                             {t.addLabResult}
                          </button>
                        </div>
                      </div>

                    <div className="overflow-x-auto rounded-2xl border border-slate-50 dark:border-slate-800 shadow-sm">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-50 dark:border-slate-800">
                            <th className="px-6 py-4 text-left rtl:text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'التحليل' : 'Test'}</th>
                            <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'النتيجة' : 'Result'}</th>
                            <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'المرجع' : 'Ref. Range'}</th>
                            <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'الحالة' : 'Status'}</th>
                            <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'التاريخ' : 'Date'}</th>
                            <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'إجراءات' : 'Actions'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                          {patientData.labs.map((lab) => (
                            <tr key={lab.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                              <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">{lab.name}</td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-1">
                                  <span className="text-sm font-black text-slate-800 dark:text-slate-100">{lab.result}</span>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{lab.unit}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-center text-xs text-slate-400 font-medium italic">{lab.range}</td>
                              <td className="px-6 py-4">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border shrink-0 flex items-center gap-1 w-fit ${
                                  lab.status === 'critical' ? 'bg-red-50 text-red-700 border-red-100' : 
                                  lab.status === 'caution' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                }`}>
                                  <div className={`w-1 h-1 rounded-full ${
                                    lab.status === 'critical' ? 'bg-red-600' : 
                                    lab.status === 'caution' ? 'bg-amber-600' : 'bg-emerald-600'
                                  }`} />
                                  {lab.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase">{formatDate(lab.date)}</td>
                              <td className="px-6 py-4 text-right relative">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={() => confirmDelete('labs', lab.id, lab.name)}
                                    className="p-1 px-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/25 rounded-lg transition-colors cursor-pointer"
                                    title="Delete lab result"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                  <button 
                                    onClick={() => setActiveLabDropdownId(activeLabDropdownId === lab.id ? null : lab.id)}
                                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer transition-colors"
                                  >
                                    <MoreVertical size={16} />
                                  </button>
                                </div>

                                {activeLabDropdownId === lab.id && (
                                  <>
                                    <div 
                                      className="fixed inset-0 z-20" 
                                      onClick={() => setActiveLabDropdownId(null)} 
                                    />
                                    <div className="absolute right-6 top-full mt-1 z-30 min-w-[124px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1.5 overflow-hidden text-left rtl:text-right">
                                      <button 
                                        onClick={() => {
                                          setSelectedViewLab(lab);
                                          setActiveLabDropdownId(null);
                                        }}
                                        className="w-full px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer text-left"
                                      >
                                        <Eye size={12} className="text-slate-400 font-bold" />
                                        <span>View</span>
                                      </button>
                                      <button 
                                        onClick={() => {
                                          setEditingItem(lab);
                                          setModalType('lab');
                                          setActiveLabDropdownId(null);
                                        }}
                                        className="w-full px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer text-left"
                                      >
                                        <Pencil size={12} className="text-slate-400 font-bold" />
                                        <span>Edit</span>
                                      </button>
                                      <hr className="my-1 border-slate-100 dark:border-slate-700" />
                                      <button 
                                        onClick={() => {
                                          confirmDelete('labs', lab.id, lab.name);
                                          setActiveLabDropdownId(null);
                                        }}
                                        className="w-full px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-1.5 cursor-pointer text-left"
                                      >
                                        <Trash2 size={12} className="text-red-400 font-bold" />
                                        <span>Delete</span>
                                      </button>
                                    </div>
                                  </>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'imaging' && (
                   <motion.div 
                     key="imaging"
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -10 }}
                     className="space-y-6"
                   >
                      <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRTL ? 'الأشعة والتصوير' : 'Imaging Studies'}</h4>
                        <button 
                          onClick={() => setModalType('imaging')}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-medical-primary text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-medical-primary/20 cursor-pointer"
                        >
                          <Plus size={14} />
                          {isRTL ? 'طلب أشعة' : 'Order Study'}
                        </button>
                      </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {patientData.imaging.map((img) => (
                         <div key={img.id} className="group relative bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-medical-accent/30 transition-all duration-300">
                           <div className={`flex justify-between items-start mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                             <div>
                               <div className={`flex items-center gap-2 mb-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                 <ImageIcon size={18} className="text-medical-accent" />
                                 <h5 className="font-bold text-slate-800 dark:text-slate-100">{img.name}</h5>
                               </div>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{formatDate(img.date)} • {img.bodyPart}</p>
                             </div>
                             <div className="flex flex-col items-end gap-2">
                               <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => { setEditingItem(img); setModalType('imaging'); }} className="p-1 px-2 text-medical-primary hover:bg-medical-light/10 rounded-lg transition-colors cursor-pointer"><Pencil size={12} /></button>
                                  <button onClick={() => confirmDelete('imaging', img.id, img.name)} className="p-1 px-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"><Trash2 size={12} /></button>
                               </div>
                               <button 
                                 onClick={() => setModalType({ type: 'imaging_view', data: img })}
                                 className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm hover:scale-110 transition-transform cursor-pointer"
                               >
                                 <Maximize2 size={16} className="text-slate-400 group-hover:text-medical-primary" />
                               </button>
                             </div>
                           </div>
                           <div className={`space-y-3 ${isRTL ? 'text-right' : 'text-left'}`}>
                             <div>
                               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{isRTL ? 'النتائج' : 'FINDINGS'}</p>
                               <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">{img.findings}</p>
                             </div>
                             <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                               <p className="text-[9px] font-black text-medical-primary uppercase tracking-widest mb-1">{isRTL ? 'الانطباع' : 'IMPRESSION'}</p>
                               <p className="text-xs font-bold text-slate-900 dark:text-white">{img.impression}</p>
                             </div>
                           </div>
                         </div>
                       ))}
                     </div>
                   </motion.div>
                )}

                  {activeTab === 'appointments' && (
                    <motion.div 
                      key="appointments"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-8"
                    >
                        <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Appointments & Clinical Visits</h3>
                          <button 
                            onClick={() => {
                              setReschedulingAppointment(null);
                              setShowAppointmentModal(true);
                            }}
                            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-[#1a6b6b] hover:bg-[#155555] text-white rounded-xl text-sm font-medium transition-colors cursor-pointer"
                          >
                            <Plus size={16} />
                            {isRTL ? 'جدولة موعد' : 'Schedule Appointment'}
                          </button>
                        </div>

                      <div className="space-y-8">
                        {/* UPCOMING APPOINTMENTS */}
                        <section>
                          <div className={`flex items-center gap-2 mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <h5 className="text-base font-bold text-slate-700 dark:text-slate-200">Upcoming Appointments</h5>
                            <span className="bg-teal-100 text-teal-700 rounded-full px-2 py-0.5 text-xs font-bold">
                              {patientData.appointments.length}
                            </span>
                          </div>

                          {patientData.appointments.length > 0 ? (
                            <div className="space-y-4">
                              {patientData.appointments.map(apt => (
                                <div key={apt.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 border-l-4 border-teal-500 shadow-sm hover:shadow-md transition-all">
                                  <div className={`flex items-start justify-between mb-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                    <div className={isRTL ? 'text-right' : ''}>
                                      <div className={`flex items-center gap-2 mb-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                        <Calendar size={14} className="text-teal-600" />
                                        <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">{apt.date}</span>
                                        <span className="text-slate-300">•</span>
                                        <div className="flex items-center gap-1 text-slate-500 text-sm">
                                          <Clock size={14} />
                                          <span>{apt.time}</span>
                                        </div>
                                      </div>
                                      <h6 className="font-bold text-slate-700 dark:text-slate-200 text-base">{apt.type} — {apt.department}</h6>
                                      <p className="text-sm text-slate-500 dark:text-slate-400 font-bold flex items-center gap-1">
                                        <UserIcon size={14} className="text-teal-600" />
                                        {apt.doctor}
                                      </p>
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                      apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                      {apt.status === 'confirmed' ? (isRTL ? 'مؤكد' : 'Confirmed') : (isRTL ? 'قيد المراجعة' : 'Pending')}
                                    </div>
                                  </div>
                                  {apt.notes && (
                                    <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-3 mb-4 border border-slate-100 dark:border-slate-800">
                                      <p className="text-xs text-slate-600 dark:text-slate-400 italic">"{apt.notes}"</p>
                                    </div>
                                  )}
                                  <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                    <button 
                                      onClick={() => {
                                        setReschedulingAppointment(apt);
                                        setShowAppointmentModal(true);
                                      }}
                                      className="px-4 py-2 text-xs font-bold text-teal-700 bg-teal-50 border border-teal-100 rounded-xl hover:bg-teal-100 transition-colors cursor-pointer"
                                    >
                                      {isRTL ? 'إعادة جدولة' : 'Reschedule'}
                                    </button>
                                    <button 
                                      onClick={() => confirmDelete('appointments', apt.id, apt.type)}
                                      className="px-4 py-2 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl hover:bg-red-100 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                                    >
                                      <Trash2 size={12} />
                                      {isRTL ? 'حذف الموعد' : 'Delete Appointment'}
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800 border-dashed p-12 flex flex-col items-center justify-center text-center">
                              <Calendar size={48} className="text-slate-200 dark:text-slate-700 mb-3" />
                              <p className="text-slate-400 text-sm font-medium">No upcoming appointments scheduled</p>
                              <button 
                                onClick={() => setShowAppointmentModal(true)}
                                className="mt-4 flex items-center justify-center gap-1.5 px-4 py-2 bg-teal-50 text-teal-700 text-sm font-medium rounded-xl hover:bg-teal-100 transition-colors cursor-pointer"
                                >
                                <Plus size={16} />
                                Schedule Appointment
                              </button>
                            </div>
                          )}
                        </section>

                        {/* PAST VISITS */}
                        <section className="pt-6 border-t border-slate-100 dark:border-slate-800">
                          <h5 className={`text-base font-bold text-slate-700 dark:text-slate-200 mb-4 ${isRTL ? 'text-right' : ''}`}>Past Visits History</h5>
                          {patientData.pastVisits.length > 0 ? (
                            <div className="space-y-4">
                              {patientData.pastVisits.map(visit => {
                                const isEmergency = visit.type?.toLowerCase().includes('emergency');
                                const isFollowUp = visit.type?.toLowerCase().includes('follow');
                                const isRoutine = visit.type?.toLowerCase().includes('routine');
                                
                                return (
                                  <div 
                                    key={visit.id} 
                                    className={`bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm hover:shadow-md transition-all border-l-4 ${
                                      isEmergency ? 'border-red-400' : 
                                      isRoutine ? 'border-teal-400' :
                                      isFollowUp ? 'border-blue-400' : 'border-teal-500'
                                    }`}
                                  >
                                    <div className={`flex items-start justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                      <div className={isRTL ? 'text-right' : ''}>
                                        <p className="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">{visit.date}</p>
                                        <div className={`flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                          <span className="flex items-center gap-1"><Clock size={12} /> {visit.time}</span>
                                          <span className="text-slate-300">•</span>
                                          <span className="font-medium text-slate-600 dark:text-slate-300">{visit.type}</span>
                                        </div>
                                      </div>
                                      <div className="flex flex-col items-end gap-2 text-right">
                                        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                          visit.status === 'completed' ? 'bg-green-100 text-green-700' : 
                                          visit.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                          {visit.status?.toUpperCase()}
                                        </div>
                                        {visit.diagnosis && (
                                          <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-3 py-1 rounded-lg text-[11px] font-bold border border-blue-100 dark:border-blue-800">
                                            {visit.diagnosis.name} ({visit.diagnosis.code})
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800 mb-4">
                                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Visit Summary</p>
                                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{visit.summary}</p>
                                    </div>

                                    <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                      <button 
                                        onClick={() => {
                                          setSelectedVisit(visit);
                                          setShowVisitDetail(true);
                                        }}
                                        className="flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-[#1a6b6b] bg-teal-50 rounded-xl hover:bg-teal-100 transition-all cursor-pointer"
                                      >
                                        <ChevronDown size={16} />
                                        View Full Details
                                      </button>
                                      <button 
                                        onClick={() => printVisitReport(visit)}
                                        className="flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all cursor-pointer"
                                      >
                                        <Printer size={16} />
                                        Print Note
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="bg-white/50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800 border-dashed p-10 flex flex-col items-center justify-center text-center">
                               <Info size={48} className="text-slate-200 dark:text-slate-700 mb-2" />
                               <p className="text-slate-400 text-sm italic">No past clinical visits recorded</p>
                            </div>
                          )}
                        </section>
                      </div>
                    </motion.div>
                  )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>


      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed top-6 right-6 z-[150] px-4 py-3 bg-white border border-emerald-200 rounded-xl shadow-lg flex items-center gap-3"
          >
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-500">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-700 leading-none mb-1">Success</p>
              <p className="text-[11px] font-medium text-slate-500">{toast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SHARE CASE MODAL */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm no-print">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Internal Case Sharing</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Secure clinical collaboration</p>
                </div>
                <button 
                  onClick={() => setShowShareModal(false)}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-400"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left: Recipient & Message */}
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Select Consultant</label>
                      <select 
                        value={shareInput.toId}
                        onChange={(e) => setShareInput({ ...shareInput, toId: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#1a6b6b] outline-none font-bold"
                      >
                        <option value="">Select doctor...</option>
                        {doctors.filter(d => d.id !== CURRENT_DOCTOR_ID).map(doc => (
                          <option key={doc.id} value={doc.id}>
                            {doc.name} — {doc.specialty}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Subject</label>
                      <input 
                        type="text" 
                        value={shareInput.subject}
                        onChange={(e) => setShareInput({ ...shareInput, subject: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#1a6b6b] outline-none font-bold"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Message Notes</label>
                      <textarea 
                        value={shareInput.body}
                        onChange={(e) => setShareInput({ ...shareInput, body: e.target.value })}
                        className="w-full min-h-[180px] p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:ring-2 focus:ring-[#1a6b6b] outline-none resize-none leading-relaxed"
                        placeholder="Add specific context for the consultant..."
                      />
                    </div>
                  </div>

                  {/* Right: Section Selection */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Clinical Data to Include</label>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { id: 'vitals', label: 'Vital Signs', icon: <Activity size={16} /> },
                        { id: 'diagnosis', label: 'Medical History', icon: <Stethoscope size={16} /> },
                        { id: 'medications', label: 'Current Medications', icon: <Pill size={16} /> },
                        { id: 'labs', label: 'Recent Lab Results', icon: <FlaskConical size={16} /> },
                        { id: 'imaging', label: 'Imaging Studies', icon: <ImageIcon size={16} /> },
                        { id: 'notes', label: 'Progress Notes', icon: <FileText size={16} /> }
                      ].map((section) => (
                        <button
                          key={section.id}
                          onClick={() => setShareInput({
                            ...shareInput,
                            sections: {
                              ...shareInput.sections,
                              [section.id]: !shareInput.sections[section.id as keyof typeof shareInput.sections]
                            }
                          })}
                          className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                            shareInput.sections[section.id as keyof typeof shareInput.sections]
                              ? 'bg-teal-50 border-teal-200 text-[#1a6b6b]'
                              : 'bg-white border-slate-100 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${shareInput.sections[section.id as keyof typeof shareInput.sections] ? 'bg-white text-[#1a6b6b]' : 'bg-slate-50'}`}>
                              {section.icon}
                            </div>
                            <span className="text-xs font-bold">{section.label}</span>
                          </div>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                            shareInput.sections[section.id as keyof typeof shareInput.sections] ? 'bg-[#155555] border-[#155555]' : 'border-slate-200'
                          }`}>
                            {shareInput.sections[section.id as keyof typeof shareInput.sections] && <Check size={12} className="text-white" />}
                          </div>
                        </button>
                      ))}
                    </div>
                    
                    <div className="p-3 bg-teal-50/50 rounded-xl border border-teal-100 mt-4">
                       <p className="text-[10px] text-teal-700 font-bold leading-relaxed">
                         Note: Sensitive patient identifiers (MRN, Name) will be shared securely via internal messaging.
                       </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 flex gap-3 border-t border-slate-100">
                <button 
                  onClick={() => setShowShareModal(false)}
                  className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-widest rounded-xl hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleInternalShareSend}
                  disabled={!shareInput.toId}
                  className={`flex-1 py-3 font-bold uppercase text-[10px] tracking-widest rounded-xl transition-all flex items-center justify-center gap-2
                    ${!shareInput.toId ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-[#1a6b6b] text-white hover:bg-[#155555]'}`}
                >
                  <Send size={16} />
                  Share Clinical Case
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Email Report Modal */}
      <AnimatePresence>
        {showEmailModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col ${isRTL ? 'text-right' : ''}`}
            >
              <div className={`p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
                <h3 className="font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest flex items-center gap-2">
                  <Mail size={18} className="text-medical-primary" />
                  {isRTL ? 'إرسال التقرير الطبي عبر البريد' : 'Email Medical Report'}
                </h3>
                <button onClick={() => setShowEmailModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <p className="text-sm text-slate-500 mb-4 font-medium">
                  {isRTL ? 'أرسل التقرير الطبي لهذا المريض إلى أخصائي أو قسم.' : 'Send this patient\'s medical report to a specialist or department.'}
                </p>

                <div className="space-y-4">
                  <div className={isRTL ? 'text-right' : ''}>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                      {isRTL ? 'إرسال إلى' : 'Send To'}
                    </label>
                    <select 
                      value={emailDetails.recipient}
                      onChange={(e) => setEmailDetails({...emailDetails, recipient: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-medical-accent/20"
                    >
                      <option value="Cardiology Department">Cardiology Department (cardiology@icdss.med)</option>
                      <option value="Radiology Department">Radiology Department (radiology@icdss.med)</option>
                      <option value="Insurance Provider">Insurance Provider (insurance@icdss.med)</option>
                      <option value="Patient File">Patient File (records@icdss.med)</option>
                      <option value="Other">Other — enter email manually</option>
                    </select>
                  </div>

                  <div className={isRTL ? 'text-right' : ''}>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                      {isRTL ? 'الموضوع' : 'Subject'}
                    </label>
                    <input 
                      type="text"
                      value={emailDetails.subject}
                      onChange={(e) => setEmailDetails({...emailDetails, subject: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-medical-accent/20"
                    />
                  </div>

                  <div className={isRTL ? 'text-right' : ''}>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                      {isRTL ? 'الرسالة (اختياري)' : 'Message (optional)'}
                    </label>
                    <textarea 
                      placeholder="Add notes for the recipient..."
                      value={emailDetails.message}
                      onChange={(e) => setEmailDetails({...emailDetails, message: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-medical-accent/20 min-h-[100px] resize-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                      {isRTL ? 'المرفقات' : 'Attachments'}
                    </label>
                    <div className={`flex flex-wrap gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-700">
                        <FileText size={12} className="text-medical-primary" />
                        Patient Summary
                      </span>
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-700">
                        <Activity size={12} className="text-medical-primary" />
                        Vitals Report
                      </span>
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-700">
                        <Pill size={12} className="text-purple-600" />
                        Medication List
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className={`p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 flex items-center justify-end gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <button 
                  onClick={() => setShowEmailModal(false)}
                  className="px-6 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button 
                  disabled={isEmailSending}
                  onClick={handleEmailSubmit}
                  className="flex items-center gap-2 px-6 py-2 bg-medical-primary hover:bg-medical-hover text-white rounded-xl text-sm font-bold shadow-lg shadow-medical-primary/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isEmailSending ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Activity size={16} />
                    </motion.div>
                  ) : <Mail size={16} />}
                  {isEmailSending ? (isRTL ? 'جاري الإرسال...' : 'SENDING...') : (isRTL ? 'إرسال التقرير' : 'SEND REPORT')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Print Preview Modal */}
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm no-print">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto overflow-x-hidden flex flex-col z-50 no-print"
            >
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 text-center">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-1">Clinical Report Preview</h3>
                <div className="flex items-center justify-center gap-3 text-xs text-slate-500 font-medium">
                  <span>{patient.name}</span>
                  <span className="text-slate-300">|</span>
                  <span>MRN: {patient.mrn}</span>
                  <span className="text-slate-300">|</span>
                  <span>{new Date().toLocaleDateString()}</span>
                </div>
              </div>

              <div id="printable-report" className="flex-1 overflow-y-auto max-h-[45vh] p-4 space-y-8 bg-slate-50 dark:bg-slate-900 border-x-8 border-slate-50/50 dark:border-slate-800/20 rounded-xl">
                <div className="print-only hidden">
                  <div className="text-center border-b-2 border-slate-900 pb-6 mb-8">
                    <h2 className="text-2xl font-bold text-black uppercase">ICDSS Hospital System — Internal Medicine</h2>
                    <p className="text-sm font-bold text-slate-700 mt-1 uppercase tracking-widest">Official Clinical Document</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-8 text-sm">
                    <div><span className="font-bold">Patient:</span> {patient.name}</div>
                    <div><span className="font-bold">MRN:</span> #{patient.mrn}</div>
                    <div><span className="font-bold">Age/Gender:</span> {patient.age}Y / {patient.gender}</div>
                    <div><span className="font-bold">Date:</span> {new Date().toLocaleDateString()}</div>
                  </div>
                </div>

                {/* Demographics */}
                <section className="space-y-3">
                  <h4 className="text-xs font-black text-[#1a6b6b] uppercase tracking-widest border-b border-slate-100 pb-1">Patient Demographics</h4>
                  <div className="grid grid-cols-3 gap-4 text-[11px]">
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Date of Birth</p>
                      <p className="font-bold text-slate-800 dark:text-slate-200">{patient.dob}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Blood Type</p>
                      <p className="font-bold text-red-600">{patient.bloodType}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Insurance</p>
                      <p className="font-bold text-slate-800 dark:text-slate-200 uppercase">{patient.insurance}</p>
                    </div>
                  </div>
                </section>

                {/* Latest Vitals */}
                <section className="space-y-3">
                  <h4 className="text-xs font-black text-[#1a6b6b] uppercase tracking-widest border-b border-slate-100 pb-1">Clinical Vitals</h4>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {patientData.vitals.map((v, idx) => (
                      <div key={`${v.label}-${idx}`} className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl text-center border border-slate-100 dark:border-slate-800">
                        <p className="text-[8px] font-black text-slate-400 uppercase leading-none mb-1">{v.label}</p>
                        <p className="text-[10px] font-bold text-slate-800 dark:text-slate-200">{v.value} {v.unit}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* History & Diagnosis */}
                <section className="space-y-3">
                  <h4 className="text-xs font-black text-[#1a6b6b] uppercase tracking-widest border-b border-slate-100 pb-1">Medical History & Diagnosis</h4>
                  <div className="flex flex-wrap gap-2">
                    {patientData.diagnosis.length > 0 ? patientData.diagnosis.map((d, idx) => (
                      <div key={`${d.code}-${idx}`} className="flex items-center gap-2 bg-teal-50 dark:bg-teal-900/10 px-3 py-1.5 rounded-xl border border-teal-100 dark:border-teal-900/30">
                        <span className="text-[10px] font-black text-[#1a6b6b] bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded shadow-sm">{d.code}</span>
                        <div className="flex flex-col">
                          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{d.name}</span>
                          {d.source === 'Smart Diagnosis' && (
                            <span className="text-[7px] font-black bg-[#1a6b6b] text-white px-1 py-0.5 rounded-full uppercase tracking-tighter w-fit">Smart Diagnosis</span>
                          )}
                        </div>
                      </div>
                    )) : <p className="text-xs italic text-slate-400">No medical history on record.</p>}
                  </div>
                </section>

                {/* Medications */}
                <section className="space-y-3">
                  <h4 className="text-xs font-black text-[#1a6b6b] uppercase tracking-widest border-b border-slate-100 pb-1">Current Medications</h4>
                  <div className="overflow-hidden rounded-xl border border-slate-100 dark:border-slate-800 text-[10px]">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800">
                          <th className="px-3 py-2 font-black text-slate-400 uppercase tracking-tighter">Drug</th>
                          <th className="px-3 py-2 font-black text-slate-400 uppercase tracking-tighter">Dose</th>
                          <th className="px-3 py-2 font-black text-slate-400 uppercase tracking-tighter">Freq</th>
                          <th className="px-3 py-2 font-black text-slate-400 uppercase tracking-tighter">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {patientData.medications.length > 0 ? patientData.medications.map((m, idx) => (
                          <tr key={`${m.name}-${idx}`} className="text-slate-700 dark:text-slate-300">
                            <td className="px-3 py-2 font-bold">{m.name}</td>
                            <td className="px-3 py-2">{m.dosage}</td>
                            <td className="px-3 py-2 italic">{m.frequency}</td>
                            <td className="px-3 py-2">{m.status}</td>
                          </tr>
                        )) : (
                          <tr><td colSpan={4} className="px-3 py-4 text-center italic text-slate-400">No medications on record.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Allergies */}
                <section className="space-y-3">
                  <h4 className="text-xs font-black text-[#1a6b6b] uppercase tracking-widest border-b border-slate-100 pb-1">Allergies</h4>
                  {patientData.allergies.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {patientData.allergies.map((a, idx) => (
                        <span key={idx} className="text-[10px] font-bold text-red-600 bg-red-50 dark:bg-red-900/10 px-3 py-1 rounded-xl border border-red-100 dark:border-red-900/30">
                          {typeof a === 'string' ? a : a.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] font-bold text-green-600 italic">No Known Allergies (NKA)</p>
                  )}
                </section>

                {/* Lab Results */}
                <section className="space-y-3">
                  <h4 className="text-xs font-black text-[#1a6b6b] uppercase tracking-widest border-b border-slate-100 pb-1">Recent Lab Results</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {patientData.labs.length > 0 ? patientData.labs.slice(0, 4).map(l => (
                      <div key={l.id} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                        <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{l.name}</span>
                        <div className="flex flex-col items-end">
                          <span className={`text-[10px] font-black ${l.status === 'critical' ? 'text-red-500' : 'text-slate-800 dark:text-white'}`}>{l.result} {l.unit}</span>
                          <span className="text-[8px] font-bold text-slate-400">{l.date}</span>
                        </div>
                      </div>
                    )) : <p className="text-xs italic text-slate-400 col-span-2">No lab results on record.</p>}
                  </div>
                </section>

                {/* Imaging */}
                <section className="space-y-3">
                  <h4 className="text-xs font-black text-[#1a6b6b] uppercase tracking-widest border-b border-slate-100 pb-1">Recent Imaging</h4>
                  {patientData.imaging.length > 0 ? patientData.imaging.map(img => (
                    <div key={img.id} className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-1">
                      <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-1.5 rounded-lg">
                        <span className="text-[10px] font-bold text-slate-800 dark:text-slate-100">{img.name} — {img.bodyPart}</span>
                        <span className="text-[8px] font-black text-slate-400">{img.date}</span>
                      </div>
                      <p className="text-[9px] text-slate-600 dark:text-slate-400 italic leading-tight">Impression: <span className="font-bold text-slate-800 dark:text-slate-200">{img.impression}</span></p>
                    </div>
                  )) : <p className="text-xs italic text-slate-400">No imaging on record.</p>}
                </section>

                {/* SOAP Notes */}
                <section className="space-y-3">
                  <h4 className="text-xs font-black text-[#1a6b6b] uppercase tracking-widest border-b border-slate-100 pb-1">Recent Progress Note (SOAP)</h4>
                  {patientData.notes.slice(0, 1).map(note => (
                    <div key={note.id} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[10px] bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl">
                      <div className="space-y-1">
                        <p><span className="font-black text-[#1a6b6b]">S:</span> {note.subjective}</p>
                        <p><span className="font-black text-[#1a6b6b]">O:</span> {note.objective}</p>
                      </div>
                      <div className="space-y-1">
                        <p><span className="font-black text-[#1a6b6b]">A:</span> {note.assessment}</p>
                        <p><span className="font-black text-[#1a6b6b]">P:</span> {note.plan}</p>
                      </div>
                    </div>
                  ))}
                </section>

                <div className="pt-8 text-center text-[8px] text-slate-400 border-t border-slate-100 dark:border-slate-800 print-only">
                  <p>Certified Clinical Document • Generated by ICDSS — Internal Medicine CDSS • {new Date().toLocaleString()}</p>
                  <p className="mt-1 lowercase">Document Ref: NHG-{patient.mrn}-{Date.now().toString().slice(-6)}</p>
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-center gap-4 mt-4 pb-2 no-print">
                <button 
                  onClick={handlePrint}
                  className="flex items-center justify-center gap-2 bg-[#1a6b6b] hover:bg-[#155555] text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-lg shadow-teal-700/20 active:scale-95 cursor-pointer w-full sm:w-auto"
                >
                  <Printer size={18} />
                  Print Report
                </button>
                <button 
                  onClick={handleSavePDF}
                  className="flex items-center justify-center gap-2 bg-white border-2 border-[#1a6b6b] text-[#1a6b6b] px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-teal-50 transition-all shadow-sm cursor-pointer w-full sm:w-auto"
                >
                  <FileText size={18} />
                  Save as PDF
                </button>
                <button 
                  onClick={() => setShowReportModal(false)}
                  className="flex items-center justify-center gap-2 bg-slate-100 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition-all shadow-sm cursor-pointer w-full sm:w-auto"
                >
                  <X size={18} />
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* RENDER DYNAMIC MODALS */}
      <AnimatePresence>
        {modalType && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full ${modalType === 'guardLogs' ? 'max-w-3xl' : 'max-w-xl'} max-h-[85vh] overflow-hidden flex flex-col shadow-slate-900/40`}
            >
              <div className={`p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center relative ${isRTL ? 'flex-row-reverse' : ''}`}>
                <h3 className={`text-lg font-bold text-slate-800 text-center w-full`}>
                  {modalType === 'note' && (editingItem ? (isRTL ? 'تعديل ملاحظة' : 'Edit Progress Note') : (isRTL ? 'إضافة ملاحظة' : 'Add Progress Note'))}
                  {modalType === 'medication' && (editingItem ? (isRTL ? 'تعديل دواء' : 'Edit Medication') : (isRTL ? 'طلب دواء جديد' : 'Order New Medication'))}
                  {modalType === 'lab' && (isRTL ? 'طلب فحص مخبري' : 'Order Lab Test')}
                  {modalType === 'imaging' && (isRTL ? 'طلب أشعة' : 'Order Imaging Study')}
                  {modalType === 'history' && (isRTL ? 'إضافة حدث تاريخي' : 'Add History Event')}
                  {modalType === 'condition' && (isRTL ? 'إضافة حالة طبية' : 'Add Medical Condition')}
                  {modalType === 'allergy' && (isRTL ? 'إضافة حساسية' : 'Add Allergy')}
                  {modalType === 'vital' && (isRTL ? 'تعديل العلامات الحيوية' : 'Edit Vital Sign')}
                  {modalType === 'guardLogs' && (isRTL ? 'سجلات الحماية الحرجة' : `Critical Guard Logs — ${patient.name}`)}
                  {typeof modalType === 'object' && modalType?.type === 'imaging_view' && (isRTL ? 'عرض صور الأشعة' : 'Imaging Study Viewer')}
                </h3>
                
                {modalType === 'guardLogs' && (
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-4 w-full">
                    {!isAddingLog ? (
                      <>
                        <button 
                          onClick={() => setIsAddingLog(true)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all text-[#1a6b6b] cursor-pointer"
                        >
                          <Plus size={14} />
                          {isRTL ? 'إضافة سجل' : 'Add Entry'}
                        </button>
                        <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all text-slate-600 cursor-pointer">
                          <Edit size={14} />
                          {isRTL ? 'تعديل' : 'Edit'}
                        </button>
                        <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all text-red-600 cursor-pointer">
                          <Trash2 size={14} />
                          {isRTL ? 'حذف' : 'Delete'}
                        </button>
                        <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all text-slate-600 cursor-pointer">
                          <Copy size={14} />
                          {isRTL ? 'نسخ' : 'Copy'}
                        </button>
                        <button 
                          onClick={exportLogsCSV}
                          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all text-slate-600 cursor-pointer"
                        >
                          <Download size={14} />
                          {isRTL ? 'تصدير' : 'Export CSV'}
                        </button>
                        <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all text-slate-600 cursor-pointer">
                          <Filter size={14} />
                          {isRTL ? 'تصفية' : 'Filter'}
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={() => setIsAddingLog(false)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-xl text-xs font-bold text-slate-600 cursor-pointer"
                      >
                        <X size={14} />
                        {isRTL ? 'إلغاء' : 'Cancel'}
                      </button>
                    )}
                  </div>
                )}

                <button 
                  onClick={() => { setModalType(null); setEditingItem(null); setIsAddingLog(false); }}
                  className="absolute right-6 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer top-6"
                >
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-6">
                {typeof modalType === 'object' && modalType?.type === 'imaging_view' && (
                  <div className="space-y-6">
                    <div className="aspect-video bg-slate-900 rounded-2xl flex items-center justify-center relative overflow-hidden group">
                      <ImageIcon className="text-slate-700 w-24 h-24" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                         <p className="text-white text-sm font-bold">DICOM Viewer Simulated</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-8">
                       <div className="space-y-4">
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Study Name</p>
                             <p className="text-sm font-bold text-slate-800 capitalize">{(modalType as any).data.name} {(modalType as any).data.bodyPart}</p>
                          </div>
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Date performed</p>
                             <p className="text-sm font-bold text-slate-800">{(modalType as any).data.date}</p>
                          </div>
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Radiologist</p>
                             <p className="text-sm font-bold text-slate-800">{(modalType as any).data.radiologist || 'Staff Radiologist'}</p>
                          </div>
                       </div>
                       <div className="space-y-4">
                          <div>
                             <p className="text-[10px] font-black text-medical-primary uppercase tracking-widest mb-1">Findings</p>
                             <p className="text-sm text-slate-600 leading-relaxed">{(modalType as any).data.findings}</p>
                          </div>
                          <div className="p-4 bg-teal-50 border border-teal-100 rounded-xl">
                             <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1">Impression</p>
                             <p className="text-sm font-bold text-teal-800">{(modalType as any).data.impression}</p>
                          </div>
                       </div>
                    </div>
                    
                    <div className="flex justify-end pt-6 border-t font-black">
                       <button 
                         onClick={() => setModalType(null)}
                         className="px-8 py-3 bg-medical-primary text-white rounded-xl text-sm shadow-xl shadow-medical-primary/20 uppercase tracking-widest cursor-pointer hover:bg-medical-hover transition-colors"
                       >
                         CLOSE
                       </button>
                    </div>
                  </div>
                )}
                {modalType === 'guardLogs' && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-2">
                       <p className="text-xs text-slate-500 font-medium italic">
                          {isRTL ? 'تاريخ عمليات فحص الذكاء الاصطناعي لسلامة المريض.' : 'History of AI safety checks performed for patient safety.'}
                       </p>
                       <div className="flex items-center gap-2">
                         <select 
                           value={logFilters.type}
                           onChange={(e) => setLogFilters({...logFilters, type: e.target.value})}
                           className="bg-slate-100 border-none rounded-lg px-2 py-1 text-[10px] font-bold outline-none cursor-pointer"
                         >
                           <option value="All">All Types</option>
                           <option value="Drug Check">Drug Check</option>
                           <option value="Allergy Alert">Allergy Alert</option>
                           <option value="Risk Assessment">Risk Assessment</option>
                         </select>
                         <button 
                           onClick={exportLogsCSV}
                           className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-bold hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
                         >
                           <FileDown size={12} className="text-medical-primary" />
                           {isRTL ? 'تصدير' : 'EXPORT'}
                         </button>
                       </div>
                    </div>
                    
                    <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 font-black uppercase text-[10px]">
                            <th className="p-4 text-left rtl:text-right font-bold tracking-wider">Date/Time</th>
                            <th className="p-4 text-left rtl:text-right font-bold tracking-wider">Event</th>
                            <th className="p-4 text-left rtl:text-right font-bold tracking-wider text-center">Status</th>
                            <th className="p-4 text-left rtl:text-right font-bold tracking-wider text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                          {guardLogs
                            .map((log) => (
                            <tr key={log.id} className="text-slate-600 dark:text-slate-300 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                              <td className="p-4">
                                <div className="font-bold text-slate-800 dark:text-slate-200">{formatDate(log.date)}</div>
                                <div className="text-[10px] opacity-70 flex items-center gap-1 font-medium">
                                  <Clock size={10} />
                                  {log.time}
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[200px] mb-0.5">{log.description}</div>
                                <div className="text-[10px] opacity-70 flex items-center gap-1 font-black uppercase tracking-widest bg-slate-50 dark:bg-slate-800/50 w-fit px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-800">
                                  {log.type}
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="flex justify-center">
                                  <span className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all shadow-sm ${
                                    log.status === 'Safe' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                                    log.status === 'Flagged' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                                    log.status === 'Critical' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-blue-50 text-blue-700 border-blue-100'
                                  }`}>
                                    {log.status === 'Safe' && <CheckCircle size={12} strokeWidth={3} />}
                                    {log.status === 'Flagged' && <AlertTriangle size={12} strokeWidth={3} />}
                                    {log.status === 'Critical' && <XCircle size={12} strokeWidth={3} />}
                                    {log.status === 'Noted' && <Info size={12} strokeWidth={3} />}
                                    {log.status}
                                  </span>
                                </div>
                              </td>
                              <td className="p-4 text-right">
                                <div className="bg-slate-100/50 dark:bg-slate-800/50 rounded-lg p-1 w-fit ml-auto invisible group-hover:visible transition-all">
                                  <span className="text-[9px] font-bold text-slate-400 px-2">{log.clinician}</span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {modalType === 'guardLogs' && isAddingLog && (
                   <form onSubmit={(e) => {
                     e.preventDefault();
                     const formData = new FormData(e.currentTarget);
                     const data = Object.fromEntries(formData.entries());
                     saveItem('guardLogs', data);
                     setIsAddingLog(false);
                   }} className="space-y-6">
                     <div className="grid grid-cols-2 gap-4">
                       <div className="col-span-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Event Type *</label>
                         <select name="type" defaultValue={editingItem?.type || 'Drug Check'} className="w-full bg-slate-50 border p-3 rounded-xl text-sm font-bold" required>
                           <option value="Drug Check">Drug Check</option>
                           <option value="Allergy Alert">Allergy Alert</option>
                           <option value="Risk Assessment">Risk Assessment</option>
                           <option value="Manual Entry">Manual Entry</option>
                         </select>
                       </div>
                       <div className="col-span-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Description *</label>
                         <textarea name="description" defaultValue={editingItem?.description} className="w-full bg-slate-50 border p-3 rounded-xl text-sm min-h-[100px]" required placeholder="Describe the safety event..." />
                       </div>
                       <div>
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Status</label>
                         <select name="status" defaultValue={editingItem?.status || 'Safe'} className="w-full bg-slate-50 border p-3 rounded-xl text-sm">
                           <option value="Safe">Safe</option>
                           <option value="Flagged">Flagged</option>
                           <option value="Critical">Critical</option>
                           <option value="Noted">Noted</option>
                         </select>
                       </div>
                     </div>
                     <div className="flex items-center justify-end gap-3 pt-6 border-t font-black">
                       <button type="button" onClick={() => { setIsAddingLog(false); setEditingItem(null); }} className="px-6 py-2 text-xs text-slate-500 hover:bg-slate-100 rounded-xl transition-colors uppercase tracking-widest">Back to List</button>
                       <button type="submit" className="px-8 py-2.5 bg-medical-primary text-white rounded-xl text-xs shadow-lg shadow-medical-primary/20 uppercase tracking-widest">{editingItem ? 'Update Entry' : 'Add Entry'}</button>
                     </div>
                   </form>
                 )}

         {modalType === 'vital' && tempVital && (
           <div className="space-y-6">
             <div className={isRTL ? 'text-right' : ''}>
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">{tempVital.label}</label>
               
               {tempVital.label === 'Blood Pressure' || tempVital.label === 'BP' ? (
                 <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <label className="text-xs font-bold text-slate-400">Systolic (mmHg)</label>
                     <input 
                       type="number"
                       min="50"
                       max="300"
                       step="1"
                       autoFocus
                       value={tempVital.sys || tempVital.value.split('/')[0]}
                       onChange={(e) => {
                         const val = e.target.value;
                         const newBP = `${val || '0'}/${tempVital.dia || tempVital.value.split('/')[1] || '0'}`;
                         setTempVital({...tempVital, sys: val, value: newBP});
                       }}
                       className={`w-full bg-slate-50 dark:bg-slate-800 border-2 p-4 rounded-2xl text-2xl font-black text-slate-800 dark:text-white focus:outline-none transition-colors text-center ${
                         calculateVitalStatus('BP', `${tempVital.sys || tempVital.value.split('/')[0]}/${tempVital.dia || tempVital.value.split('/')[1]}`) === 'critical' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-slate-100 dark:border-slate-800'
                       }`}
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold text-slate-400">Diastolic (mmHg)</label>
                     <input 
                       type="number"
                       min="20"
                       max="200"
                       step="1"
                       value={tempVital.dia || tempVital.value.split('/')[1]}
                       onChange={(e) => {
                         const val = e.target.value;
                         const newBP = `${tempVital.sys || tempVital.value.split('/')[0] || '0'}/${val || '0'}`;
                         setTempVital({...tempVital, dia: val, value: newBP});
                       }}
                       className={`w-full bg-slate-50 dark:bg-slate-800 border-2 p-4 rounded-2xl text-2xl font-black text-slate-800 dark:text-white focus:outline-none transition-colors text-center ${
                         calculateVitalStatus('BP', `${tempVital.sys || tempVital.value.split('/')[0]}/${tempVital.dia || tempVital.value.split('/')[1]}`) === 'critical' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-slate-100 dark:border-slate-800'
                       }`}
                     />
                   </div>
                 </div>
               ) : (
                 <div className="space-y-2">
                   <input 
                     type="number"
                     min={tempVital.label === 'Temperature' ? "30.0" : tempVital.label === 'Heart Rate' ? "20" : tempVital.label === 'O2 Saturation' ? "40" : tempVital.label.includes('Respiration') ? "5" : "0"}
                     max={tempVital.label === 'Temperature' ? "45.0" : tempVital.label === 'Heart Rate' ? "300" : tempVital.label === 'O2 Saturation' ? "100" : tempVital.label.includes('Respiration') ? "60" : "10"}
                     step={tempVital.label === 'Temperature' ? "0.1" : "1"}
                     autoFocus
                     value={tempVital.value}
                     onChange={(e) => setTempVital({...tempVital, value: e.target.value})}
                     className={`w-full bg-slate-50 dark:bg-slate-800 border-2 p-4 rounded-2xl text-2xl font-black text-slate-800 dark:text-white focus:outline-none transition-colors text-center ${
                       calculateVitalStatus(tempVital.label, tempVital.value) === 'critical' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-slate-100 dark:border-slate-800'
                     }`}
                   />
                   <div className="flex justify-center gap-1 text-[10px] font-bold text-slate-400">
                     {tempVital.label === 'Temperature' ? 'Range: 30.0 - 45.0 °C' : 
                      tempVital.label === 'Heart Rate' ? 'Range: 20 - 300 bpm' :
                      tempVital.label === 'O2 Saturation' ? 'Range: 40 - 100 %' :
                      tempVital.label.includes('Respiration') ? 'Range: 5 - 60 /min' : 'Range: 0 - 10'}
                   </div>
                 </div>
               )}
             </div>
           </div>
         )}

                {(modalType === 'note' || modalType === 'medication' || modalType === 'lab' || modalType === 'imaging' || modalType === 'history' || modalType === 'condition' || modalType === 'allergy') && (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const data: any = Object.fromEntries(formData.entries());
                    
                    if (modalType === 'note') saveItem('notes', data);
                    else if (modalType === 'medication') saveItem('medications', data);
                    else if (modalType === 'lab') saveItem('labs', data);
                    else if (modalType === 'imaging') saveItem('imaging', data);
                    else if (modalType === 'history') saveItem('timeline', data);
                    else if (modalType === 'condition') saveItem('diagnosis', data);
                    else if (modalType === 'allergy') saveItem('allergies', data);
                  }} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {modalType === 'note' && (
                        <>
                          <div className="md:col-span-2">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Subjective (S) *</label>
                             <textarea name="subjective" defaultValue={editingItem?.subjective} className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 p-3 rounded-xl min-h-[100px] text-sm focus:border-medical-primary outline-none transition-colors" required placeholder="Patient reports..." />
                          </div>
                          <div className="md:col-span-2">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Objective (O) *</label>
                             <textarea name="objective" defaultValue={editingItem?.objective} className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 p-3 rounded-xl min-h-[100px] text-sm focus:border-medical-primary outline-none transition-colors" required placeholder="Observations, vitals, exam results..." />
                          </div>
                          <div className="md:col-span-2">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Assessment (A) *</label>
                             <input type="text" name="assessment" list="condition-list" defaultValue={editingItem?.assessment} className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 p-3 rounded-xl text-sm focus:border-medical-primary outline-none transition-colors" required placeholder="Diagnosis and clinical reasoning..." />
                          </div>
                          <div className="md:col-span-2">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Plan (P) *</label>
                             <textarea name="plan" defaultValue={editingItem?.plan} className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 p-3 rounded-xl min-h-[100px] text-sm focus:border-medical-primary outline-none transition-colors" required placeholder="Medications, follow-up, tests..." />
                          </div>
                        </>
                      )}
                      {modalType === 'medication' && (
                        <>
                          <div className="md:col-span-2">
                            <SearchField 
                              label={t.drugName} 
                              name="name" 
                              placeholder="Select or type drug name" 
                              options={autocompleteOptions.drugs} 
                              defaultValue={editingItem?.name} 
                              required 
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{t.dose}</label>
                            <div className="relative">
                              <input 
                                type="text" 
                                name="dosage" 
                                defaultValue={editingItem?.dosage} 
                                className="w-full bg-slate-50 dark:bg-slate-800 border p-3 rounded-xl text-sm outline-none focus:border-medical-primary transition-colors font-bold" 
                                required 
                                placeholder="e.g., 500mg, 10mg"
                                list="dose-suggestions"
                              />
                              <datalist id="dose-suggestions">
                                <option value="Metformin: 500mg" />
                                <option value="Lisinopril: 10mg" />
                                <option value="Atorvastatin: 40mg" />
                                <option value="Aspirin: 81mg" />
                                <option value="Omeprazole: 20mg" />
                              </datalist>
                            </div>
                          </div>
                          <div className="relative">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{t.frequency}</label>
                            <div className="relative">
                              <select name="frequency" defaultValue={editingItem?.frequency || 'Once Daily (QD)'} className="w-full bg-slate-50 dark:bg-slate-800 border p-3 rounded-xl text-sm outline-none focus:border-medical-primary transition-colors font-bold appearance-none">
                                {autocompleteOptions.frequencies.map(f => <option key={f} value={f}>{f}</option>)}
                              </select>
                              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{isRTL ? 'المسار' : 'Route'}</label>
                            <div className="relative">
                              <select name="route" defaultValue={editingItem?.route || 'Oral (PO)'} className="w-full bg-slate-50 dark:bg-slate-800 border p-3 rounded-xl text-sm outline-none focus:border-medical-primary transition-colors font-bold appearance-none">
                                {autocompleteOptions.routes.map(r => <option key={r} value={r}>{r}</option>)}
                              </select>
                              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                            </div>
                          </div>
                          <div>
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{isRTL ? 'الحالة' : 'Status'}</label>
                             <div className="relative">
                              <select name="status" defaultValue={editingItem?.status || 'Active'} className="w-full bg-slate-50 dark:bg-slate-800 border p-3 rounded-xl text-sm outline-none focus:border-medical-primary transition-colors font-bold appearance-none">
                                <option value="Active">Active</option>
                                <option value="Discontinued">Discontinued</option>
                              </select>
                              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                             </div>
                          </div>
                        </>
                      )}
                      {modalType === 'lab' && (
                        <>
                          <div className="md:col-span-2">
                            <SearchField 
                              label="Test Name *" 
                              name="name" 
                              placeholder="Type to search (e.g. CBC)..." 
                              options={autocompleteOptions.labs.map(l => l.name)} 
                              required 
                              onSelect={(val) => {
                                const test = autocompleteOptions.labs.find(l => l.name === val);
                                if (test) {
                                  const form = document.querySelector('form');
                                  if (form) {
                                    (form.elements.namedItem('unit') as HTMLInputElement).value = test.unit;
                                    (form.elements.namedItem('range') as HTMLInputElement).value = test.range;
                                  }
                                }
                              }}
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Result Value *</label>
                            <input type="number" step="0.1" name="result" className="w-full bg-slate-100 border-2 border-medical-primary p-3 rounded-xl text-lg font-black outline-none focus:bg-white" required autoFocus />
                          </div>
                          <div className="grid grid-cols-2 gap-2 md:col-span-1">
                            <div>
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Unit</label>
                              <input 
                                type="text" 
                                name="unit" 
                                readOnly
                                tabIndex={-1}
                                className="w-full bg-slate-100 border p-3 rounded-xl text-sm font-bold text-slate-400 cursor-not-allowed outline-none" 
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Normal Range</label>
                              <input 
                                type="text" 
                                name="range" 
                                readOnly
                                tabIndex={-1}
                                className="w-full bg-slate-100 border p-3 rounded-xl text-sm font-bold text-slate-400 cursor-not-allowed outline-none" 
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Test Date</label>
                            <input type="date" name="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full bg-slate-50 border p-3 rounded-xl text-sm font-bold" />
                          </div>
                          <div className="md:col-span-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Observation Notes</label>
                            <textarea name="notes" className="w-full bg-slate-50 border p-3 rounded-xl text-sm min-h-[60px]" placeholder="Any specific findings..." />
                          </div>
                        </>
                      )}
                      {modalType === 'condition' && (
                        <div className="md:col-span-2 space-y-4">
                          <div className="md:col-span-2">
                            <SearchField 
                              label="Condition Name *" 
                              name="name" 
                              placeholder="Search by name (e.g. Diabetes)..." 
                              options={autocompleteOptions.conditions} 
                              required 
                              icon={Stethoscope}
                              onSelect={(val) => {
                                const form = document.querySelector('form');
                                if (form) {
                                  const code = icd10Map[val];
                                  if (code) {
                                    (form.elements.namedItem('code') as HTMLInputElement).value = code;
                                  }
                                }
                              }}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">ICD-10 Code *</label>
                              <input 
                                type="text" 
                                name="code" 
                                readOnly
                                tabIndex={-1}
                                className="w-full bg-slate-100 border-2 border-slate-200 p-3 rounded-xl uppercase text-sm font-black text-slate-500 cursor-not-allowed outline-none" 
                                required 
                                placeholder="Auto-filled" 
                              />
                            </div>
                            <div>
                               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Diagnosis Date</label>
                               <input type="date" name="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full bg-slate-50 border-2 border-slate-100 p-3 rounded-xl text-sm focus:border-medical-primary outline-none" />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <div>
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Status</label>
                              <div className="relative">
                                <select 
                                  name="status" 
                                  value={newCondStatus}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setNewCondStatus(val);
                                    if (val === 'Recovered') {
                                      setNewCondRecoveryPercent(100);
                                    } else if (val === 'Managed') {
                                      setNewCondRecoveryPercent(50);
                                    } else {
                                      setNewCondRecoveryPercent(0);
                                    }
                                  }}
                                  className="w-full bg-slate-50 border-2 border-slate-100 p-3 rounded-xl text-sm appearance-none outline-none focus:border-medical-primary font-bold"
                                >
                                  <option value="Active">Active</option>
                                  <option value="Managed">Managed</option>
                                  <option value="Recovered">Recovered</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                              </div>
                            </div>
                            
                            <div>
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex justify-between mb-1">
                                <span>Recovery Percentage</span>
                                <span className="font-bold text-slate-705 dark:text-slate-300">{newCondRecoveryPercent}%</span>
                              </label>
                              <div className="flex items-center gap-2 py-3.5">
                                <input 
                                  type="range" 
                                  name="recoveryPercent" 
                                  min="0" 
                                  max="100" 
                                  value={newCondRecoveryPercent}
                                  onChange={(e) => setNewCondRecoveryPercent(parseInt(e.target.value, 10))}
                                  className="w-full accent-medical-primary h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                />
                              </div>
                            </div>
                          </div>

                          {newCondStatus === 'Recovered' && (
                            <div className="animate-in fade-in slide-in-from-top-1">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Recovery Date *</label>
                              <input 
                                type="date" 
                                name="recoveryDate" 
                                required={newCondStatus === 'Recovered'}
                                defaultValue={new Date().toISOString().split('T')[0]} 
                                className="w-full bg-slate-50 border-2 border-slate-100 p-3 rounded-xl text-sm focus:border-medical-primary outline-none font-bold" 
                              />
                            </div>
                          )}

                          <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Clinician</label>
                            <div className="relative">
                              <select name="clinician" className="w-full bg-slate-50 border-2 border-slate-100 p-3 rounded-xl text-sm appearance-none outline-none focus:border-medical-primary">
                                <option value="Dr. Ahmed Ali">Dr. Ahmed Ali</option>
                                <option value="Dr. Sarah Johnson">Dr. Sarah Johnson</option>
                                <option value="Dr. Michael Chen">Dr. Michael Chen</option>
                              </select>
                              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                            </div>
                          </div>
                        </div>
                      )}
                      {modalType === 'allergy' && (
                        <div className="md:col-span-2 space-y-4">
                          <div>
                            <SearchField 
                              label="Allergy / Substance Name" 
                              name="name" 
                              placeholder="Select or type allergy" 
                              options={autocompleteOptions.allergies} 
                              required 
                            />
                          </div>
                          <div>
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Severity</label>
                             <select name="severity" className="w-full bg-slate-50 dark:bg-slate-800 border p-3 rounded-xl text-sm">
                               <option value="mild">Mild</option>
                               <option value="moderate">Moderate</option>
                               <option value="severe">Severe / Anaphylactic</option>
                             </select>
                          </div>
                        </div>
                      )}
                      {modalType === 'history' && (
                         <div className="md:col-span-2 space-y-4">
                           <div className="grid grid-cols-2 gap-4">
                             <div>
                               <SearchField 
                                 label="Event Type *" 
                                 name="type" 
                                 placeholder="Select event type" 
                                 options={['Surgery', 'Hospitalization', 'Trauma', 'Condition Onset', 'Other']} 
                                 required 
                                 defaultValue={editingItem?.type}
                               />
                             </div>
                             <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Event Date *</label>
                                <input type="date" name="date" defaultValue={editingItem?.date || new Date().toISOString().split('T')[0]} className="w-full bg-slate-50 border p-3 rounded-xl text-sm" required />
                             </div>
                           </div>
                           <div>
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Description *</label>
                             <textarea name="description" defaultValue={editingItem?.description} className="w-full bg-slate-50 border p-3 rounded-xl text-sm min-h-[80px]" required placeholder="Provide clinical details of the event..." />
                           </div>
                           <div className="grid grid-cols-2 gap-4">
                             <div>
                               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">ICD-10 Code</label>
                               <input type="text" name="code" defaultValue={editingItem?.code} className="w-full bg-slate-50 border p-3 rounded-xl text-sm uppercase font-bold" placeholder="Optional" />
                             </div>
                             <div>
                               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Clinician</label>
                               <input type="text" name="clinician" defaultValue={editingItem?.clinician || 'Dr. Ahmed Ali'} className="w-full bg-slate-50 border p-3 rounded-xl text-sm" />
                             </div>
                           </div>
                         </div>
                      )}
                      {modalType === 'imaging' && (
                        <div className="md:col-span-2 space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <SearchField 
                              label="Study Type *" 
                              name="name" 
                              placeholder="e.g. MRI, CT..." 
                              options={autocompleteOptions.imaging} 
                              required 
                              defaultValue={editingItem?.name}
                            />
                            <SearchField 
                              label="Body Part *" 
                              name="bodyPart" 
                              placeholder="e.g. Chest" 
                              options={autocompleteOptions.bodyParts} 
                              required 
                              defaultValue={editingItem?.bodyPart}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Study Date</label>
                              <input type="date" name="date" defaultValue={editingItem?.date || new Date().toISOString().split('T')[0]} className="w-full bg-slate-50 border p-3 rounded-xl text-sm" required />
                            </div>
                            <div>
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Radiologist</label>
                              <input type="text" name="radiologist" defaultValue={editingItem?.radiologist} className="w-full bg-slate-50 border p-3 rounded-xl text-sm" placeholder="Dr. Radiologist Name" />
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Findings / Report Summary</label>
                            <textarea name="findings" defaultValue={editingItem?.findings} className="w-full bg-slate-50 border p-3 rounded-xl text-sm min-h-[80px]" placeholder="Detailed description of results..." />
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Impression (Conclusion)</label>
                            <textarea name="impression" defaultValue={editingItem?.impression} className="w-full bg-teal-50 border-2 border-teal-100 p-3 rounded-xl text-sm font-black text-teal-800 min-h-[60px]" placeholder="Final diagnostic takeaway..." />
                          </div>
                          <div>
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Attachments</label>
                             <div className="flex items-center gap-4">
                               <label className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-medical-primary rounded-xl text-sm font-bold transition-all cursor-pointer group">
                                 <Paperclip className="text-slate-400 group-hover:text-medical-primary" size={16} />
                                 <span className="text-slate-600 dark:text-slate-300">Attach File (IMG/PDF/DICOM)</span>
                                 <input 
                                   type="file" 
                                   className="hidden" 
                                   accept=".jpg,.jpeg,.png,.pdf,.dicom" 
                                   onChange={(e) => {
                                     if (e.target.files?.[0]) {
                                       setToast({ message: `File "${e.target.files[0].name}" attached successfully`, type: 'success' });
                                     }
                                   }}
                                 />
                               </label>
                               <p className="text-[10px] text-slate-400 uppercase font-black">Supports: .JPG, .PNG, .PDF</p>
                             </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className={`mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <button 
                        type="button"
                        onClick={() => { setModalType(null); setEditingItem(null); }}
                        className="px-6 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                      <button 
                        type="submit"
                        className="px-6 py-2 bg-medical-primary hover:bg-medical-hover text-white rounded-xl text-sm font-bold shadow-lg shadow-medical-primary/20 transition-all transform active:scale-95 cursor-pointer"
                      >
                        {modalType === 'note' && (isRTL ? 'حفظ الملاحظة' : 'SAVE PROGRESS NOTE')}
                        {modalType === 'medication' && (isRTL ? 'حفظ الدواء' : 'SAVE MEDICATION')}
                        {modalType === 'lab' && (isRTL ? 'حفظ النتيجة' : 'SAVE LAB RESULT')}
                        {modalType === 'imaging' && (isRTL ? 'حفظ الدراسة' : 'SAVE IMAGING STUDY')}
                        {modalType === 'history' && (isRTL ? 'حفظ الحدث' : 'SAVE EVENT')}
                        {modalType === 'condition' && (isRTL ? 'حفظ الحالة' : 'SAVE CONDITION')}
                        {modalType === 'allergy' && (isRTL ? 'حفظ الحساسية' : 'SAVE ALLERGY')}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Action for Guard Logs and Vitals */}
              {modalType === 'guardLogs' && (
                <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 flex justify-end">
                  <button 
                    onClick={() => setModalType(null)}
                    className="px-6 py-3 bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    {t.close}
                  </button>
                </div>
              )}
              
              {modalType === 'vital' && tempVital && (
                <div className={`p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 flex items-center justify-end gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <button 
                    onClick={() => { setModalType(null); setTempVital(null); }}
                    className="px-6 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button 
                    onClick={() => handleVitalUpdate(tempVital.label, tempVital.value)}
                    className="px-6 py-2 bg-medical-primary hover:bg-medical-hover text-white rounded-xl text-sm font-bold shadow-lg shadow-medical-primary/20 cursor-pointer"
                  >
                    {isRTL ? 'تحديث' : 'UPDATE'}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Appointment Modal */}
      <AnimatePresence>
        {showAppointmentModal && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowAppointmentModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-[#1a6b6b] p-6 text-white flex items-center justify-between sticky top-0 z-10">
                <div>
                  <h3 className="text-lg font-bold">{reschedulingAppointment ? 'Reschedule' : 'Schedule'} Appointment</h3>
                  <p className="text-teal-100 text-xs mt-1">{patient.name} — #{patient.mrn}</p>
                </div>
                <button 
                  onClick={() => setShowAppointmentModal(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const docId = fd.get('doctorId') as string;
                  const doc = doctors.find(d => d.id === docId);
                  handleScheduleAppointment({
                    date: fd.get('date'),
                    time: fd.get('time'),
                    type: fd.get('type'),
                    department: fd.get('department'),
                    doctorName: doc?.name || 'Dr. Sarah Ahmed',
                    doctorId: docId,
                    notes: fd.get('notes'),
                  });
                }}
                className="p-6 space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</label>
                    <input 
                      required 
                      type="date" 
                      name="date"
                      defaultValue={reschedulingAppointment?.date || new Date().toISOString().split('T')[0]}
                      className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none focus:border-[#1a6b6b] transition-colors dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Time</label>
                    <input 
                      required 
                      type="time" 
                      name="time"
                      defaultValue={reschedulingAppointment?.time || ""}
                      className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none focus:border-[#1a6b6b] transition-colors dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visit Type</label>
                  <select 
                    name="type" 
                    required
                    defaultValue={reschedulingAppointment?.type || "Routine Check-up"}
                    className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none focus:border-[#1a6b6b] transition-colors dark:text-white"
                  >
                    <option value="Routine Check-up">Routine Check-up</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Emergency Visit">Emergency Visit</option>
                    <option value="Consultation">Consultation</option>
                    <option value="Procedure">Procedure</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</label>
                  <select 
                    name="department" 
                    required
                    defaultValue={reschedulingAppointment?.department || "Internal Medicine"}
                    className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none focus:border-[#1a6b6b] transition-colors dark:text-white"
                  >
                    <option value="Internal Medicine">Internal Medicine</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Pulmonology">Pulmonology</option>
                    <option value="Gastroenterology">Gastroenterology</option>
                    <option value="Nephrology">Nephrology</option>
                    <option value="Endocrinology">Endocrinology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Rheumatology">Rheumatology</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Doctor</label>
                  <select 
                    name="doctorId" 
                    required
                    defaultValue={reschedulingAppointment?.doctorId || (doctors.length > 0 ? doctors[0].id : '')}
                    className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none focus:border-[#1a6b6b] transition-colors dark:text-white"
                  >
                    {doctors.map(doc => (
                      <option key={doc.id} value={doc.id}>{doc.name} — {doc.specialty}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Notes (Optional)</label>
                  <textarea 
                    name="notes"
                    defaultValue={reschedulingAppointment?.notes || ""}
                    placeholder="Reason for visit or special instructions..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none focus:border-[#1a6b6b] transition-colors h-24 resize-none dark:text-white"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowAppointmentModal(false)}
                    className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-2 px-4 py-3 bg-[#1a6b6b] text-white rounded-xl font-bold text-sm hover:bg-[#155555] shadow-lg shadow-teal-900/20 transition-colors cursor-pointer"
                  >
                    {reschedulingAppointment ? 'Update' : 'Schedule'} Appointment
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VISIT DETAILS MODAL */}
      <AnimatePresence>
        {showVisitDetail && selectedVisit && (
          <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm no-print">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="bg-teal-600 p-5 text-white flex items-center justify-between shrink-0">
                <div>
                  <h3 className="text-xl font-bold">Visit Details — {selectedVisit.date}, {selectedVisit.time}</h3>
                  <p className="text-teal-100 text-sm">{patient.name} — {selectedVisit.type}</p>
                </div>
                <button 
                  onClick={() => setShowVisitDetail(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto space-y-6 bg-slate-50 dark:bg-slate-900/50">
                
                {/* Chief Complaint */}
                <section>
                  <div className="flex items-center gap-2 mb-3 border-b border-teal-100 dark:border-teal-900/50 pb-2">
                    <MessageSquare className="text-red-500" size={18} />
                    <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 uppercase">Chief Complaint</h4>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                      {selectedVisit.type?.toLowerCase().includes('emergency') 
                        ? 'Acute chest pain radiating to left arm, associated with diaphoresis, nausea, dyspnea. Duration: 2 hours | Severity: 8/10'
                        : selectedVisit.summary}
                    </p>
                  </div>
                </section>

                {/* Vitals */}
                <section>
                  <div className="flex items-center gap-2 mb-3 border-b border-teal-100 dark:border-teal-900/50 pb-2">
                    <Heart className="text-red-500" size={18} />
                    <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 uppercase">Vital Signs</h4>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">BP</p>
                        <p className="text-slate-800 dark:text-slate-200 font-bold">142/88 mmHg <span className="text-red-500 ml-1 font-bold">!</span></p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">HR</p>
                        <p className="text-slate-800 dark:text-slate-200 font-bold">88 bpm</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">O2 Sat</p>
                        <p className="text-slate-800 dark:text-slate-200 font-bold">97%</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Temp</p>
                        <p className="text-slate-800 dark:text-slate-200 font-bold">37.2°C</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">RR</p>
                        <p className="text-slate-800 dark:text-slate-200 font-bold">18/min</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Pain</p>
                        <p className="text-slate-800 dark:text-slate-200 font-bold">7/10</p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Lab Results */}
                <section>
                  <div className="flex items-center gap-2 mb-3 border-b border-teal-100 dark:border-teal-900/50 pb-2">
                    <FlaskConical className="text-purple-500" size={18} />
                    <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 uppercase">Lab Results</h4>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                    {selectedVisit.type?.toLowerCase().includes('routine') ? (
                      <p className="text-sm text-slate-400 italic">No labs ordered during this visit</p>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                           <span className="font-medium text-slate-700 dark:text-slate-300">Troponin I</span>
                           <span className="font-bold text-red-600">0.8 ng/mL HIGH</span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-t border-slate-50 dark:border-slate-800 pt-2">
                           <span className="font-medium text-slate-700 dark:text-slate-300">CK-MB</span>
                           <span className="font-bold text-red-600">12 ng/mL HIGH</span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-t border-slate-50 dark:border-slate-800 pt-2">
                           <span className="font-medium text-slate-700 dark:text-slate-300">ECG</span>
                           <span className="font-bold text-red-600">ST depression in V1-V4</span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-t border-slate-50 dark:border-slate-800 pt-2">
                           <span className="font-medium text-slate-700 dark:text-slate-300">CBC (WBC)</span>
                           <span className="font-bold text-red-600">11.2 (High)</span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-t border-slate-50 dark:border-slate-800 pt-2 text-slate-500">
                           <span className="font-medium">Hb / Plt</span>
                           <span className="font-bold text-green-600">13.5 / 245 (Normal)</span>
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                {/* Imaging */}
                <section>
                  <div className="flex items-center gap-2 mb-3 border-b border-teal-100 dark:border-teal-900/50 pb-2">
                    <ImageIcon className="text-blue-500" size={18} />
                    <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 uppercase">Imaging</h4>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                    <div className="space-y-3">
                       <div className="text-sm">
                         <p className="font-bold text-slate-800 dark:text-slate-200">Chest X-Ray</p>
                         <p className="text-slate-600 dark:text-slate-400">Clear lung fields, no effusion</p>
                       </div>
                       <div className="text-sm border-t border-slate-50 dark:border-slate-800 pt-3">
                         <p className="font-bold text-slate-800 dark:text-slate-200">Echo</p>
                         <p className="text-slate-600 dark:text-slate-400">EF 55%, no wall motion abnormalities</p>
                       </div>
                    </div>
                  </div>
                </section>

                {/* Medications Given */}
                <section>
                  <div className="flex items-center gap-2 mb-3 border-b border-teal-100 dark:border-teal-900/50 pb-2">
                    <Pill className="text-amber-500" size={18} />
                    <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 uppercase">Medications Given</h4>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                    <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                       <div className="flex items-center gap-2">
                         <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                         <span>Aspirin 324mg PO STAT</span>
                       </div>
                       <div className="flex items-center gap-2">
                         <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                         <span>Nitroglycerin 0.4mg SL</span>
                       </div>
                       <div className="flex items-center gap-2">
                         <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                         <span>Morphine 2mg IV</span>
                       </div>
                    </div>
                  </div>
                </section>

                {/* Assessment */}
                <section>
                  <div className="flex items-center gap-2 mb-3 border-b border-teal-100 dark:border-teal-900/50 pb-2">
                    <Clipboard className="text-teal-500" size={18} />
                    <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 uppercase">Assessment</h4>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">Acute Coronary Syndrome (I24.9)</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Rule out: STEMI, NSTEMI, Unstable Angina</p>
                  </div>
                </section>

                {/* Plan */}
                <section>
                  <div className="flex items-center gap-2 mb-3 border-b border-teal-100 dark:border-teal-900/50 pb-2">
                    <ListChecks className="text-green-500" size={18} />
                    <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 uppercase">Plan</h4>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                    <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                      <li className="flex items-start gap-2">
                        <span className="font-bold text-teal-600">1.</span> Admit for observation
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-bold text-teal-600">2.</span> Serial Troponin q3h
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-bold text-teal-600">3.</span> Cardiology consult
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-bold text-teal-600">4.</span> Continue Aspirin, start Enoxaparin
                      </li>
                    </ul>
                  </div>
                </section>

                {/* Footer / Attending */}
                <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                     <div className="w-8 h-8 rounded-full bg-teal-50 flex items-center justify-center">
                       <UserIcon size={16} className="text-teal-600" />
                     </div>
                     <div>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter leading-none">Attending Clinician</p>
                       <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{selectedVisit.doctor || 'Dr. Sarah Ahmed'}</p>
                     </div>
                   </div>
                </div>
              </div>

              {/* Modal Footer (Buttons) */}
              <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-800 flex gap-3 shrink-0">
                <button 
                   onClick={() => printVisitReport(selectedVisit)}
                   className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#1a6b6b] hover:bg-[#155555] text-white rounded-xl font-bold text-sm transition-all shadow-md cursor-pointer"
                >
                  <Printer size={18} />
                  Print Report
                </button>
                <button 
                  onClick={() => setShowVisitDetail(false)}
                  className="flex-1 py-3 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all cursor-pointer"
                >
                   Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {deleteConfirmation?.show && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={32} className="text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                {isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
                {isRTL ? `هل أنت متأكد أنك تريد حذف "${deleteConfirmation.label}"؟ لا يمكن التراجع عن هذا الإجراء.` : `Are you sure you want to delete "${deleteConfirmation.label}"? This action cannot be undone.`}
              </p>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setDeleteConfirmation(null)}
                  className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button 
                  onClick={executeDelete}
                  className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 shadow-lg shadow-red-600/20 transition-all active:scale-95 cursor-pointer"
                >
                  {isRTL ? 'حذف' : 'DELETE'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VIEW SINGLE LAB DETAIL MODAL */}
      <AnimatePresence>
        {selectedViewLab && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/10">
                <div className="flex items-center gap-2">
                  <FlaskConical className="text-medical-primary" size={20} />
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider leading-none">
                    {selectedViewLab.name}
                  </h3>
                </div>
                <button 
                  onClick={() => setSelectedViewLab(null)}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Result Value</p>
                    <p className="text-lg font-black text-slate-800 dark:text-slate-100 leading-none">
                      {selectedViewLab.result} <span className="text-xs font-bold text-slate-400 uppercase">{selectedViewLab.unit}</span>
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Normal Reference Range</p>
                    <p className="text-sm font-bold text-slate-500">{selectedViewLab.range}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Test Status</p>
                    <span className={`px-2 py-0.5 mt-1 rounded-full text-[9px] font-black uppercase border shrink-0 inline-flex items-center gap-1 ${
                      selectedViewLab.status === 'critical' ? 'bg-red-50 text-red-700 border-red-100' : 
                      selectedViewLab.status === 'caution' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        selectedViewLab.status === 'critical' ? 'bg-red-600' : 
                        selectedViewLab.status === 'caution' ? 'bg-amber-600' : 'bg-emerald-600'
                      }`} />
                      {selectedViewLab.status}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Date of Test</p>
                    <p className="text-xs font-black text-slate-700 dark:text-slate-300 mt-1 uppercase">{formatDate(selectedViewLab.date)}</p>
                  </div>
                </div>

                {selectedViewLab.notes && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Clinician Notes</p>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 italic">"{selectedViewLab.notes}"</p>
                  </div>
                )}
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button 
                  onClick={() => setSelectedViewLab(null)}
                  className="px-6 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-xs uppercase tracking-wider cursor-pointer transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DIAGNOSTIC ARCHIVES MODAL */}
      <AnimatePresence>
        {showAllLabArchive && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/10">
                <div className="flex items-center gap-2">
                  <Database className="text-medical-primary" size={20} />
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest leading-none">
                    {isRTL ? 'الأرشيف التشخيصي الكامل للمختبر' : 'Full Diagnostic Archives'}
                  </h3>
                </div>
                <button 
                  onClick={() => setShowAllLabArchive(false)}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[60vh]">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 text-left">
                      <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                      <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Test</th>
                      <th className="px-4 py-3 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Result</th>
                      <th className="px-4 py-3 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Normal Range</th>
                      <th className="px-4 py-3 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Trend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {[...patientData.labs]
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((lab) => {
                        // Inline trend indicator calculation
                        const sameTests = patientData.labs
                          .filter((l) => l.name === lab.name)
                          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                        
                        const currentIndex = sameTests.findIndex((l) => l.id === lab.id);
                        let trend = '→';
                        if (currentIndex > 0) {
                          const prevLab = sameTests[currentIndex - 1];
                          const currVal = parseFloat(lab.result);
                          const prevVal = parseFloat(prevLab.result);
                          if (!isNaN(currVal) && !isNaN(prevVal)) {
                            if (currVal > prevVal) trend = '↑';
                            else if (currVal < prevVal) trend = '↓';
                          }
                        }

                        return (
                          <tr key={`archive-${lab.id}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                            <td className="px-4 py-3 text-xs font-bold text-slate-500 uppercase">{formatDate(lab.date)}</td>
                            <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">{lab.name}</td>
                            <td className="px-4 py-3 text-center">
                              <span className="text-sm font-black text-slate-800 dark:text-slate-100">{lab.result}</span>{' '}
                              <span className="text-[10px] font-bold text-slate-400 uppercase">{lab.unit}</span>
                            </td>
                            <td className="px-4 py-3 text-center text-xs text-slate-400 font-medium italic">{lab.range}</td>
                            <td className="px-4 py-3 text-center">
                              <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-bold text-xs ${
                                trend === '↑' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20' :
                                trend === '↓' ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/20' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                              }`}>
                                {trend}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button 
                  onClick={() => setShowAllLabArchive(false)}
                  className="px-6 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-xs uppercase tracking-wider cursor-pointer transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
