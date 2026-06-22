import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Plus, 
  Trash2, 
  Search, 
  Activity, 
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  FileText,
  AlertCircle,
  AlertTriangle,
  ClipboardList,
  Pill,
  ShieldCheck,
  Stethoscope,
  Check,
  History
} from 'lucide-react';
import { PatientStatus, Patient, Diagnosis } from '../types';
import { MOCK_PATIENTS } from '../constants';

interface RegisterPatientProps {
  onBack: () => void;
  onSuccess: (patientId: string) => void;
  t: any;
  language: string;
}

const ICD10_DEFAULT = [
  { name: 'Diabetes Mellitus Type 2', code: 'E11' },
  { name: 'Essential Hypertension', code: 'I10' },
  { name: 'Asthma', code: 'J45' },
  { name: 'Chronic Kidney Disease', code: 'N18' },
  { name: 'Hypothyroidism', code: 'E03' },
  { name: 'Hyperlipidemia', code: 'E78' },
  { name: 'GERD', code: 'K21' },
  { name: 'COPD', code: 'J44' },
  { name: 'Ischemic Heart Disease', code: 'I25' },
  { name: 'Atrial Fibrillation', code: 'I48' },
  { name: 'Gout', code: 'M10' },
  { name: 'Iron Deficiency Anemia', code: 'D50' },
  { name: 'Heart Failure', code: 'I50' },
  { name: 'Rheumatoid Arthritis', code: 'M06' },
  { name: 'Hepatitis C', code: 'B18' },
  { name: 'Cirrhosis', code: 'K74' },
  { name: 'Migraine', code: 'G43' },
  { name: 'IBS', code: 'K58' },
  { name: 'Pneumonia', code: 'J18' },
  { name: 'Acute Kidney Injury (AKI)', code: 'N17' },
  { name: 'Depression', code: 'F32' },
  { name: 'Anxiety Disorder', code: 'F41' },
  { name: 'Osteoporosis', code: 'M81' },
  { name: 'Vitamin D Deficiency', code: 'E55' },
  { name: 'Obesity', code: 'E66' },
  { name: 'Deep Vein Thrombosis (DVT)', code: 'I82' },
  { name: 'Pulmonary Embolism', code: 'I26' },
  { name: 'Epilepsy', code: 'G40' },
  { name: 'Parkinson Disease', code: 'G20' },
  { name: 'Alzheimer Disease', code: 'G30' },
  { name: 'Psoriasis', code: 'L40' },
  { name: 'Systemic Lupus Erythematosus (SLE)', code: 'M32' },
  { name: 'Urinary Tract Infection (UTI)', code: 'N39' },
  { name: 'Acute Coronary Syndrome (ACS)', code: 'I24' },
  { name: 'Sleep Apnea', code: 'G47' },
  { name: 'Pancreatitis', code: 'K85' },
  { name: 'Fatty Liver Disease', code: 'K76.0' },
  { name: 'Sepsis', code: 'A41' }
];

const MED_DEFAULT = [
  'Metformin', 'Lisinopril', 'Amlodipine', 'Atorvastatin', 'Omeprazole', 
  'Metoprolol', 'Furosemide', 'Levothyroxine', 'Warfarin', 'Aspirin',
  'Clopidogrel', 'Apixaban', 'Allopurinol', 'Colchicine', 'Ferrous Sulfate',
  'Methotrexate', 'Prednisone', 'Salmeterol/Fluticasone', 'Tiotropium',
  'Sumatriptan', 'Mebeverine', 'Sofosbuvir', 'Velpatasvir', 'Insulin Glargine',
  'Spironolactone'
];

const ALLERGY_DEFAULT = [
  'Penicillin', 'Amoxicillin', 'Cephalosporins', 'Sulfa', 'Aspirin', 'NSAIDs',
  'Codeine', 'Morphine', 'Latex', 'Peanuts', 'Shellfish', 'Eggs', 'Milk', 'Soy',
  'Wheat', 'Bee Sting', 'Contrast Dye'
];

function getStoredCustomData(key: string) {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : [];
}

function saveCustomData(key: string, item: any) {
  const existing = getStoredCustomData(key);
  // Check for duplicates
  const isDuplicate = existing.some((x: any) => 
    typeof x === 'string' ? x === item : x.name === item.name
  );
  if (!isDuplicate) {
    localStorage.setItem(key, JSON.stringify([...existing, item]));
    // Dispatch event to trigger re-render in other instances if needed
    window.dispatchEvent(new Event('custom-data-updated'));
  }
}

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const INSURANCE_PROVIDERS = [
  'National Health Insurance (NHI)',
  'Medicare Egypt',
  'GlobeMed Egypt',
  'AXA Egypt',
  'MetLife Egypt',
  'Allianz Egypt',
  'Misr Insurance',
  'Arab Misr Insurance Group (AMIG)',
  'Self-Pay / Cash',
  'Private Insurance',
  'Other'
];

const DAYS = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
const MONTHS = [
  { name: 'January', value: '1' },
  { name: 'February', value: '2' },
  { name: 'March', value: '3' },
  { name: 'April', value: '4' },
  { name: 'May', value: '5' },
  { name: 'June', value: '6' },
  { name: 'July', value: '7' },
  { name: 'August', value: '8' },
  { name: 'September', value: '9' },
  { name: 'October', value: '10' },
  { name: 'November', value: '11' },
  { name: 'December', value: '12' },
];
const YEARS = Array.from({ length: 2026 - 1920 + 1 }, (_, i) => (2026 - i).toString());

export function RegisterPatient({ onBack, onSuccess, t, language }: RegisterPatientProps) {
  const [formData, setFormData] = useState({
    name: '',
    dobDay: '',
    dobMonth: '',
    dobYear: '',
    gender: '' as 'M' | 'F' | '',
    bloodGroup: '',
    insurance: '',
    insuranceOther: '',
    policyNumber: '',
    primaryDiagnosis: null as Diagnosis | null,
    medicalHistory: [] as Diagnosis[],
    meds: [] as { name: string; dosage: string; frequency: string; route: string; status: string }[],
    allergies: [] as { name: string; severity: string }[],
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [diagSearch, setDiagSearch] = useState('');
  
  // Section Modals
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showMedModal, setShowMedModal] = useState(false);
  const [showAllergyModal, setShowAllergyModal] = useState(false);

  // Search Inputs
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [medSearchTerm, setMedSearchTerm] = useState('');
  const [allergySearchTerm, setAllergySearchTerm] = useState('');

  // Form Temp States
  const [tempMed, setTempMed] = useState({ name: '', dosage: '', frequency: 'Once Daily', route: 'Oral', status: 'Active' });
  const [tempAllergy, setTempAllergy] = useState({ name: '', severity: 'Moderate' });
  const [medDoseError, setMedDoseError] = useState('');

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const age = useMemo(() => {
    if (!formData.dobDay || !formData.dobMonth || !formData.dobYear) return null;
    const day = parseInt(formData.dobDay);
    const month = parseInt(formData.dobMonth);
    const year = parseInt(formData.dobYear);
    
    const today = new Date();
    const birthDate = new Date(year, month - 1, day);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }, [formData.dobDay, formData.dobMonth, formData.dobYear]);

  const isPolicyDisabled = useMemo(() => {
    if (!formData.insurance) return true;
    return !(
      formData.insurance === 'Self-Pay / Cash' ||
      formData.insurance === 'Self-Pay' ||
      formData.insurance === 'Private Insurance' ||
      formData.insurance.toLowerCase().includes('self-pay') ||
      formData.insurance.toLowerCase().includes('private')
    );
  }, [formData.insurance]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const icd10Options = useMemo(() => {
    const custom = getStoredCustomData('customConditions');
    const combined = [...ICD10_DEFAULT, ...custom];
    const seen = new Set();
    return combined.filter(item => {
      const k = `${item.name}-${item.code}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    // Re-run if custom data event is fired
  }, [showHistoryModal]);

  const medOptions = useMemo(() => {
    const custom = getStoredCustomData('customMedications');
    return [...MED_DEFAULT, ...custom];
  }, [showMedModal]);

  const allergyOptions = useMemo(() => {
    const custom = getStoredCustomData('customAllergies');
    return [...ALLERGY_DEFAULT, ...custom];
  }, [showAllergyModal]);

  const filteredDiags = useMemo(() => 
    diagSearch ? icd10Options.filter(d => 
      d.name.toLowerCase().includes(diagSearch.toLowerCase()) || 
      d.code.toLowerCase().includes(diagSearch.toLowerCase())
    ) : [], [diagSearch, icd10Options]);

  const filteredHistoryOptions = useMemo(() => 
    historySearchTerm ? icd10Options.filter(d => 
      d.name.toLowerCase().includes(historySearchTerm.toLowerCase()) || 
      d.code.toLowerCase().includes(historySearchTerm.toLowerCase())
    ) : [], [historySearchTerm, icd10Options]);

  const filteredMedOptions = useMemo(() => 
    medSearchTerm ? medOptions.filter(m => m.toLowerCase().includes(medSearchTerm.toLowerCase())) : [], 
    [medSearchTerm, medOptions]);

  const filteredAllergyOptions = useMemo(() => 
    allergySearchTerm ? allergyOptions.filter(a => a.toLowerCase().includes(allergySearchTerm.toLowerCase())) : [], 
    [allergySearchTerm, allergyOptions]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = 'This field is required';
    } else if (!/^[A-Za-z\s-]*$/.test(formData.name.trim())) {
      newErrors.name = 'Name must only contain letters, spaces, and hyphens';
    }

    if (!formData.dobDay || !formData.dobMonth || !formData.dobYear) newErrors.dob = 'This field is required';
    else if (age !== null && (age < 0 || age > 130)) newErrors.dob = 'Please enter a valid age (0-130)';

    if (!formData.gender) newErrors.gender = 'This field is required';
    if (!formData.bloodGroup) newErrors.bloodGroup = 'This field is required';
    if (!formData.insurance) newErrors.insurance = 'This field is required';
    
    if (formData.insurance === 'Other') {
      if (!formData.insuranceOther.trim()) {
        newErrors.insuranceOther = 'This field is required';
      } else if (!/^[A-Za-z\s-]*$/.test(formData.insuranceOther.trim())) {
        newErrors.insuranceOther = 'Insurance name must only contain letters, spaces, and hyphens';
      }
    }
    if (!formData.primaryDiagnosis) {
      newErrors.primaryDiagnosis = 'This field is required';
      newErrors.icd10 = 'This field is required';
    }

    if (!isPolicyDisabled) {
      if (!formData.policyNumber) {
        newErrors.policyNumber = 'Policy Number is required';
      } else if (!/^\d+$/.test(formData.policyNumber)) {
        newErrors.policyNumber = 'Policy number must contain digits only';
      } else if (formData.policyNumber.length < 6 || formData.policyNumber.length > 15) {
        newErrors.policyNumber = 'Policy number must contain 6-15 digits';
      }
    }

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      if (newErrors.policyNumber) {
        setToast({ message: `${newErrors.policyNumber}`, type: 'error' });
      } else {
        setToast({ message: 'Please fill all required fields', type: 'error' });
      }
      return false;
    }
    return true;
  };

  const calculateMRN = () => {
    const localPatientsStr = localStorage.getItem('hospital_patients');
    const localPatients: Patient[] = localPatientsStr ? JSON.parse(localPatientsStr) : [];
    
    const allPatients = [...MOCK_PATIENTS, ...localPatients];
    
    const mrnNumbers = allPatients.map(p => {
      const match = p.mrn.match(/#1000(\d+)/);
      return match ? parseInt(match[1]) : 0;
    });
    
    const maxMrn = mrnNumbers.length > 0 ? Math.max(...mrnNumbers) : 16;
    const nextMrn = maxMrn + 1;
    
    return `#1000${nextMrn.toString().padStart(2, '0')}`;
  };

  const handleSave = () => {
    if (!validate()) return;

    const mrn = calculateMRN();
    const dobString = `${formData.dobYear}-${formData.dobMonth.padStart(2, '0')}-${formData.dobDay.padStart(2, '0')}`;
    
    const newPatient: Patient = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.name.toUpperCase(),
      mrn: mrn,
      age: age || 0,
      dob: dobString,
      gender: formData.gender as 'M' | 'F',
      bloodType: formData.bloodGroup,
      insurance: formData.insurance === 'Other' ? formData.insuranceOther : formData.insurance,
      status: PatientStatus.ACTIVE,
      diagnosis: [formData.primaryDiagnosis!, ...formData.medicalHistory],
      allergies: formData.allergies.map(a => `${a.name} (${a.severity})`),
      medications: formData.meds.map(m => ({ ...m, startDate: new Date().toISOString() })),
      admissionDate: new Date().toISOString().split('T')[0],
      vitals: [
        { label: 'Temperature', value: '—', unit: '°C', status: 'normal', icon: 'Thermometer' },
        { label: 'Heart Rate', value: '—', unit: 'bpm', status: 'normal', icon: 'Activity' },
        { label: 'BP', value: '—', unit: 'mmHg', status: 'normal', icon: 'Heart' },
        { label: 'O2 Sat', value: '—', unit: '%', status: 'normal', icon: 'Wind' },
        { label: 'Respiration', value: '—', unit: 'bpm', status: 'normal', icon: 'Zap' },
        { label: 'Pain Score', value: '—', unit: '/10', status: 'normal', icon: 'Smile' }
      ],
    } as any;

    const existingPatientsStr = localStorage.getItem('hospital_patients');
    const existingPatients = existingPatientsStr ? JSON.parse(existingPatientsStr) : [];
    localStorage.setItem('hospital_patients', JSON.stringify([...existingPatients, newPatient]));

    setToast({ message: `Patient ${newPatient.name} registered successfully. MRN: ${newPatient.mrn}`, type: 'success' });
    
    setTimeout(() => {
      onSuccess(newPatient.id);
    }, 1500);
  };

  const getAutoDosage = (drugName: string) => {
    if (drugName === 'Metformin') return '500mg';
    if (drugName === 'Lisinopril') return '10mg';
    if (drugName === 'Amlodipine') return '5mg';
    if (drugName === 'Atorvastatin') return '20mg';
    if (drugName === 'Omeprazole') return '20mg';
    return '';
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f1f5f9] overflow-x-hidden pt-6 pb-12">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className={`fixed top-6 right-6 z-[150] px-4 py-3 bg-white border ${toast.type === 'error' ? 'border-red-200 shadow-red-100/50' : 'border-emerald-200 shadow-emerald-100/50'} rounded-xl shadow-lg flex items-center gap-3`}
          >
            {toast.type === 'error' ? (
              <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center text-red-500">
                <AlertCircle size={18} />
              </div>
            ) : (
              <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-500">
                <CheckCircle2 size={18} />
              </div>
            )}
            <div>
              <p className="text-sm font-bold text-slate-700 leading-none mb-1">
                {toast.type === 'error' ? 'Error' : 'Success'}
              </p>
              <p className="text-[11px] font-medium text-slate-500">{toast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto w-full">
        <div className="flex items-center gap-4 mb-6">
          <button 
            onClick={onBack}
            className="p-2.5 hover:bg-white rounded-xl text-slate-500 transition-all shadow-sm border border-transparent hover:border-slate-200"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">{t.admissionForm}</h2>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-8 space-y-12">
            
            {/* Section 1 — Patient Identity */}
            <div className="space-y-6">
              <div className="pb-3 border-b-2 border-teal-100 flex items-center justify-between">
                <h3 className="text-slate-700 font-semibold text-sm uppercase tracking-wider">{t.patientIdentity}</h3>
                <span className="text-[10px] font-black text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full">{t.step1of5}</span>
              </div>

              <div className="space-y-2">
                <label className="text-slate-600 text-xs font-medium uppercase tracking-wider flex items-center gap-1">
                  {t.fullLegalName} <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder={t.fullnamePlaceholder}
                  className={`w-full bg-slate-50 border ${errors.name ? 'border-red-500' : 'border-slate-200'} rounded-xl px-4 py-2.5 text-sm focus:border-[#1a6b6b] focus:ring-2 focus:ring-[#1a6b6b]/10 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium`}
                />
                {errors.name && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-slate-600 text-xs font-medium uppercase tracking-wider flex items-center gap-1">
                    {t.dob} <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select 
                      value={formData.dobDay}
                      onChange={e => setFormData({...formData, dobDay: e.target.value})}
                      className={`flex-1 bg-slate-50 border ${errors.dob ? 'border-red-500' : 'border-slate-200'} rounded-xl px-2 py-2.5 text-sm focus:border-[#1a6b6b] focus:bg-white outline-none transition-all appearance-none text-center font-medium`}
                    >
                      <option value="">{t.day || "Day"}</option>
                      {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select 
                      value={formData.dobMonth}
                      onChange={e => setFormData({...formData, dobMonth: e.target.value})}
                      className={`flex-[2] bg-slate-50 border ${errors.dob ? 'border-red-500' : 'border-slate-200'} rounded-xl px-2 py-2.5 text-sm focus:border-[#1a6b6b] focus:bg-white outline-none transition-all appearance-none text-center font-medium`}
                    >
                      <option value="">{t.month || "Month"}</option>
                      {MONTHS.map(m => <option key={m.value} value={m.value}>{language === 'ar' ? (m.name === 'Jan' ? 'يناير' : m.name === 'Feb' ? 'فبراير' : m.name === 'Mar' ? 'مارس' : m.name === 'Apr' ? 'أبريل' : m.name === 'May' ? 'مايو' : m.name === 'Jun' ? 'يونيو' : m.name === 'Jul' ? 'يوليو' : m.name === 'Aug' ? 'أغسطس' : m.name === 'Sep' ? 'سبتمبر' : m.name === 'Oct' ? 'أكتوبر' : m.name === 'Nov' ? 'نوفمبر' : 'ديسمبر') : m.name}</option>)}
                    </select>
                    <select 
                      value={formData.dobYear}
                      onChange={e => setFormData({...formData, dobYear: e.target.value})}
                      className={`flex-[1.5] bg-slate-50 border ${errors.dob ? 'border-red-500' : 'border-slate-200'} rounded-xl px-2 py-2.5 text-sm focus:border-[#1a6b6b] focus:bg-white outline-none transition-all appearance-none text-center font-medium`}
                    >
                      <option value="">{t.year || "Year"}</option>
                      {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  {age !== null && (
                    <p className="text-xs font-medium text-[#1a6b6b] mt-1">{t.age || "Age"}: {age} {t.years || "Years"}</p>
                  )}
                  {errors.dob && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.dob}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-slate-600 text-xs font-medium uppercase tracking-wider flex items-center gap-1">
                    {t.gender || "Gender"} <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-6 pt-2">
                    {[
                      { label: t.male || 'Male', value: 'M' },
                      { label: t.female || 'Female', value: 'F' }
                    ].map(g => (
                      <label key={g.value} className="flex items-center gap-2 cursor-pointer group">
                        <input 
                          type="radio" 
                          name="gender" 
                          checked={formData.gender === g.value}
                          onChange={() => setFormData({...formData, gender: g.value as any})}
                          className="hidden"
                        />
                        <div 
                          className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                            formData.gender === g.value ? 'border-[#1a6b6b] bg-[#1a6b6b]' : 'border-slate-300 bg-white group-hover:border-[#1a6b6b]'
                          }`}
                        >
                          {formData.gender === g.value && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                        <span className={`text-sm font-medium ${formData.gender === g.value ? 'text-slate-800' : 'text-slate-500'}`}>{g.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.gender && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.gender}</p>}
                </div>
              </div>
            </div>

            {/* Section 2 — Clinical Profile */}
            <div className="space-y-6">
              <div className="pb-3 border-b-2 border-teal-100">
                <h3 className="text-slate-700 font-semibold text-sm uppercase tracking-wider">{t.clinicalProfile}</h3>
              </div>

              <div className="space-y-3">
                <label className="text-slate-600 text-xs font-medium uppercase tracking-wider flex items-center gap-1">
                  {t.bloodGroup || "Blood Group"} <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {BLOOD_GROUPS.map(bg => (
                    <button 
                      key={bg}
                      type="button"
                      onClick={() => setFormData({...formData, bloodGroup: bg})}
                      className={`h-10 rounded-xl text-xs font-bold border transition-all ${
                        formData.bloodGroup === bg 
                          ? 'bg-[#1a6b6b] text-white border-[#1a6b6b] shadow-md' 
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-[#1a6b6b] hover:text-[#1a6b6b]'
                      }`}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
                {errors.bloodGroup && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.bloodGroup}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-2 relative">
                  <label className="text-slate-600 text-xs font-medium uppercase tracking-wider flex items-center gap-1">
                    {t.primaryDiagnosis || "Primary Diagnosis"} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <button 
                      type="button"
                      onClick={() => setDiagSearch('')}
                      className={`w-full bg-slate-50 border ${errors.primaryDiagnosis ? 'border-red-500' : 'border-slate-200'} rounded-xl px-4 py-2.5 text-sm font-medium focus:border-[#1a6b6b] outline-none transition-all flex items-center justify-between group`}
                    >
                      <input 
                        type="text"
                        value={formData.primaryDiagnosis ? formData.primaryDiagnosis.name : diagSearch}
                        onChange={e => {
                          setDiagSearch(e.target.value);
                          if (formData.primaryDiagnosis) setFormData({...formData, primaryDiagnosis: null});
                        }}
                        onKeyDown={e => {
                          if (e.key === 'Enter' && diagSearch.trim()) {
                            e.preventDefault();
                            setFormData({...formData, primaryDiagnosis: { name: diagSearch.trim(), code: 'OTHER' }});
                            setDiagSearch('');
                          }
                        }}
                        onFocus={() => { if(!diagSearch) setDiagSearch(' '); }}
                        placeholder={t.searchDiagnosis || "Search diagnosis..."}
                        className="bg-transparent border-none outline-none w-full placeholder:text-slate-400 font-medium"
                      />
                      <ChevronDown className="text-slate-400 group-hover:text-slate-600 transition-colors" size={16} />
                    </button>
                    
                    <AnimatePresence>
                      {diagSearch && !formData.primaryDiagnosis && (
                        <motion.div 
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 5 }}
                          className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-48 overflow-y-auto"
                        >
                          {filteredDiags.length > 0 ? (
                            <>
                              {filteredDiags.map((d, idx) => (
                                <button 
                                  key={`${d.code}-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    setFormData({...formData, primaryDiagnosis: d});
                                    setDiagSearch('');
                                  }}
                                  className="w-full px-4 py-2.5 text-left hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 flex items-center justify-between"
                                >
                                  <span className="text-sm font-medium text-slate-700">{d.name}</span>
                                  <span className="text-[10px] font-black text-[#1a6b6b] bg-teal-50 px-2 py-0.5 rounded">{d.code}</span>
                                </button>
                              ))}
                            </>
                          ) : (
                            <button 
                              type="button"
                              onClick={() => {
                                setFormData({...formData, primaryDiagnosis: { name: diagSearch, code: 'OTHER' }});
                                saveCustomData('customConditions', { name: diagSearch, code: 'OTHER' });
                                setDiagSearch('');
                              }}
                              className="w-full px-4 py-4 text-left hover:bg-slate-50 transition-colors text-sm font-bold text-[#1a6b6b] flex items-center gap-2"
                            >
                              <Plus size={16} />
                              {language === 'ar' ? `إضافة "${diagSearch}" كتشخيص مخصص` : `Add "${diagSearch}" as custom diagnosis`}
                            </button>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  {errors.primaryDiagnosis && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.primaryDiagnosis}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-slate-600 text-xs font-medium uppercase tracking-wider flex items-center gap-1">
                    {t.icd10Code || "ICD-10 Code"} <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="text"
                    value={formData.primaryDiagnosis ? formData.primaryDiagnosis.code : ''}
                    readOnly
                    placeholder="—"
                    className={`w-full bg-slate-100 border ${errors.icd10 ? 'border-red-500' : 'border-slate-200'} rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 outline-none cursor-not-allowed placeholder:text-slate-400`}
                  />
                  {errors.icd10 && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.icd10}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-slate-600 text-xs font-medium uppercase tracking-wider flex items-center gap-1">
                    {t.insuranceProvider || "Insurance Provider"} <span className="text-red-500">*</span>
                  </label>
                  <select 
                    value={formData.insurance}
                    onChange={e => setFormData({...formData, insurance: e.target.value})}
                    className={`w-full bg-slate-50 border ${errors.insurance ? 'border-red-500' : 'border-slate-200'} rounded-xl px-4 py-2.5 text-sm font-medium focus:border-[#1a6b6b] focus:bg-white outline-none transition-all appearance-none cursor-pointer`}
                  >
                    <option value="">{t.selectInsurance || "Select Insurance Provider"}</option>
                    {INSURANCE_PROVIDERS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  {errors.insurance && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.insurance}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-slate-600 text-xs font-medium uppercase tracking-wider flex items-center gap-1">
                    {t.policyNumberOpt || "Policy Number"} {!isPolicyDisabled && <span className="text-red-500">*</span>}
                  </label>
                  <input 
                    type="text"
                    value={formData.policyNumber}
                    disabled={isPolicyDisabled}
                    onChange={e => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 15);
                      setFormData({...formData, policyNumber: val});
                    }}
                    placeholder={t.policyNumberPlaceholder || "Enter policy number (digits only)"}
                    className={`w-full bg-slate-50 border ${errors.policyNumber ? 'border-red-500' : 'border-slate-200'} rounded-xl px-4 py-2.5 text-sm font-medium focus:border-[#1a6b6b] focus:bg-white outline-none transition-all placeholder:text-slate-400 disabled:opacity-50 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                  />
                  {errors.policyNumber && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.policyNumber}</p>}
                </div>
              </div>
            </div>

            {/* Section 3 — Medical History */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">{t.medicalHistory || "MEDICAL HISTORY"}</h3>
                <span className="text-[10px] text-slate-400">(Optional)</span>
              </div>

              <div className="flex flex-col items-center">
                {formData.medicalHistory.length === 0 ? (
                  <div className="w-full py-8 flex flex-col items-center justify-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 mb-4 animate-in fade-in zoom-in-95">
                    <ClipboardList size={32} className="text-slate-300 mb-2" />
                    <p className="text-xs font-medium text-slate-400 italic">{t.noConditionsRecorded || "No medical conditions recorded"}</p>
                  </div>
                ) : (
                  <div className="w-full mb-4 flex flex-wrap gap-2 justify-center">
                    {formData.medicalHistory.map((h, idx) => (
                      <div key={`${h.code}-${idx}`} className="bg-teal-50 border border-teal-200 pl-3 pr-2 py-1.5 rounded-xl flex items-center gap-2 text-[#1a6b6b] shadow-sm transition-all hover:bg-teal-100 group animate-in zoom-in-95">
                        <span className="text-xs font-bold uppercase tracking-tight">{h.name} — {h.code}</span>
                        <button 
                          type="button"
                          onClick={() => setFormData({...formData, medicalHistory: formData.medicalHistory.filter(x => x.code !== h.code)})} 
                          className="p-1 hover:bg-teal-200 rounded-full transition-colors text-teal-600 cursor-pointer"
                          title="Remove"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button 
                  type="button"
                  onClick={() => {
                    setHistorySearchTerm('');
                    setShowHistoryModal(true);
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 bg-white border border-dashed border-slate-300 rounded-xl flex items-center justify-center gap-2 text-sm text-slate-600 hover:border-teal-400 hover:text-teal-600 transition-all font-medium shadow-sm"
                >
                  <Plus size={16} />
                  {t.addCondition}
                </button>
              </div>
            </div>

            {/* Section 4 — Medications & Allergies */}
            <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-200 space-y-8">
              <div className="pb-3 border-b border-slate-200 flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">{t.medicationsAndAllergies}</h3>
                <span className="text-[10px] text-slate-400">{t.optional || "(Optional)"}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                {/* Medications */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Pill size={16} className="text-teal-600" />
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">{t.medications}</h4>
                  </div>
                  
                  <button 
                    type="button"
                    onClick={() => {
                      setTempMed({ name: '', dosage: '', frequency: 'Once Daily', route: 'Oral', status: 'Active' });
                      setMedSearchTerm('');
                      setShowMedModal(true);
                    }}
                    className="w-full py-3 border border-dashed border-slate-300 rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-slate-500 hover:border-teal-400 hover:text-teal-600 transition-all bg-white"
                  >
                    <Plus size={14} />
                    {t.addMedication}
                  </button>

                  <div className="space-y-2">
                    {formData.meds.length > 0 ? (
                      formData.meds.map((m, i) => (
                        <div key={i} className="bg-white border border-slate-200 pl-3 pr-2 py-2.5 rounded-xl flex items-center justify-between shadow-sm group">
                          <span className="text-[11px] font-bold text-slate-700 flex items-center gap-2">
                             <Pill size={14} className="text-teal-500" /> {m.name} {m.dosage} — {m.frequency} — {m.route}
                          </span>
                          <button onClick={() => { console.log('DELETE ACTION TRIGGERED'); setFormData({...formData, meds: formData.meds.filter((_, idx) => idx !== i)}); }} className="p-1 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                            <X size={14} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="py-6 flex flex-col items-center border border-dashed border-slate-200 rounded-xl bg-white/50">
                        <Pill size={24} className="text-slate-200 mb-2" />
                        <p className="text-[10px] font-medium text-slate-400 italic text-center">{t.noMedsListed || "No medications listed"}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Allergies */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-red-500" />
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">{t.allergiesTitle || t.allergies || "ALLERGIES"}</h4>
                  </div>

                  <button 
                    type="button"
                    onClick={() => {
                      setTempAllergy({ name: '', severity: 'Moderate' });
                      setAllergySearchTerm('');
                      setShowAllergyModal(true);
                      // Remove "No Known Allergies" if adding a real allergy
                      if (formData.allergies.some(a => a.name === 'No Known Allergies')) {
                        setFormData(prev => ({
                          ...prev,
                          allergies: prev.allergies.filter(a => a.name !== 'No Known Allergies')
                        }));
                      }
                    }}
                    className="w-full py-2.5 border border-dashed border-slate-300 rounded-xl flex items-center justify-center gap-2 text-sm text-slate-600 hover:border-teal-400 hover:text-teal-600 transition-all bg-white shadow-sm"
                  >
                    <Plus size={16} />
                    {t.addAllergy}
                  </button>

                  <div className="flex flex-col gap-2 mt-4">
                    {formData.allergies.some(a => a.name === 'No Known Allergies') ? (
                      <div className="flex items-center justify-center gap-2 py-3 bg-green-50 border border-green-200 rounded-xl shadow-sm">
                        <CheckCircle2 size={18} className="text-green-600" />
                        <span className="text-sm font-bold text-green-700">{t.noKnownAllergiesConfirmed}</span>
                        <button 
                          onClick={() => setFormData(prev => ({...prev, allergies: prev.allergies.filter(a => a.name !== 'No Known Allergies')}))} 
                          className="ml-1 p-1 hover:bg-green-100 text-green-600 rounded-full transition-colors cursor-pointer"
                          title="Remove confirmation"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button 
                          type="button"
                          onClick={() => {
                            if (formData.allergies.length === 0) {
                              setFormData(prev => ({...prev, allergies: [{ name: 'No Known Allergies', severity: 'None' }]}));
                              setToast({ message: language === 'ar' ? 'تم تأكيد عدم وجود حساسية معروفة' : 'No Known Allergies confirmed', type: 'success' });
                            }
                          }}
                          className={`w-full py-3 flex items-center justify-center gap-2 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition-all cursor-pointer group ${formData.allergies.length > 0 ? 'opacity-50 grayscale pointer-events-none' : ''}`}
                        >
                          <ShieldCheck size={20} className="text-green-600 group-hover:scale-110 transition-transform" />
                          <span className="text-sm font-bold text-green-700">{t.noKnownAllergiesNkda}</span>
                        </button>

                        <div className="flex flex-wrap gap-2">
                          {formData.allergies.map((a, i) => (
                            <div key={i} className="bg-red-50 border border-red-200 pl-3 pr-1 py-1 rounded-full flex items-center gap-2 text-red-700 shadow-sm transition-all hover:bg-red-100">
                              <AlertTriangle size={12} className="text-red-500" />
                              <span className="text-[11px] font-black uppercase tracking-tight">{a.name} — {a.severity}</span>
                              <button 
                                onClick={() => { console.log('DELETE ACTION TRIGGERED'); setFormData(prev => ({...prev, allergies: prev.allergies.filter((_, idx) => idx !== i)})); }} 
                                className="p-1 hover:bg-red-200 rounded-full transition-colors text-red-600 cursor-pointer"
                                title="Remove"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 5 — Clinical Notes */}
            <div className="space-y-6">
              <div className="pb-3 border-b-2 border-teal-100">
                <h3 className="text-slate-700 font-semibold text-sm uppercase tracking-wider">{t.initialClinicalObservations} <span className="lowercase font-normal text-slate-400">{t.optional || "(Optional)"}</span></h3>
              </div>

              <div className="space-y-3">
                <textarea 
                  rows={4}
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  placeholder={t.notesPlaceholder}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:border-[#1a6b6b] focus:ring-2 focus:ring-[#1a6b6b]/10 focus:bg-white outline-none transition-all resize-none min-h-[120px] placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-4">
              <button 
                onClick={onBack}
                className="w-full sm:w-auto px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all"
              >
                {t.cancelRecord || "CANCEL"}
              </button>
              <button 
                onClick={handleSave}
                className="w-full sm:w-auto px-10 py-3 bg-[#1a6b6b] hover:bg-[#155555] text-white rounded-xl text-sm font-semibold shadow-lg shadow-teal-700/20 transition-all flex items-center justify-center gap-2 group"
              >
                <span>{t.savePatientRecord}</span>
                <CheckCircle2 size={16} className="group-hover:scale-110 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* History Modal */}
      <AnimatePresence>
        {showHistoryModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistoryModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-md p-8 rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col shadow-slate-900/40"
            >
              <div className="flex items-center justify-between mb-6 shrink-0">
                <h3 className="text-lg font-bold text-slate-800">{t.addMedicalCondition}</h3>
                <button onClick={() => setShowHistoryModal(false)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-all cursor-pointer"><X size={20} /></button>
              </div>

              <div className="space-y-6 overflow-y-auto pr-2">
                <div className="space-y-2 relative">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{t.predictiveSearch}</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                    <input 
                      type="text"
                      autoFocus
                      value={historySearchTerm}
                      onChange={e => setHistorySearchTerm(e.target.value)}
                      placeholder={t.typeFirstLetter || "Type first letter..."}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-medium focus:border-[#1a6b6b] focus:bg-white outline-none transition-all placeholder:text-slate-400"
                    />
                    
                    <AnimatePresence>
                      {historySearchTerm.length > 0 && (
                        <motion.div 
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 5 }}
                          className="absolute z-[130] left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-[200px] overflow-y-auto"
                        >
                          {filteredHistoryOptions.length > 0 ? (
                            <>
                              {filteredHistoryOptions.map((d, idx) => (
                                <button 
                                  key={`${d.code}-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    setHistorySearchTerm(d.name);
                                  }}
                                  className="w-full px-4 py-3 text-left hover:bg-teal-50 transition-colors border-b border-slate-50 last:border-0 flex items-center justify-between group cursor-pointer"
                                >
                                  <span className="text-sm font-semibold text-slate-700 group-hover:text-[#1a6b6b]">{d.name}</span>
                                  <span className="text-[10px] font-black text-[#1a6b6b] bg-teal-50 px-2 py-0.5 rounded uppercase">{d.code}</span>
                                </button>
                              ))}
                            </>
                          ) : (
                            <div className="p-4 text-center">
                              <p className="text-xs text-slate-400 italic mb-2">
                                {language === 'ar' ? `لا توجد نتائج لـ "${historySearchTerm}"` : `No results for "${historySearchTerm}"`}
                              </p>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {historySearchTerm && (
                  <div className="p-4 bg-teal-50/50 border border-teal-100 rounded-xl animate-in fade-in slide-in-from-top-2">
                    <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-2">{t.previewSelection || "Preview Selection"}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{historySearchTerm}</p>
                        <p className="text-xs text-slate-500">{filteredHistoryOptions.find(o => o.name === historySearchTerm)?.code || 'CUSTOM'}</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          const existingOption = filteredHistoryOptions.find(o => o.name === historySearchTerm);
                          const newCondition = existingOption || { name: historySearchTerm, code: 'CUSTOM' };
                          
                          if (!formData.medicalHistory.find(h => h.name === newCondition.name)) {
                            setFormData(prev => ({...prev, medicalHistory: [...prev.medicalHistory, newCondition]}));
                            if (!existingOption) saveCustomData('customConditions', newCondition);
                            setToast({ message: language === 'ar' ? `تم حفظ ${newCondition.name} بنجاح` : `${newCondition.name} saved successfully`, type: 'success' });
                            setShowHistoryModal(false);
                          } else {
                            setToast({ message: language === 'ar' ? 'تمت إضافة الحالة بالفعل' : 'Condition already added', type: 'error' });
                          }
                        }}
                        className="flex items-center gap-2 bg-[#1a6b6b] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md hover:bg-[#155555] transition-all cursor-pointer"
                      >
                        <Check size={14} />
                        {t.saveCondition || "Save Condition"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Medication Modal */}
      <AnimatePresence>
        {showMedModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMedModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-md p-8 rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col shadow-slate-900/40"
            >
              <div className="flex items-center justify-between mb-8 shrink-0">
                <h3 className="text-lg font-bold text-slate-800">Add Medication</h3>
                <button onClick={() => setShowMedModal(false)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-all"><X size={20} /></button>
              </div>

              <div className="space-y-6 overflow-y-auto pr-2">
                <div className="space-y-2 relative">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Drug Name</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                    <input 
                      type="text"
                      autoFocus
                      value={tempMed.name || medSearchTerm}
                      onChange={e => {
                        setMedSearchTerm(e.target.value);
                        if (tempMed.name) setTempMed({...tempMed, name: ''});
                      }}
                      placeholder="Type to search drugs..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium focus:border-[#1a6b6b] focus:bg-white outline-none transition-all"
                    />
                    
                    <AnimatePresence>
                      {medSearchTerm && !tempMed.name && (
                        <motion.div 
                          className="absolute z-[130] left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-[200px] overflow-y-auto"
                        >
                          {filteredMedOptions.length > 0 ? (
                            <>
                              {filteredMedOptions.map((m, idx) => (
                                <button 
                                  key={`${m}-${idx}`}
                                  onClick={() => {
                                    setTempMed({...tempMed, name: m, dosage: getAutoDosage(m)});
                                    setMedSearchTerm('');
                                  }}
                                  className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 text-sm font-semibold text-slate-700"
                                >
                                  {m}
                                </button>
                              ))}
                            </>
                          ) : (
                             <button 
                               onClick={() => {
                                 setTempMed({...tempMed, name: medSearchTerm});
                                 saveCustomData('customMedications', medSearchTerm);
                                 setMedSearchTerm('');
                               }}
                               className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors text-sm font-bold text-[#1a6b6b] flex items-center gap-2"
                             >
                               <Plus size={16} />
                               Add "{medSearchTerm}" as new medication
                             </button>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Dose</label>
                    <input 
                      type="text"
                      value={tempMed.dosage}
                      onChange={e => setTempMed({...tempMed, dosage: e.target.value})}
                      placeholder="e.g. 500mg"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:border-[#1a6b6b] outline-none"
                    />
                    {medDoseError && <p className="text-[10px] font-bold text-red-500 mt-0.5">{medDoseError}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Frequency</label>
                    <select 
                      value={tempMed.frequency}
                      onChange={e => setTempMed({...tempMed, frequency: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                    >
                      <option>Once Daily</option>
                      <option>BID</option>
                      <option>TID</option>
                      <option>QID</option>
                      <option>PRN</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{t.route || "Route"}</label>
                    <select 
                      value={tempMed.route}
                      onChange={e => setTempMed({...tempMed, route: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                    >
                      <option>Oral</option>
                      <option>IV</option>
                      <option>IM</option>
                      <option>Subcutaneous</option>
                      <option>Inhalation</option>
                      <option>Topical</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{t.status || "Status"}</label>
                    <select 
                      value={tempMed.status}
                      onChange={e => setTempMed({...tempMed, status: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                    >
                      <option>{language === 'ar' ? 'نشط' : 'Active'}</option>
                      <option>{language === 'ar' ? 'موقوف' : 'Discontinued'}</option>
                    </select>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    if (tempMed.name) {
                      const doseRegex = /^\d+(\.\d+)?\s*[a-zA-Z/]+$/;
                      if (tempMed.dosage && !doseRegex.test(tempMed.dosage.trim())) {
                        setMedDoseError('Please enter a valid dose (e.g. 500mg or 10mg/ml)');
                        return;
                      }
                      setMedDoseError('');
                      setFormData({...formData, meds: [...formData.meds, tempMed]});
                      setShowMedModal(false);
                      setToast({ message: language === 'ar' ? `تم حفظ دواء ${tempMed.name} بنجاح` : `Medication ${tempMed.name} saved successfully`, type: 'success' });
                    }
                  }}
                  disabled={!tempMed.name}
                  className="w-full py-4 bg-[#1a6b6b] text-white rounded-xl font-bold hover:bg-[#155555] transition-all disabled:opacity-50 shadow-lg shadow-teal-900/20 uppercase tracking-widest text-[10px]"
                >
                  {t.saveMedication || "SAVE MEDICATION"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Allergy Modal */}
      <AnimatePresence>
        {showAllergyModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAllergyModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-md p-8 rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col shadow-slate-900/40"
            >
              <div className="flex items-center justify-between mb-8 shrink-0">
                <h3 className="text-lg font-bold text-slate-800">{t.addAllergy}</h3>
                <button onClick={() => setShowAllergyModal(false)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-all"><X size={20} /></button>
              </div>

              <div className="space-y-6 overflow-y-auto pr-2">
                <div className="space-y-2 relative">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{t.allergyName || "Allergy Name"}</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                    <input 
                      type="text"
                      autoFocus
                      value={tempAllergy.name || allergySearchTerm}
                      onChange={e => {
                        setAllergySearchTerm(e.target.value);
                        if (tempAllergy.name) setTempAllergy({...tempAllergy, name: ''});
                      }}
                      placeholder={t.searchAllergiesPlaceholder || "Search allergies (e.g. Penicillin)..."}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium focus:border-[#1a6b6b] focus:bg-white outline-none transition-all"
                    />
                    
                    <AnimatePresence>
                      {allergySearchTerm && !tempAllergy.name && (
                        <motion.div 
                          className="absolute z-[130] left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-[200px] overflow-y-auto"
                        >
                          {filteredAllergyOptions.length > 0 ? (
                            <>
                              {filteredAllergyOptions.map((a, idx) => (
                                <button 
                                  key={`${a}-${idx}`}
                                  onClick={() => {
                                    setTempAllergy({...tempAllergy, name: a});
                                    setAllergySearchTerm('');
                                  }}
                                  className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 text-sm font-semibold text-slate-700"
                                >
                                  {a}
                                </button>
                              ))}
                            </>
                          ) : (
                             <button 
                               onClick={() => {
                                 setTempAllergy({...tempAllergy, name: allergySearchTerm});
                                 saveCustomData('customAllergies', allergySearchTerm);
                                 setAllergySearchTerm('');
                               }}
                               className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors text-sm font-bold text-red-600 flex items-center gap-2"
                             >
                               <Plus size={16} />
                               {language === 'ar' ? `إضافة "${allergySearchTerm}" كحساسية جديدة` : `Add "${allergySearchTerm}" as new allergy`}
                             </button>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{t.severity || "Severity"}</label>
                  <select 
                    value={tempAllergy.severity}
                    onChange={e => setTempAllergy({...tempAllergy, severity: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                  >
                    <option>{language === 'ar' ? 'خفيف' : 'Mild'}</option>
                    <option>{language === 'ar' ? 'متوسط' : 'Moderate'}</option>
                    <option>{language === 'ar' ? 'شديد' : 'Severe'}</option>
                    <option>{language === 'ar' ? 'أقاصي الحساسية' : 'Anaphylaxis'}</option>
                  </select>
                </div>

                <button 
                  onClick={() => {
                    if (tempAllergy.name) {
                      setFormData({...formData, allergies: [...formData.allergies, tempAllergy]});
                      setShowAllergyModal(false);
                      setToast({ message: language === 'ar' ? `تم حفظ حساسية ${tempAllergy.name} بنجاح` : `Allergy ${tempAllergy.name} saved successfully`, type: 'success' });
                    }
                  }}
                  disabled={!tempAllergy.name}
                  className="w-full py-4 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all disabled:opacity-50 shadow-lg shadow-red-900/20 uppercase tracking-widest text-[10px]"
                >
                  {t.saveAllergy || "SAVE ALLERGY"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
