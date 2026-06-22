import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  Search, 
  Activity, 
  Thermometer, 
  Heart, 
  Wind, 
  Zap, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronDown, 
  X,
  Stethoscope,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Info,
  Beaker,
  Image as ImageIcon,
  Pill,
  Clock,
  ChevronRight,
  Plus,
  RefreshCw,
  Save,
  Printer,
  Share2,
  Database,
  History,
  Trash2,
  Edit3,
  Eye,
  ClipboardList,
  Microscope,
  User,
  ShieldCheck,
  FileText,
  MoreVertical,
  Check,
  Send,
  PlusCircle,
  LayoutGrid,
  Utensils,
  Bone,
  Smile,
  Scan,
  FlaskConical as Flask,
  Droplets,
  CheckCircle,
  Circle,
  Calendar,
  AlertCircle,
  Paperclip
} from 'lucide-react';
import { Patient, Symptom, DiagnosticResult, DiagnosisSession, PastVisit } from '../types';
import { MOCK_PATIENTS, doctors } from '../constants';

// --- CONSTANTS & DATABASE ---

const SYMPTOMS_DATABASE: Record<string, { icon: any, symptoms: string[] }> = {
  'CVS': { icon: Heart, symptoms: ['Chest Pain', 'Palpitations', 'Syncope', 'Shortness of breath (DOE)', 'Orthopnea', 'PND', 'Edema', 'Irregular Pulse', 'Claudication', 'Cyanosis', 'Lightheadedness', 'Cool extremities', 'Jugular venous distension'] },
  'RESP': { icon: Wind, symptoms: ['Cough', 'Dyspnea', 'Wheezing', 'Hemoptysis', 'Stridor', 'Pleuritic Chest Pain', 'Sputum production', 'Hoarseness', 'Snoring', 'Chest tightness', 'Tachypnea', 'Apnea'] },
  'GI': { icon: Utensils, symptoms: ['Abdominal Pain', 'Nausea', 'Vomiting', 'Diarrhea', 'Constipation', 'Hematemesis', 'Melena', 'Hematochezia', 'Dysphagia', 'Odynophagia', 'Heartburn', 'Bloating', 'Early satiety', 'Jaundice', 'Icterus'] },
  'NEURO': { icon: Zap, symptoms: ['Headache', 'Dizziness', 'Vertigo', 'Seizures', 'Weakness', 'Numbness', 'Paresthesia', 'Tremor', 'Ataxia', 'Confusion', 'Memory loss', 'Aphasia', 'Visual changes', 'Diplopia', 'Ptosis'] },
  'MSK': { icon: Bone, symptoms: ['Joint Pain', 'Joint Swelling', 'Back Pain', 'Neck Pain', 'Muscle Aches', 'Stiffness', 'Reduced ROM', 'Bone pain', 'Muscle weakness', 'Cramping', 'Deformity', 'Instability', 'Crepitus'] },
  'General': { icon: LayoutGrid, symptoms: ['Fever', 'Chills', 'Fatigue', 'Malaise', 'Weight loss', 'Weight gain', 'Night sweats', 'Anorexia', 'Polydipsia', 'Polyuria', 'Lymphadenopathy', 'Pallor', 'Flush', 'Pruritus'] },
  'GU': { icon: Droplets, symptoms: ['Dysuria', 'Hematuria', 'Urgency', 'Frequency', 'Nocturia', 'Incontinence', 'Hesitancy', 'Flank Pain', 'Pelvic pain', 'Decreased stream', 'Vaginal discharge', 'Penile discharge'] },
  'Psych': { icon: Smile, symptoms: ['Anxiety', 'Depression', 'Mood swings', 'Insomnia', 'Hypersomnia', 'Panic attacks', 'Hallucinations', 'Delusions', 'Suicidal ideation', 'Irritability', 'Anhedonia', 'Poor concentration'] },
  'Derm': { icon: Scan, symptoms: ['Rash', 'Lesion', 'Pruritus', 'Erythema', 'Urticaria', 'Alopecia', 'Nail changes', 'Photosensitivity', 'Dry skin', 'Scaling', 'Petechiae', 'Purpura', 'Ecchymosis'] }
};

const ALL_SYMPTOMS = Array.from(new Set(Object.values(SYMPTOMS_DATABASE).flatMap(sys => sys.symptoms)));

// --- COMPONENT ---

export default function SmartDiagnosis({ t, language = 'en' }: { t: any; language?: 'en' | 'ar' }) {
  // State
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedPatientMRN, setSelectedPatientMRN] = useState<string>('');
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isPatientDropdownOpen, setIsPatientDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('All Systems');
  const [symptomSearch, setSymptomSearch] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<Symptom[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<DiagnosticResult[] | null>(null);
  const [activeDetailId, setActiveDetailId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<DiagnosisSession[]>([]);
  const [expandedDiagnosisId, setExpandedDiagnosisId] = useState<string | null>(null);
  const [includeLabs, setIncludeLabs] = useState(true);
  const [includeImaging, setIncludeImaging] = useState(false);
  const [openLabMenuId, setOpenLabMenuId] = useState<string | null>(null);
  
  // Predictive Search
  const [suggestions, setSuggestions] = useState<string[]>([]);
  
  // Modals
  const [showShareModal, setShowShareModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [selectedResultsForSave, setSelectedResultsForSave] = useState<string[]>([]);
  const [selectedResultsForShare, setSelectedResultsForShare] = useState<string[]>([]);
  const [sharingDoctorId, setSharingDoctorId] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const [shareAttachmentName, setShareAttachmentName] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Helper to sync patient record with localStorage
  const syncPatientRecord = (patient: Patient | null): Patient | null => {
    if (!patient) return null;
    try {
      let patients = JSON.parse(localStorage.getItem('icdss_patients') || 'null');
      if (!patients || patients.length === 0) {
        patients = JSON.parse(localStorage.getItem('patients') || '[]');
      }
      const found = patients.find((p: any) => p.mrn === patient.mrn || p.mrn === `#${patient.mrn}` || p.id === patient.id);
      return found ? found : patient;
    } catch (e) {
      console.error('Failed to sync patient record from localStorage:', e);
      return patient;
    }
  };

  // Load Data
  useEffect(() => {
    const savedSessions = localStorage.getItem('icdss_diagnosis_sessions');
    if (savedSessions) setSessions(JSON.parse(savedSessions));

    const storedPatients = localStorage.getItem('icdss_patients') || localStorage.getItem('patients');
    if (storedPatients) {
      const ps = JSON.parse(storedPatients);
      if (ps.length > 0) {
        const initialSelected = ps.find((p: Patient) => p.id === '1') || ps[0];
        const synced = syncPatientRecord(initialSelected);
        setSelectedPatient(synced);
        if (synced) {
          setSelectedPatientMRN(synced.mrn);
        }
      }
    } else {
      const defaultPatient = syncPatientRecord(MOCK_PATIENTS[0]);
      setSelectedPatient(defaultPatient);
      if (defaultPatient) {
        setSelectedPatientMRN(defaultPatient.mrn);
      }
    }
  }, []);

  // Re-fetch freshest data if patient already selected on mount
  useEffect(() => {
    if (selectedPatient) {
      const allPatients = JSON.parse(localStorage.getItem('icdss_patients') || localStorage.getItem('patients') || '[]');
      const freshSelect = allPatients.find((p: any) => p.mrn === selectedPatient.mrn);
      if (freshSelect) {
        setSelectedPatient(freshSelect);
        setSelectedPatientMRN(freshSelect.mrn);
      }
    }
  }, []);

  const savePatientToStorage = (updatedPatient: any) => {
    if (!updatedPatient?.mrn) return false;
    
    const pts = JSON.parse(localStorage.getItem('icdss_patients') || localStorage.getItem('patients') || localStorage.getItem('hospital_patients') || '[]');
    const idx = pts.findIndex((p: any) => p.mrn === updatedPatient.mrn || String(p.mrn).includes(String(updatedPatient.mrn)));
    
    if (idx === -1) return false;
    
    pts[idx] = { ...pts[idx], ...updatedPatient };
    const jsonData = JSON.stringify(pts);
    localStorage.setItem('icdss_patients', jsonData);
    localStorage.setItem('patients', jsonData);
    localStorage.setItem('hospital_patients', jsonData);
    setSelectedPatient({...pts[idx]});
    return true;
  };

  useEffect(() => {
    if (selectedPatientMRN) {
      const pts = JSON.parse(localStorage.getItem('icdss_patients') || localStorage.getItem('patients') || '[]');
      const fresh = pts.find((p: any) => p.mrn === selectedPatientMRN || String(p.mrn).includes(String(selectedPatientMRN)));
      if (fresh) setSelectedPatient(fresh);
    }
  }, [selectedPatientMRN]);

  useEffect(() => {
    if (!showShareModal) {
      setShareAttachmentName(null);
    }
  }, [showShareModal]);

  const handlePatientSelect = (mrn: string) => {
    const pts = JSON.parse(localStorage.getItem('icdss_patients') || localStorage.getItem('patients') || '[]');
    const fresh = pts.find(p => p.mrn === mrn);
    if (fresh) setSelectedPatient(fresh);
    
    if (fresh) {
      setSelectedPatientMRN(mrn);
      setDiagnoses([]);
      setShowResults(false);
      setSelectedSymptoms([]);
    }
  };

  // Filter Patients
  const filteredPatients = useMemo(() => {
    const pool = JSON.parse(localStorage.getItem('icdss_patients') || localStorage.getItem('patients') || JSON.stringify(MOCK_PATIENTS));
    if (!searchTerm) return pool;
    return pool.filter((p: Patient) => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.mrn.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  // Longitudinal Medical History resolution
  const patientMedicalHistory = useMemo(() => {
    if (!selectedPatient) return [];
    let list = selectedPatient.medicalHistory || [];
    if (list.length === 0 && selectedPatient.diagnosis) {
      list = selectedPatient.diagnosis.map((d: any, index: number) => ({
        id: `diag-${index}-${d.code || d.icd10 || '0'}`,
        name: d.name || 'Chronic Condition',
        icd10: d.code || d.icd10 || '---',
        source: undefined,
        date: d.date || '2019'
      }));
    } else {
      list = list.map((item: any, index: number) => ({
        ...item,
        id: item.id || `hist-${index}-${item.icd10 || item.code || '0'}`
      }));
    }
    return list;
  }, [selectedPatient]);

  const patientLabResults = useMemo(() => {
    const rawLabs = selectedPatient ? (selectedPatient.labResults || selectedPatient.labs || []) : [];
    if (rawLabs.length === 0) {
      // Return hardcoded default labs with standard structure
      return [
        { id: 'def-1', test: 'Serum Troponin I', name: 'Serum Troponin I', result: '0.04', unit: 'ng/mL', status: 'Normal', range: '0.00-0.04', date: '2026-05-10', notes: '' },
        { id: 'def-2', test: 'HbA1c Glycohemoglobin', name: 'HbA1c Glycohemoglobin', result: '7.8', unit: '%', status: 'High', range: '<5.7', date: '2026-05-10', notes: '' },
        { id: 'def-3', test: 'Serum Potassium (K+)', name: 'Serum Potassium (K+)', result: '3.1', unit: 'mEq/L', status: 'Low', range: '3.5-5.0', date: '2026-05-10', notes: '' },
        { id: 'def-4', test: 'C-Reactive Protein (CRP)', name: 'C-Reactive Protein (CRP)', result: '42.1', unit: 'mg/L', status: 'High', range: '<8.0', date: '2026-05-10', notes: '' },
        { id: 'def-5', test: 'White Blood Cell Count', name: 'White Blood Cell Count', result: '12.4', unit: 'x10^9/L', status: 'Elevated', range: '4.5-11.0', date: '2026-05-10', notes: '' },
        { id: 'def-6', test: 'Hemoglobin (Hgb)', name: 'Hemoglobin (Hgb)', result: '13.8', unit: 'g/dL', status: 'Normal', range: '12.0-16.0', date: '2026-05-10', notes: '' }
      ];
    }
    return rawLabs.map((l: any, i: number) => {
      const testName = l.test || l.name || 'Unknown Test';
      const resultVal = l.result || 'N/A';
      const unitVal = l.unit || '';
      return {
        id: l.id || `lab-${testName}-${l.date || i}-${Math.random().toString(36).substr(2, 5)}`,
        test: testName,
        name: testName,
        result: resultVal,
        unit: unitVal,
        status: l.status || 'Normal',
        range: l.range || '-',
        date: l.date || '2026-05-10',
        notes: l.notes || ''
      };
    });
  }, [selectedPatient]);

  // Handle Predictive Search
  useEffect(() => {
    if (symptomSearch.length > 0) {
      const matches = ALL_SYMPTOMS.filter(s => s.toLowerCase().includes(symptomSearch.toLowerCase()));
      setSuggestions(matches);
    } else {
      setSuggestions([]);
    }
  }, [symptomSearch]);

  const addSymptom = (name: string) => {
    if (selectedSymptoms.find(s => s.name === name)) {
      setSymptomSearch('');
      return;
    }
    const category = Object.keys(SYMPTOMS_DATABASE).find(cat => SYMPTOMS_DATABASE[cat].symptoms.includes(name)) || 'General';
    const newSymptom: Symptom = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      category,
      details: {}
    };
    setSelectedSymptoms([...selectedSymptoms, newSymptom]);
    setSymptomSearch('');
    setSuggestions([]);
  };

  const removeSymptom = (id: string) => {
    setSelectedSymptoms(selectedSymptoms.filter(s => s.id !== id));
    if (activeDetailId === id) setActiveDetailId(null);
  };

  const updateSymptomDetail = (id: string, field: string, value: any) => {
    setSelectedSymptoms(prev => prev.map(s => s.id === id ? { ...s, details: { ...s.details, [field]: value } } : s));
  };

  const handleAnalyze = () => {
    if (selectedSymptoms.length === 0) return;
    setIsAnalyzing(true);
    setResults(null);

    // Dynamic Patient History Checker
    const patientHasHistory = (conditionName: string): boolean => {
      if (!selectedPatient) return false;
      const target = conditionName.toLowerCase();
      const inDiagnosis = (selectedPatient.diagnosis || []).some((dx: any) => 
        (dx.name || '').toLowerCase().includes(target) || (dx.code || '').toLowerCase().includes(target)
      );
      if (inDiagnosis) return true;
      const inHistory = (selectedPatient.history || []).some((h: any) => 
        (h.diagnosis || '').toLowerCase().includes(target) || (h.icd10 || '').toLowerCase().includes(target)
      );
      if (inHistory) return true;
      const inMedHistory = (selectedPatient.medicalHistory || []).some((mh: any) => 
        (mh.name || '').toLowerCase().includes(target) || (mh.icd10 || '').toLowerCase().includes(target)
      );
      return inMedHistory;
    };

    setTimeout(() => {
      const getSymptomDetailsLocal = (name: string): Record<string, any> => {
        return selectedSymptoms.find(s => s.name.toLowerCase() === name.toLowerCase())?.details || {};
      };

      const hVal = (sName: string, fName: string, val: string): boolean => {
        const det = getSymptomDetailsLocal(sName);
        const f = det[fName];
        if (!f) return false;
        if (Array.isArray(f)) {
          return f.some((v: any) => String(v).toLowerCase().includes(val.toLowerCase()));
        }
        return String(f).toLowerCase().includes(val.toLowerCase());
      };

      const hasSymptom = (name: string): boolean => {
        return selectedSymptoms.some(s => s.name.toLowerCase() === name.toLowerCase());
      };

      // 1. Cardiovascular: Chest pain + Dyspnea + Diaphoresis
      const isCardioGeneral = hasSymptom('Chest Pain') && hasSymptom('Dyspnea') && 
        (hVal('Chest Pain', 'associated', 'Diaphoresis') || hasSymptom('Diaphoresis'));

      // 2. Cardiovascular/GI: Chest pain (burning) + Epigastric + After meals
      const isCardioGI = (hasSymptom('Chest Pain') || hasSymptom('Abdominal Pain')) && 
        (hVal('Chest Pain', 'character', 'Burning') || hVal('Abdominal Pain', 'character', 'Burning')) && 
        (hVal('Chest Pain', 'location', 'Epigastric') || hVal('Abdominal Pain', 'location', 'Epigastric')) && 
        (hVal('Chest Pain', 'worse_with', 'Eating') || hVal('Abdominal Pain', 'relation', 'After'));

      // 3. Cardiovascular/Respiratory: Chest pain (sharp) + Pleuritic + Dyspnea + Recent surgery
      const isCardioRespSharp = hasSymptom('Chest Pain') && hasSymptom('Dyspnea') && 
        (hVal('Chest Pain', 'character', 'Sharp') || hVal('Chest Pain', 'worse_with', 'Breathing')) && 
        (String(getSymptomDetailsLocal('Chest Pain').notes || '').toLowerCase().includes('surgery') || String(getSymptomDetailsLocal('Dyspnea').notes || '').toLowerCase().includes('surgery'));

      // 4. Cardiovascular: Palpitations + Syncope + Irregular HR
      const isCardioPalpSyncope = hasSymptom('Palpitations') && (hasSymptom('Syncope') || hasSymptom('Dizziness')) && 
        (hasSymptom('Irregular Pulse') || hVal('Palpitations', 'associated', 'Syncope') || hVal('Palpitations', 'associated', 'Dizziness'));

      // 5. Respiratory: Dyspnea + Wheezing + Known Asthma
      const isRespAsthma = hasSymptom('Dyspnea') && hasSymptom('Wheezing') && 
        (patientHasHistory('asthma') || hVal('Wheezing', 'triggers', 'Allergens'));

      // 6. Respiratory/CVS: Dyspnea + Orthopnea + PND + Bilateral Edema + Known HF
      const isRespCVSOverload = hasSymptom('Dyspnea') && hasSymptom('Edema') && 
        (hVal('Dyspnea', 'orthopnea', 'Yes') || hVal('Dyspnea', 'pnd', 'Yes') || patientHasHistory('heart failure') || patientHasHistory('chf'));

      // 7. Respiratory: Cough (Productive) + Green Sputum + Fever + Dyspnea
      const isRespPneumonia = hasSymptom('Cough') && hasSymptom('Fever') && hasSymptom('Dyspnea') && 
        (hVal('Cough', 'type', 'Productive') && (hVal('Cough', 'sputum_color', 'Green') || hVal('Cough', 'sputum_color', 'Yellow')));

      // 8. Respiratory/General: Cough (Dry) + Fever + Myalgia + Fatigue
      const isViralFlu = hasSymptom('Cough') && hasSymptom('Fever') && 
        (hasSymptom('Fatigue') || hasSymptom('Muscle Aches') || hasSymptom('Malaise') || hVal('Cough', 'type', 'Dry'));

      // 9. Respiratory: Dyspnea + SpO2 < 90% + Fever + Cough
      const isSevereHypoxemicResp = hasSymptom('Dyspnea') && hasSymptom('Fever') && hasSymptom('Cough') && 
        (parseFloat(getSymptomDetailsLocal('Dyspnea').o2sat || '95') < 90 || parseFloat(getSymptomDetailsLocal('Cough').o2sat || '95') < 90);

      // 10. GI: RUQ Pain + Nausea + Vomiting + Postprandial
      const isGIBiliary = hasSymptom('Abdominal Pain') && (hasSymptom('Nausea') || hasSymptom('Vomiting')) && 
        hVal('Abdominal Pain', 'location', 'RUQ');

      // 11. GI: RLQ Pain + Nausea + Anorexia + Fever
      const isGIRLQ = hasSymptom('Abdominal Pain') && hasSymptom('Fever') && 
        hVal('Abdominal Pain', 'location', 'RLQ');

      // 12. GI: Epigastric Pain + Burning + Better with food
      const isGIEpigastricBurning = (hasSymptom('Abdominal Pain') && hVal('Abdominal Pain', 'location', 'Epigastric') && hVal('Abdominal Pain', 'character', 'Burning')) || 
        (hasSymptom('Chest Pain') && hVal('Chest Pain', 'location', 'Epigastric') && hVal('Chest Pain', 'character', 'Burning'));

      // 13. GI: Diarrhea (Watery) + Vomiting + Fever + 24h
      const isGIGastroenteritis = hasSymptom('Diarrhea') && (hasSymptom('Vomiting') || hasSymptom('Nausea')) && 
        hVal('Diarrhea', 'consistency', 'Watery');

      // 14. GI: Diarrhea (Bloody) + Fever + Tenesmus + Abdominal Pain
      const isGIInvasiveDiarrhea = hasSymptom('Diarrhea') && hasSymptom('Abdominal Pain') && 
        (hVal('Diarrhea', 'consistency', 'Bloody') || hVal('Diarrhea', 'associated', 'Tenesmus'));

      // 15. Neurological: Headache (Unilateral) + Throbbing + Photophobia + Nausea
      const isNeuroMigraine = hasSymptom('Headache') && 
        (hVal('Headache', 'location', 'Unilateral') || hVal('Headache', 'character', 'Throbbing') || hVal('Headache', 'associated', 'Photophobia'));

      // 16. Neurological: Headache (Thunderclap) + Worst ever + Neck stiffness
      const isNeuroSAH = hasSymptom('Headache') && 
        (hVal('Headache', 'onset', 'Sudden') || parseInt(getSymptomDetailsLocal('Headache').severity || '0') >= 9 || hasSymptom('Neck Pain') || hasSymptom('Stiffness'));

      // 17. Neurological: Dizziness (Vertigo) + Nausea + Nystagmus + Positional
      const isNeuroVertigo = (hasSymptom('Dizziness') || hasSymptom('Vertigo')) && 
        (hVal('Dizziness', 'type', 'Room spinning') || hVal('Dizziness', 'associated', 'Nystagmus') || hVal('Dizziness', 'triggers', 'Position change'));

      // 18. Neurological/General: Confusion + Fever + Elderly
      const isNeuroConfusionElderly = hasSymptom('Confusion') && hasSymptom('Fever') && 
        (selectedPatient && selectedPatient.age > 65);

      // 19. Renal: Bilateral Edema + Oliguria + Weight gain + Known CKD
      const isRenalFluidOverload = hasSymptom('Edema') && 
        (hVal('Edema', 'associated', 'Oliguria') || patientHasHistory('ckd') || patientHasHistory('kidney'));

      // 20. Renal: Dysuria + Frequency + Urgency + Hematuria
      const isRenalUTI = hasSymptom('Dysuria') || hasSymptom('Frequency') || hasSymptom('Urgency') || hasSymptom('Hematuria');

      // 21. General/Sepsis: Fever >39C + Chills + Rigors + Tachycardia
      const isSepsisRigors = hasSymptom('Fever') && 
        (parseFloat(getSymptomDetailsLocal('Fever').temp || '37') >= 39 || hVal('Fever', 'chills', 'Yes') || hVal('Fever', 'rigors', 'Yes'));

      // 22. General: Fever + Night Sweats + Weight Loss + Cough >3 weeks
      const isBClinicalSymptoms = hasSymptom('Fever') && hasSymptom('Cough') && 
        (hasSymptom('Night sweats') || hasSymptom('Weight loss'));

      // 23. General: Fatigue + Weight Loss + Pallor + Anorexia
      const isGeneralAnemiaCachexia = hasSymptom('Fatigue') && 
        (hasSymptom('Weight loss') || hasSymptom('Anorexia') || hasSymptom('Pallor'));

      // 24. MSK: Joint Pain (Monoarticular) + Swelling + Redness + Fever
      const isMSKMonoarticularSep = hasSymptom('Joint Pain') && 
        (hVal('Joint Pain', 'count', 'Monoarticular') && (hasSymptom('Fever') || hVal('Joint Pain', 'associated', 'Redness')));

      // 25. MSK: Joint Pain (Polyarticular) + Symmetric + Morning stiffness >1hr
      const isMSKPolySymmetric = hasSymptom('Joint Pain') && 
        (hVal('Joint Pain', 'count', 'Polyarticular') || hVal('Joint Pain', 'symmetry', 'Symmetric') || parseInt(getSymptomDetailsLocal('Joint Pain').stiffness || '0') >= 60);

      // 26. MSK: Back Pain + Fever + IV Drug Use
      const isMSKBackAbscess = (hasSymptom('Back Pain') || hasSymptom('Neck Pain')) && hasSymptom('Fever') && 
        (String(getSymptomDetailsLocal('Back Pain').notes || '').toLowerCase().includes('iv') || String(getSymptomDetailsLocal('Fever').notes || '').toLowerCase().includes('iv') || String(getSymptomDetailsLocal('Back Pain').notes || '').toLowerCase().includes('drug'));

      // DIAGNOSES DATA PRESETS
      const DIAGNOSES_PRESETS: Record<string, { icd10: string, evidence: string[], reasoning: string, recommendations: any }> = {
        'Acute Coronary Syndrome': {
          icd10: 'I24.9',
          evidence: ['Substernal discomfort radiating to left arm', 'Cardiovascular risk profile'],
          reasoning: 'Combination of chest pressure and associated clinical factors makes myocardial ischemia highly likely.',
          recommendations: { labs: ['STAT Troponin I', 'CK-MB', 'CMP'], imaging: ['12-Lead ECG (serial)', 'Chest X-Ray'], meds: ['Aspirin 324mg PO', 'Nitroglycerin SL'], referral: 'Cardiology' }
        },
        'ST-Elevation Myocardial Infarction': {
          icd10: 'I21.9',
          evidence: ['Acute crushing chest pain', 'Radiation to left arm/jaw', 'ECG changes indicating infarction'],
          reasoning: 'Critical cardiac event indicating partial or complete coronary vascular obstruction.',
          recommendations: { labs: ['Troponin I (STAT)', 'Myoglobin'], imaging: ['12-Lead ECG', 'Coronary Angiography'], meds: ['Aspirin 324mg PO', 'Clopidogrel 600mg', 'Heparin IV'], referral: 'Interventional Cardiology / Cath Lab (STAT)' }
        },
        'Non-ST-Elevation Myocardial Infarction': {
          icd10: 'I21.4',
          evidence: ['Squeezing pressure chest discomfort', 'Elevated troponin biomarkers'],
          reasoning: 'Subendocardial myocardial infarct showing biomarker leak without ST-elevation.',
          recommendations: { labs: ['Serial Troponins q3h', 'Chem 7'], imaging: ['ECG q8h', 'Echocardiogram'], meds: ['Aspirin', 'NTG Infusion', 'Lovenox'], referral: 'Cardiology' }
        },
        'Unstable Angina': {
          icd10: 'I20.0',
          evidence: ['Angina of new onset or escalating pattern', 'Occurring at minimal exertion'],
          reasoning: 'Unstable myocardial ischemia without positive infarct necrosis biomarkers.',
          recommendations: { labs: ['Serial Troponins', 'BMP'], imaging: ['ECG', 'Stress Echocardiogram'], meds: ['Aspirin', 'Beta-Blocker PO'], referral: 'Cardiology' }
        },
        'Pulmonary Embolism': {
          icd10: 'I26.9',
          evidence: ['Sudden onset dyspnea', 'Sharp pleuritic chest pain', 'Low oxygen saturation'],
          reasoning: 'Vascular occlusion causing acute respiratory mismatches and ventilation distress.',
          recommendations: { labs: ['D-Dimer (quantitative)', 'Troponin'], imaging: ['CTA Chest (PE Protocol)'], meds: ['LMWH Heparin', 'Oxygen support'], referral: 'Pulmonology' }
        },
        'Gastroesophageal Reflux Disease': {
          icd10: 'K21.9',
          evidence: ['Retrosternal or epigastric burning', 'Worse postprandially and flat', 'Relieved by antacids'],
          reasoning: 'Acid regurgitation causing sensitive mucosal irritation of the esophagus.',
          recommendations: { labs: ['H. pylori breath test'], imaging: ['EGD upper endoscopy (optional)'], meds: ['Omeprazole 20mg daily', 'Famotidine'], referral: 'Gastroenterology' }
        },
        'Peptic Ulcer Disease': {
          icd10: 'K27.9',
          evidence: ['Epigastric gnawing or burning pain', 'Related to meals'],
          reasoning: 'Mucosal defect in stomach or duodenum associated with acid and food intake.',
          recommendations: { labs: ['H. Pylori Antigen', 'Hematocrit check'], imaging: ['EGD Upper Endoscopy'], meds: ['Pantoprazole 40mg BID', 'Sucralfate'], referral: 'Gastroenterology' }
        },
        'Gastritis': {
          icd10: 'K29.7',
          evidence: ['Diffuse epigastric tenderness', 'Nausea and vomiting'],
          reasoning: 'Acute inflammation of the gastric mucosa, typically self-limiting.',
          recommendations: { labs: ['BMP', 'H. pylori serology'], imaging: [], meds: ['Omeprazole 20mg PO'], referral: 'Primary Care' }
        },
        'Pneumothorax': {
          icd10: 'J93.9',
          evidence: ['Sudden unilateral pain', 'Acute dyspnea', 'Decreased breath sounds'],
          reasoning: 'Pleural space air accumulation leading to pressure and partial lung collapse.',
          recommendations: { labs: ['ABG'], imaging: ['Upright Chest X-Ray'], meds: ['Oxygen 100%'], referral: 'Thoracic Surgery' }
        },
        'Community Acquired Pneumonia': {
          icd10: 'J18.9',
          evidence: ['Productive cough with purulent sputum', 'Sustained general pyrexia/fever'],
          reasoning: 'Acute parenchymal cellular lung infection acquired outside of institutional settings.',
          recommendations: { labs: ['CBC with Differential', 'Sputum Culture', 'Blood Cultures x2'], imaging: ['PA and Lateral Chest X-Ray'], meds: ['Ceftriaxone 1-2g IV q24h', 'Azithromycin 500mg'], referral: 'Internal Medicine' }
        },
        'Atrial Fibrillation': {
          icd10: 'I48.9',
          evidence: ['Palpitations and irregular pulse', 'Lightheadedness', 'ECG irregular R-R intervals'],
          reasoning: 'Supraventricular tachyarrhythmia with uncoordinated chaotic atrial activity.',
          recommendations: { labs: ['TSH', 'Electrolytes K/Mg', 'Troponin'], imaging: ['Echocardiogram'], meds: ['Metoprolol Succinate', 'Apixaban'], referral: 'Cardiology' }
        },
        'Supraventricular Tachycardia': {
          icd10: 'I47.1',
          evidence: ['Sudden onset rapid heartbeats', 'Regular narrow complex tachycardia'],
          reasoning: 'Re-entrant pathway tachycardia originating above the bifurcated ventricles.',
          recommendations: { labs: ['BMP', 'Troponin'], imaging: ['Echocardiogram'], meds: ['Adenosine 6mg/12mg rapid IV push'], referral: 'Cardiology' }
        },
        'Ventricular Tachycardia': {
          icd10: 'I47.2',
          evidence: ['Near syncope or syncope', 'Regular wide complex QRS complexes'],
          reasoning: 'Life-threatening ventricular origin arrhythmia compromising cardiodynamics.',
          recommendations: { labs: ['BMP STAT K/Mg', 'Troponin'], imaging: ['Echocardiogram'], meds: ['Amiodarone 150mg IV bolus'], referral: 'Cardiology' }
        },
        'Acute Asthma Exacerbation': {
          icd10: 'J45.901',
          evidence: ['Wheezing and prolonged expiratory phase', 'Accessory muscle use', 'Asthma background history'],
          reasoning: 'Acute airway inflammation and reversible smooth muscle bronchospasm.',
          recommendations: { labs: ['ABG if severe'], imaging: ['Chest X-Ray'], meds: ['Albuterol/Ipratropium nebs', 'Methylprednisolone IV'], referral: 'Pulmonology' }
        },
        'COPD Exacerbation': {
          icd10: 'J44.1',
          evidence: ['Increased dyspnea and wheezing', 'Productive sputum volumes', 'History of heavy tobacco use'],
          reasoning: 'Acute clinical worsening of baseline chronic airflow limitation.',
          recommendations: { labs: ['ABG', 'Sputum culture'], imaging: ['Chest X-Ray'], meds: ['Duoneb nebs', 'Prednisone 40mg PO', 'Azithromycin'], referral: 'Pulmonology' }
        },
        'Allergic Reaction': {
          icd10: 'T78.4',
          evidence: ['Pruritic cutaneous rash / urticaria', 'Inspiration/expiratory wheezing'],
          reasoning: 'Type I immediate hypersensitivity response to environmental trigger or allergen.',
          recommendations: { labs: ['Tryptase'], imaging: [], meds: ['Diphenhydramine', 'Famotidine', 'Epi IM if severe'], referral: 'Allergy / Immunology' }
        },
        'Heart Failure Decompensation': {
          icd10: 'I50.9',
          evidence: ['Lower extremity pitting edema', 'Paroxysmal nocturnal dyspnea and orthopnea'],
          reasoning: 'Congestive volume overload secondary to compromised ventricular hemodynamics and ejection fractions.',
          recommendations: { labs: ['NT-proBNP STAT', 'BMP', 'CBC', 'Troponin'], imaging: ['CXR (pulmonary congestion)', 'Echocardiogram'], meds: ['Furosemide (Lasix) 40-80mg IV bolus'], referral: 'Cardiology' }
        },
        'Chronic Kidney Disease Progression': {
          icd10: 'N18.9',
          evidence: ['Declining GFR and elevated creatinine', 'Bilateral lower limb pitting swelling'],
          reasoning: 'Worsening filtration clearance causing uremia and volume accumulation states.',
          recommendations: { labs: ['CMP', 'Urinalysis', 'Spot Urine Protein'], imaging: ['Renal Ultrasound'], meds: ['Furosemide', 'Renal dose reviews'], referral: 'Nephrology' }
        },
        'Acute Kidney Injury': {
          icd10: 'N17.9',
          evidence: ['Sudden serum creatinine elevation', 'Oliguria', 'Electrolyte shifts'],
          reasoning: 'Rapid functional renal impairment due to prerenal, intrinsic or postrenal factors.',
          recommendations: { labs: ['BMP serial', 'FE Na', 'Urinalysis'], imaging: ['Renal Ultrasound'], meds: ['Isotonic IV fluids if prerenal', 'Hold nephrotoxins'], referral: 'Nephrology' }
        },
        'Cirrhosis with Ascites': {
          icd10: 'K74.60',
          evidence: ['Significant abdominal distension / fluid wave', 'Scleral icterus or jaundice', 'Leg edema'],
          reasoning: 'End-stage chronic liver disarray with hypoproteinemia and portal hypertension.',
          recommendations: { labs: ['CMP', 'Coags (PT/INR)', 'CBC', 'Paracentesis analysis'], imaging: ['Abdominal Ultrasound w/ Doppler'], meds: ['Spironolactone 100mg PO', 'Furosemide 40mg PO'], referral: 'Gastroenterology' }
        },
        'Acute Bronchitis': {
          icd10: 'J20.9',
          evidence: ['New onset dry/productive cough', 'Absent parenchymal infiltrates'],
          reasoning: 'Self-limiting viral inflammatory swelling of the major trachea and bronchial trees.',
          recommendations: { labs: [], imaging: ['CXR to rule out pneumonia'], meds: ['Benzonatate 100mg PO TID', 'Albuterol inhaler'], referral: 'Primary Care' }
        },
        'COVID-19 Infection': {
          icd10: 'U07.1',
          evidence: ['Persistent dry cough', 'Systemic myalgias', 'Fever spikes'],
          reasoning: 'Symptomatic viral infection caused by the SARS-CoV-2 coronavirus.',
          recommendations: { labs: ['SARS-CoV-2 PCR Assay (STAT)', 'CRP'], imaging: ['CXR'], meds: ['Paxlovid PO', 'Acetaminophen'], referral: 'Infectious Disease' }
        },
        'Seasonal Influenza': {
          icd10: 'J11.1',
          evidence: ['Rapid onset high temperature and chills', 'Severe myalgias', 'Dry cough'],
          reasoning: 'Systemic febrile influenza viral syndrome commonly active in community cohorts.',
          recommendations: { labs: ['Rapid Flu A/B Swab', 'Respiratory Panel'], imaging: [], meds: ['Oseltamivir 75mg PO BID x5d'], referral: 'Primary Care' }
        },
        'Viral Upper Respiratory Infection': {
          icd10: 'J06.9',
          evidence: ['Rhinorrhea', 'Sore throat', 'Mild self-limiting fever'],
          reasoning: 'Mild upper airway pharyngeal and retro-nasal mucosal inflammation.',
          recommendations: { labs: [], imaging: [], meds: ['Decongestants', 'NSAIDs'], referral: 'Primary Care' }
        },
        'Severe Pneumonia with Hypoxemia': {
          icd10: 'J18.9',
          evidence: ['Fever and persistent cough', 'Tachypnea and chest retraction', 'SpO2 < 90% representing severe respiratory failure'],
          reasoning: 'Infectious pneumonia with major parenchymal consolidation compromising alveolar-capillary exchange.',
          recommendations: { labs: ['Sputum gram stain', 'Blood cultures x2', 'ABG'], imaging: ['PA/Lat Chest X-Ray'], meds: ['Piperacillin-Tazobactam IV', 'Oxygen therapy'], referral: 'Pulmonology / ICU consult' }
        },
        'Acute Respiratory Distress Syndrome': {
          icd10: 'J80',
          evidence: ['Refractory profound hypoxemia', 'Bilateral diffuse infiltrates on CXR', 'No cardiogenic etiology'],
          reasoning: 'Acute non-cardiogenic leakage inflammation causing diffuse alveolar injuries.',
          recommendations: { labs: ['ABG', 'BNP'], imaging: ['Chest CT', 'Chest X-Ray'], meds: ['Low tidal volume mechanical ventilation', 'Steroids'], referral: 'Critical Care / ICU' }
        },
        'Acute Cholecystitis': {
          icd10: 'K81.9',
          evidence: ['RUQ pain', 'Positive Murphy sign', 'Radiation to right shoulder', 'Fever, nausea, vomiting'],
          reasoning: 'Gallbladder cystic duct blockage with bacterial superinfection or mechanical swelling.',
          recommendations: { labs: ['CMP (transaminases)', 'Lipase', 'CBC'], imaging: ['Abdominal Ultrasound', 'HIDA Scan'], meds: ['Piperacillin-Tazobactam IV', 'Ketorolac IV', 'NPO'], referral: 'General Surgery' }
        },
        'Biliary Colic': {
          icd10: 'K80.5',
          evidence: ['Intermittent severe RUQ colicky abdominal pain', 'Worse after meals'],
          reasoning: 'Transient gallbladder spasm against stones impacting the infundibulum.',
          recommendations: { labs: ['LFTs', 'Lipase'], imaging: ['Gallbladder Ultrasound'], meds: ['NSAIDs', 'Antiemetics'], referral: 'General Surgery' }
        },
        'Acute Hepatitis': {
          icd10: 'K75.9',
          evidence: ['RUQ pain and fullness', 'Scleral icterus / jaundice', 'Markedly elevated AST/ALT'],
          reasoning: 'Acute cellular parenchymal necrosis of the tissues within the liver.',
          recommendations: { labs: ['Hepatitis Viral Serology Panel', 'CMP serial'], imaging: ['RUQ Abdominal Ultrasound'], meds: ['Supportive IV fluids', 'Hold hepatotoxins'], referral: 'Gastroenterology' }
        },
        'Acute Appendicitis': {
          icd10: 'K35.80',
          evidence: ['Pain migrating to RLQ', 'Rebound tenderness at McBurney point', 'Fever, anorexia, vomiting'],
          reasoning: 'Appendiceal lumen obstruction leading to progressive suppuration and ischemia.',
          recommendations: { labs: ['CBC with Differential', 'CRP', 'Pregnancy test'], imaging: ['CT Abdomen and Pelvis with contrast'], meds: ['Zosyn 3.375g IV', 'IV Fluids', 'NPO'], referral: 'General Surgery (STAT)' }
        },
        'Mesenteric Adenitis': {
          icd10: 'I88.0',
          evidence: ['RLQ tenderness mimicking appendicitis', 'Recent viral infection history'],
          reasoning: 'Inflammation of mesenteric lymph nodes mimicking acute abdominal crises.',
          recommendations: { labs: ['CBC'], imaging: ['Abdominal Ultrasound'], meds: ['Supportive care', 'Ibuprofen'], referral: 'Primary Care' }
        },
        'Acute Gastroenteritis': {
          icd10: 'A09',
          evidence: ['Watery diarrhea', 'Nausea and non-bilious vomiting', 'Diffuse cramping'],
          reasoning: 'Viral mucosal enterocytes hypersecretion and rapid transit.',
          recommendations: { labs: ['BMP (dehydration check)'], imaging: [], meds: ['Ondansetron 4mg ODT', 'Oral Rehydration Salts'], referral: 'Primary Care' }
        },
        'Acute Food Poisoning': {
          icd10: 'A05.9',
          evidence: ['Abrupt vomiting and diarrhea', 'Within hours of ingestion', 'Self-limiting course'],
          reasoning: 'Ingestion of pre-formed bacterial enterotoxins triggering central active vomiting reflexes.',
          recommendations: { labs: ['BMP'], imaging: [], meds: ['Supportive rehydration'], referral: 'Primary Care' }
        },
        'Bacterial Dysentery': {
          icd10: 'A03.9',
          evidence: ['Bloody or mucoid diarrhea', 'High fevers with chills', 'Tenesmus and severe abdominal cramping'],
          reasoning: 'Invasive bacterial penetration into colonic mucosal layers.',
          recommendations: { labs: ['Stool Culture', 'Stool Shiga Toxin', 'CBC'], imaging: [], meds: ['Ciprofloxacin 500mg BID x3d'], referral: 'Infectious Disease' }
        },
        'Ulcerative Colitis Flare': {
          icd10: 'K51.9',
          evidence: ['Chronic bloody diarrhea', 'Rectosigmoid cramping and tenesmus', 'Elevated inflammatory markers'],
          reasoning: 'Autoimmune-mediated mucosal inflammation limited to the large bowel.',
          recommendations: { labs: ['Fecal Calprotectin', 'ESR/CRP', 'Stool C. diff'], imaging: ['Flexible Sigmoidoscopy'], meds: ['Mesalamine PO and rectal', 'Steroids'], referral: 'Gastroenterology' }
        },
        'Clostridioides difficile Colitis': {
          icd10: 'A04.7',
          evidence: ['Watery foul-smelling diarrhea', 'High leukocytosis', 'Recent systemic antibiotic use'],
          reasoning: 'Toxigenic bacterial overgrowth following treatment-induced microbial dysbiosis.',
          recommendations: { labs: ['C. diff Toxin Assay', 'CBC', 'BMP'], imaging: ['CT Abdomen'], meds: ['Oral Vancomycin 125mg q6h x10d'], referral: 'Infectious Disease' }
        },
        'Acute Migraine Exacerbation': {
          icd10: 'G43.909',
          evidence: ['Unilateral throbbing headache', 'Photophobia and phonophobia', 'Nausea and aura reports'],
          reasoning: 'Trigeminal pathway activation causing local sterile neurogenic inflammation.',
          recommendations: { labs: [], imaging: ['Brain MRI (atypical only)'], meds: ['Sumatriptan 50-100mg PO', 'Toradol 30mg IV'], referral: 'Neurology' }
        },
        'Tension Headache': {
          icd10: 'G44.2',
          evidence: ['Band-like bilateral pressure', 'Mild or absent nausea'],
          reasoning: 'Pericranial muscle tension or anxiety-induced myofascial head pain.',
          recommendations: { labs: [], imaging: [], meds: ['Ibuprofen 400mg PO', 'Acetaminophen'], referral: 'Primary Care' }
        },
        'Subarachnoid Hemorrhage': {
          icd10: 'I60.9',
          evidence: ['Sudden "thunderclap" headache', 'Nausea and vomiting', 'Severe meningeal signs'],
          reasoning: 'Aneurysmal bleed leaking blood into the subarachnoid cerebrospinal fluid compartments.',
          recommendations: { labs: ['BMP', 'Coags', 'LP CSF analysis (if CT negative)'], imaging: ['CT Brain Non-Contrast (STAT)', 'CTA Head'], meds: ['Nimodipine 60mg', 'Labetalol IV'], referral: 'Neurosurgery / ICU (STAT)' }
        },
        'Acute Bacterial Meningitis': {
          icd10: 'G03.9',
          evidence: ['High fever and headache', 'Nuchal rigidity / neck stiffness', 'Altered mental status'],
          reasoning: 'Infective bacterial leptomeningeal inflammation of the spinal cord or brain coverings.',
          recommendations: { labs: ['Blood cultures x2', 'LP CSF evaluation (STAT)'], imaging: ['CT Head pre-LP'], meds: ['Ceftriaxone 2g IV q12h + Vancomycin IV'], referral: 'Infectious Disease / Neurology (STAT)' }
        },
        'Benign Paroxysmal Positional Vertigo': {
          icd10: 'H81.1',
          evidence: ['Transient vertigo / room spinning', 'Dix-Hallpike positional nystagmus', 'Triggers by head rotation'],
          reasoning: 'Dislocated calcium carbonate otoconia floating into the semicircular canals.',
          recommendations: { labs: [], imaging: [], meds: ['Epley canalith maneuver', 'Meclizine 25mg PO'], referral: 'ENT' }
        },
        'Vestibular Neuritis': {
          icd10: 'H81.2',
          evidence: ['Continuous rotational vertigo', 'Nausea and unsteady gait', 'Spontaneous horizontal nystagmus'],
          reasoning: 'Post-viral inflammation of vestibular cranial nerve branch VIII.',
          recommendations: { labs: [], imaging: [], meds: ['Methylprednisolone taper', 'Ondansetron'], referral: 'ENT' }
        },
        'Meniere Disease': {
          icd10: 'H81.0',
          evidence: ['Episodic rotational vertigo with nausea', 'Unilateral tinnitus and hearing loss'],
          reasoning: 'Inherent endolymphatic hydrops within the cochlear system.',
          recommendations: { labs: [], imaging: [], meds: ['Hydrochlorothiazide PO', 'Low sodium dietary review'], referral: 'ENT' }
        },
        'Delirium': {
          icd10: 'F05.9',
          evidence: ['Fluctuating confusion and hyper-alert phases', 'Elderly patient status', 'Secondary systemic trigger present'],
          reasoning: 'Acute toxic-metabolic encephalopathy in a vulnerable host.',
          recommendations: { labs: ['Urinalysis', 'CBC', 'CMP', 'TSH', 'B12'], imaging: ['CT Head'], meds: ['Re-orientation guides', 'Safely hold sedatives'], referral: 'Geriatrics' }
        },
        'Sepsis secondary to Infection': {
          icd10: 'A41.9',
          evidence: ['Fever >39C or hypothermia', 'Significant tachycardia or hypotension', 'Underlying source of active infection'],
          reasoning: 'Systemic inflammatory response to an active biological pathogens focus causing organ dysfunction.',
          recommendations: { labs: ['Lactate (serial)', 'Blood cultures x2', 'CBC', 'Urinalysis'], imaging: ['Chest X-Ray'], meds: ['Crystalloid IV fluids 30mL/kg', 'Broad-spectrum IV antibiotics'], referral: 'Infectious Disease' }
        },
        'Urinary Tract Infection': {
          icd10: 'N39.0',
          evidence: ['Dysuria and suprapubic pain', 'Urinary frequency', 'Nitrites or bacteria on urinalysis screening'],
          reasoning: 'Ascending bacterial proliferation within the urethral and bladder transitional epithelium.',
          recommendations: { labs: ['Urinalysis with Reflex Culture'], imaging: [], meds: ['Nitrofurantoin 100mg BID x5d', 'Cephalexin'], referral: 'Primary Care' }
        },
        'Acute Pyelonephritis': {
          icd10: 'N12',
          evidence: ['High fever and chills', 'Costovertebral angle (CVA) / flank pain', 'Dysuria and frequency'],
          reasoning: 'Ascending bacterial infection into the upper renal collecting systems and parenchymal tissue.',
          recommendations: { labs: ['Urinalysis and Urine Culture (STAT)', 'Blood cultures'], imaging: ['Renal Ultrasound'], meds: ['Ceftriaxone 1g IV daily', 'Ciprofloxacin PO'], referral: 'Urology' }
        },
        'Bacteremia': {
          icd10: 'A49.9',
          evidence: ['High systemic fevers', 'Active rigors and shaking', 'Pathogen growth in blood-culture vials'],
          reasoning: 'Viable bacterial colonies circulating directly in the macrovascular bloodstream.',
          recommendations: { labs: ['Serial Blood Cultures', 'CBC', 'BMP'], imaging: ['Echocardiogram'], meds: ['Antibiotics tailored to sensitivities'], referral: 'Infectious Disease' }
        },
        'Severe Infection': {
          icd10: 'A49.9',
          evidence: ['Persistent high temperature', 'Marked fatigue', 'Local source markers'],
          reasoning: 'Local tissue infection presenting with early systemic components.',
          recommendations: { labs: ['CBC', 'CRP (serial)'], imaging: ['CXR'], meds: ['Broad-spectrum PO or IV antibiotics'], referral: 'Infectious Disease' }
        },
        'Pulmonary Tuberculosis': {
          icd10: 'A15.0',
          evidence: ['Chronic cough with hemoptysis', 'Significant drenching night sweats', 'Apical upper-lobe cavitary lesions on CXR'],
          reasoning: 'Necrotizing granulomatous pulmonary infection caused by Mycobacterium tuberculosis.',
          recommendations: { labs: ['Sputum AFB x3', 'GeneXpert PCR', 'Quantiferon Gold'], imaging: ['Chest X-Ray', 'CT Chest'], meds: ['RIPE therapy (Rifampin, Isoniazid, Pyrazinamide, Ethambutol)'], referral: 'Infectious Disease / Pulmonology (STAT Isolation)' }
        },
        'Lymphoma': {
          icd10: 'C81.9',
          evidence: ['Painless focal lymphadenopathy', 'Unintended weight loss and night sweats', 'Persistent low-grade fever'],
          reasoning: 'Malignant clonal proliferation of lymphoid cells in lymphatic organs.',
          recommendations: { labs: ['CBC', 'LDH', 'CMP'], imaging: ['CT Chest/Abdomen/Pelvis'], meds: [], referral: 'Hematology / Oncology' }
        },
        'Human Immunodeficiency Virus Infection': {
          icd10: 'B24',
          evidence: ['Prolonged flu-like illness', 'Diffuse lymphadenopathy', 'Cutaneous rash'],
          reasoning: 'Primary retroviral infection targeting helper CD4+ T lymphocytes.',
          recommendations: { labs: ['HIV-1/2 Antigen/Antibody Fourth-Gen Assay', 'CD4 count', 'Viral Load'], imaging: [], meds: ['Antiretroviral therapy (e.g., Biktarvy)'], referral: 'Infectious Disease' }
        },
        'Iron Deficiency Anemia': {
          icd10: 'D50.9',
          evidence: ['Severe fatigue', 'Mucosal and skin pallor', 'Low hemoglobin and ferritin levels'],
          reasoning: 'Impaired red blood cell synthesis secondary to depleted iron stores.',
          recommendations: { labs: ['CBC (microcytic anemia)', 'Iron panel (Ferritin, TIBC, Iron)'], imaging: ['EGD/Colonoscopy (evaluate occult bleed)'], meds: ['Ferrous Sulfate 325mg PO qOD', 'Vitamin C'], referral: 'Hematology' }
        },
        'Primary Malignancy evaluation': {
          icd10: 'C80.9',
          evidence: ['Progressive unintended weight loss', 'Profound fatigue and generalized muscle cachexia', 'Anorexia'],
          reasoning: 'Widespread systemic energy expenditure induced by malignant cellular cytokines.',
          recommendations: { labs: ['CBC', 'CMP', 'ESR/CRP', 'Tumor markers'], imaging: ['CT Chest / Abdomen / Pelvis with contrast'], meds: [], referral: 'Oncology' }
        },
        'Anemia of Chronic Disease': {
          icd10: 'D63.8',
          evidence: ['Normocytic anemia profile', 'Co-existing chronic active inflammatory disease'],
          reasoning: 'Hepcidin-mediated systemic restriction of normal macrophage iron transport.',
          recommendations: { labs: ['Iron panel', 'Erythropoietin level'], imaging: [], meds: ['Optimize main underlying disease'], referral: 'Hematology' }
        },
        'Septic Arthritis': {
          icd10: 'M00.9',
          evidence: ['Monoarticular joint swelling and heat', 'Inability to bear weight', 'High fevers and chills'],
          reasoning: 'Direct bacterial infection of the synovial cavity requiring rapid surgical drainage.',
          recommendations: { labs: ['Synovial joint aspirate analysis (cell count, Gram, culture)'], imaging: ['Joint Plain film', 'MRI'], meds: ['Vancomycin IV + Ceftriaxone IV'], referral: 'Orthopedic Surgery (STAT)' }
        },
        'Acute Gouty Arthritis Flare': {
          icd10: 'M10.9',
          evidence: ['Abrupt severe monoarticular pain', 'Classic first MTP involvement (podagra)', 'Urate crystals in synovial fluid'],
          reasoning: 'Deposition of monosodium urate microcrystals inducing neutrophilic active synovitis.',
          recommendations: { labs: ['Serum Uric acid', 'Arthrocentesis crystal analysis'], imaging: ['Joint X-Ray'], meds: ['Indomethacin 50mg PO TID', 'Colchicine 1.2mg then 0.6mg'], referral: 'Rheumatology' }
        },
        'Acute Pseudogout (CPPD)': {
          icd10: 'M11.9',
          evidence: ['Acute monoarticular joint flare (freq. knee)', 'Rhomboid positive birefringent crystal fluid'],
          reasoning: 'Calcium pyrophosphate dihydrate crystals accumulating within the joint spacing.',
          recommendations: { labs: ['Arthrocentesis', 'TSH/Ferritin'], imaging: ['Joint film showing chondrocalcinosis'], meds: ['NSAIDs', 'Intra-articular triamcinolone'], referral: 'Rheumatology' }
        },
        'Rheumatoid Arthritis Flare': {
          icd10: 'M06.9',
          evidence: ['Symmetric polyarticular pain/swelling', 'Morning stiffness lasting greater than 1 hour', 'Positive rheumatoid factor and anti-CCP'],
          reasoning: 'Chronic systemic autoimmune pathways forming synovial swelling of the joints.',
          recommendations: { labs: ['Rheumatoid Factor', 'Anti-CCP Antibodies', 'CRP', 'ESR'], imaging: ['Hand/Foot plain radiographs'], meds: ['Methotrexate PO weekly', 'Prednisone bridge'], referral: 'Rheumatology' }
        },
        'Systemic Lupus Erythematosus': {
          icd10: 'M32.9',
          evidence: ['Symmetric polyarthritis', 'Symmetric facial malar rash', 'Systemic fever/fatigue'],
          reasoning: 'Multiorgan clinical autoantibodies targeting cellular components.',
          recommendations: { labs: ['ANA screen', 'Anti-dsDNA', 'Anti-Smith', 'Complements C3/C4'], imaging: [], meds: ['Hydroxychloroquine 200mg', 'Prednisone'], referral: 'Rheumatology' }
        },
        'Spinal Epidural Abscess': {
          icd10: 'G06.1',
          evidence: ['Severe localized spinal tenderness', 'Fever and chills', 'History of intravenous drug use'],
          reasoning: 'Infectious accumulation in the epidural space risking irreversible cord compression.',
          recommendations: { labs: ['Blood cultures x2', 'ESR/CRP', 'CBC'], imaging: ['MRI Spine with and without Gadolinium (STAT)'], meds: ['Vancomycin IV + Cefepime IV'], referral: 'Neurosurgery / Spine specialist (STAT)' }
        },
        'Vertebral Osteomyelitis': {
          icd10: 'M46.2',
          evidence: ['Constant spinal pain worse when recumbent', 'Fever/chills', 'Spine focal pain'],
          reasoning: 'Bacterial infective seeding of the vertebral bones or vertebral disk space.',
          recommendations: { labs: ['Blood cultures', 'CT-guided bone biopsy', 'ESR'], imaging: ['Spine MRI'], meds: ['Tailored long-term IV antibiotics'], referral: 'Infectious Disease' }
        }
      };

      // SELECT SPECIFIED COMBINATIONS MATCH
      let selectedMatches: Array<{ name: string, icd10: string, probability: number, priority: 'HIGH' | 'MODERATE' | 'RULE OUT' }> = [];

      if (isCardioGeneral) {
        selectedMatches = [
          { name: 'Acute Coronary Syndrome', icd10: 'I24.9', probability: 85, priority: 'HIGH' },
          { name: 'ST-Elevation Myocardial Infarction', icd10: 'I21.9', probability: 78, priority: 'HIGH' },
          { name: 'Non-ST-Elevation Myocardial Infarction', icd10: 'I21.4', probability: 55, priority: 'MODERATE' },
          { name: 'Unstable Angina', icd10: 'I20.0', probability: 40, priority: 'MODERATE' },
          { name: 'Pulmonary Embolism', icd10: 'I26.9', probability: 25, priority: 'RULE OUT' }
        ];
      } else if (isCardioGI) {
        selectedMatches = [
          { name: 'Gastroesophageal Reflux Disease', icd10: 'K21.9', probability: 80, priority: 'HIGH' },
          { name: 'Peptic Ulcer Disease', icd10: 'K27.9', probability: 50, priority: 'MODERATE' },
          { name: 'Gastritis', icd10: 'K29.7', probability: 35, priority: 'MODERATE' },
          { name: 'Acute Coronary Syndrome', icd10: 'I24.9', probability: 20, priority: 'RULE OUT' },
          { name: 'Gastroesophageal Reflux Disease', icd10: 'K21.9', probability: 10, priority: 'RULE OUT' } // duplicate check backup
        ];
      } else if (isCardioRespSharp) {
        selectedMatches = [
          { name: 'Pulmonary Embolism', icd10: 'I26.9', probability: 75, priority: 'HIGH' },
          { name: 'Pneumothorax', icd10: 'J93.9', probability: 45, priority: 'MODERATE' },
          { name: 'Acute Coronary Syndrome', icd10: 'I24.9', probability: 30, priority: 'RULE OUT' },
          { name: 'Community Acquired Pneumonia', icd10: 'J18.9', probability: 25, priority: 'RULE OUT' },
          { name: 'COPD Exacerbation', icd10: 'J44.1', probability: 12, priority: 'RULE OUT' }
        ];
      } else if (isCardioPalpSyncope) {
        selectedMatches = [
          { name: 'Atrial Fibrillation', icd10: 'I48.9', probability: 80, priority: 'HIGH' },
          { name: 'Supraventricular Tachycardia', icd10: 'I47.1', probability: 60, priority: 'MODERATE' },
          { name: 'Ventricular Tachycardia', icd10: 'I47.2', probability: 35, priority: 'MODERATE' },
          { name: 'Acute Coronary Syndrome', icd10: 'I24.9', probability: 25, priority: 'RULE OUT' },
          { name: 'Heart Failure Decompensation', icd10: 'I50.9', probability: 15, priority: 'RULE OUT' }
        ];
      } else if (isRespAsthma) {
        selectedMatches = [
          { name: 'Acute Asthma Exacerbation', icd10: 'J45.901', probability: 92, priority: 'HIGH' },
          { name: 'COPD Exacerbation', icd10: 'J44.1', probability: 35, priority: 'MODERATE' },
          { name: 'Allergic Reaction', icd10: 'T78.4', probability: 20, priority: 'RULE OUT' },
          { name: 'Community Acquired Pneumonia', icd10: 'J18.9', probability: 15, priority: 'RULE OUT' },
          { name: 'Seasonal Influenza', icd10: 'J11', probability: 10, priority: 'RULE OUT' }
        ];
      } else if (isRespCVSOverload) {
        selectedMatches = [
          { name: 'Heart Failure Decompensation', icd10: 'I50.9', probability: 90, priority: 'HIGH' },
          { name: 'Chronic Kidney Disease Progression', icd10: 'N18.9', probability: 50, priority: 'MODERATE' },
          { name: 'Cirrhosis with Ascites', icd10: 'K74.60', probability: 20, priority: 'RULE OUT' },
          { name: 'Acute Kidney Injury', icd10: 'N17.9', probability: 15, priority: 'RULE OUT' },
          { name: 'ST-Elevation Myocardial Infarction', icd10: 'I21.9', probability: 10, priority: 'RULE OUT' }
        ];
      } else if (isRespPneumonia) {
        selectedMatches = [
          { name: 'Community Acquired Pneumonia', icd10: 'J18.9', probability: 85, priority: 'HIGH' },
          { name: 'Acute Bronchitis', icd10: 'J20.9', probability: 45, priority: 'MODERATE' },
          { name: 'COPD Exacerbation', icd10: 'J44.1', probability: 30, priority: 'RULE OUT' },
          { name: 'COVID-19 Infection', icd10: 'U07.1', probability: 22, priority: 'RULE OUT' },
          { name: 'Seasonal Influenza', icd10: 'J11.1', probability: 12, priority: 'RULE OUT' }
        ];
      } else if (isViralFlu) {
        selectedMatches = [
          { name: 'COVID-19 Infection', icd10: 'U07.1', probability: 70, priority: 'HIGH' },
          { name: 'Seasonal Influenza', icd10: 'J11.1', probability: 65, priority: 'MODERATE' },
          { name: 'Viral Upper Respiratory Infection', icd10: 'J06.9', probability: 50, priority: 'MODERATE' },
          { name: 'Community Acquired Pneumonia', icd10: 'J18.9', probability: 25, priority: 'RULE OUT' },
          { name: 'Acute Bronchitis', icd10: 'J20.9', probability: 18, priority: 'RULE OUT' }
        ];
      } else if (isSevereHypoxemicResp) {
        selectedMatches = [
          { name: 'Severe Pneumonia with Hypoxemia', icd10: 'J18.9', probability: 88, priority: 'HIGH' },
          { name: 'Acute Respiratory Distress Syndrome', icd10: 'J80', probability: 55, priority: 'MODERATE' },
          { name: 'Pulmonary Embolism', icd10: 'I26.9', probability: 30, priority: 'RULE OUT' },
          { name: 'COPD Exacerbation', icd10: 'J44.1', probability: 22, priority: 'RULE OUT' },
          { name: 'Community Acquired Pneumonia', icd10: 'J18.9', probability: 15, priority: 'RULE OUT' }
        ];
      } else if (isGIBiliary) {
        selectedMatches = [
          { name: 'Acute Cholecystitis', icd10: 'K81.9', probability: 75, priority: 'HIGH' },
          { name: 'Biliary Colic', icd10: 'K80.5', probability: 55, priority: 'MODERATE' },
          { name: 'Acute Hepatitis', icd10: 'K75.9', probability: 25, priority: 'RULE OUT' },
          { name: 'Gastritis', icd10: 'K29.7', probability: 18, priority: 'RULE OUT' },
          { name: 'Peptic Ulcer Disease', icd10: 'K27.9', probability: 12, priority: 'RULE OUT' }
        ];
      } else if (isGIRLQ) {
        selectedMatches = [
          { name: 'Acute Appendicitis', icd10: 'K35.80', probability: 85, priority: 'HIGH' },
          { name: 'Mesenteric Adenitis', icd10: 'I88.0', probability: 20, priority: 'RULE OUT' },
          { name: 'Acute Gastroenteritis', icd10: 'A09', probability: 18, priority: 'RULE OUT' },
          { name: 'Gastritis', icd10: 'K29.7', probability: 12, priority: 'RULE OUT' },
          { name: 'Peptic Ulcer Disease', icd10: 'K27.9', probability: 10, priority: 'RULE OUT' }
        ];
      } else if (isGIEpigastricBurning) {
        selectedMatches = [
          { name: 'Peptic Ulcer Disease', icd10: 'K27.9', probability: 70, priority: 'HIGH' },
          { name: 'Gastroesophageal Reflux Disease', icd10: 'K21.9', probability: 55, priority: 'MODERATE' },
          { name: 'Gastritis', icd10: 'K29.7', probability: 40, priority: 'MODERATE' },
          { name: 'Acute Coronary Syndrome', icd10: 'I24.9', probability: 22, priority: 'RULE OUT' },
          { name: 'Heart Failure Decompensation', icd10: 'I50.9', probability: 12, priority: 'RULE OUT' }
        ];
      } else if (isGIGastroenteritis) {
        selectedMatches = [
          { name: 'Acute Gastroenteritis', icd10: 'A09', probability: 80, priority: 'HIGH' },
          { name: 'Acute Food Poisoning', icd10: 'A05.9', probability: 60, priority: 'MODERATE' },
          { name: 'Gastritis', icd10: 'K29.7', probability: 25, priority: 'RULE OUT' },
          { name: 'Peptic Ulcer Disease', icd10: 'K27.9', probability: 18, priority: 'RULE OUT' },
          { name: 'Acute Appendicitis', icd10: 'K35.80', probability: 12, priority: 'RULE OUT' }
        ];
      } else if (isGIInvasiveDiarrhea) {
        selectedMatches = [
          { name: 'Bacterial Dysentery', icd10: 'A03.9', probability: 75, priority: 'HIGH' },
          { name: 'Ulcerative Colitis Flare', icd10: 'K51.9', probability: 30, priority: 'RULE OUT' },
          { name: 'Clostridioides difficile Colitis', icd10: 'A04.7', probability: 25, priority: 'RULE OUT' },
          { name: 'Acute Gastroenteritis', icd10: 'A09', probability: 18, priority: 'RULE OUT' },
          { name: 'Gastritis', icd10: 'K29.7', probability: 10, priority: 'RULE OUT' }
        ];
      } else if (isNeuroMigraine) {
        selectedMatches = [
          { name: 'Acute Migraine Exacerbation', icd10: 'G43.909', probability: 88, priority: 'HIGH' },
          { name: 'Tension Headache', icd10: 'G44.2', probability: 15, priority: 'RULE OUT' },
          { name: 'Acute Bacterial Meningitis', icd10: 'G03.9', probability: 10, priority: 'RULE OUT' },
          { name: 'Viral Upper Respiratory Infection', icd10: 'J06.9', probability: 8, priority: 'RULE OUT' },
          { name: 'Gastritis', icd10: 'K29.7', probability: 5, priority: 'RULE OUT' }
        ];
      } else if (isNeuroSAH) {
        selectedMatches = [
          { name: 'Subarachnoid Hemorrhage', icd10: 'I60.9', probability: 70, priority: 'HIGH' },
          { name: 'Acute Bacterial Meningitis', icd10: 'G03.9', probability: 30, priority: 'RULE OUT' },
          { name: 'Acute Migraine Exacerbation', icd10: 'G43.909', probability: 22, priority: 'RULE OUT' },
          { name: 'Tension Headache', icd10: 'G44.2', probability: 15, priority: 'RULE OUT' },
          { name: 'Delirium', icd10: 'F05.9', probability: 10, priority: 'RULE OUT' }
        ];
      } else if (isNeuroVertigo) {
        selectedMatches = [
          { name: 'Benign Paroxysmal Positional Vertigo', icd10: 'H81.1', probability: 75, priority: 'HIGH' },
          { name: 'Vestibular Neuritis', icd10: 'H81.2', probability: 40, priority: 'MODERATE' },
          { name: 'Meniere Disease', icd10: 'H81.0', probability: 20, priority: 'RULE OUT' },
          { name: 'Tension Headache', icd10: 'G44.2', probability: 12, priority: 'RULE OUT' },
          { name: 'Seasonal Influenza', icd10: 'J11.1', probability: 8, priority: 'RULE OUT' }
        ];
      } else if (isNeuroConfusionElderly) {
        selectedMatches = [
          { name: 'Delirium', icd10: 'F05.9', probability: 60, priority: 'MODERATE' },
          { name: 'Sepsis secondary to Infection', icd10: 'A41.9', probability: 50, priority: 'MODERATE' },
          { name: 'Acute Bacterial Meningitis', icd10: 'G03.9', probability: 25, priority: 'RULE OUT' },
          { name: 'Urinary Tract Infection', icd10: 'N39.0', probability: 18, priority: 'RULE OUT' },
          { name: 'Seasonal Influenza', icd10: 'J11.1', probability: 12, priority: 'RULE OUT' }
        ];
      } else if (isRenalFluidOverload) {
        selectedMatches = [
          { name: 'Chronic Kidney Disease Progression', icd10: 'N18.9', probability: 75, priority: 'HIGH' },
          { name: 'Acute Kidney Injury', icd10: 'N17.9', probability: 50, priority: 'MODERATE' },
          { name: 'Heart Failure Decompensation', icd10: 'I50.9', probability: 40, priority: 'MODERATE' },
          { name: 'Urinary Tract Infection', icd10: 'N39.0', probability: 18, priority: 'RULE OUT' },
          { name: 'Acute Pyelonephritis', icd10: 'N12', probability: 12, priority: 'RULE OUT' }
        ];
      } else if (isRenalUTI) {
        selectedMatches = [
          { name: 'Urinary Tract Infection', icd10: 'N39.0', probability: 85, priority: 'HIGH' },
          { name: 'Acute Pyelonephritis', icd10: 'N12', probability: 35, priority: 'MODERATE' },
          { name: 'Acute Kidney Injury', icd10: 'N17.9', probability: 15, priority: 'RULE OUT' },
          { name: 'Chronic Kidney Disease Progression', icd10: 'N18.9', probability: 10, priority: 'RULE OUT' },
          { name: 'Sepsis secondary to Infection', icd10: 'A41.9', probability: 8, priority: 'RULE OUT' }
        ];
      } else if (isSepsisRigors) {
        selectedMatches = [
          { name: 'Sepsis secondary to Infection', icd10: 'A41.9', probability: 65, priority: 'MODERATE' },
          { name: 'Bacteremia', icd10: 'A49.9', probability: 55, priority: 'MODERATE' },
          { name: 'Severe Infection', icd10: 'A49.9', probability: 50, priority: 'MODERATE' },
          { name: 'Urinary Tract Infection', icd10: 'N39.0', probability: 22, priority: 'RULE OUT' },
          { name: 'Community Acquired Pneumonia', icd10: 'J18.9', probability: 18, priority: 'RULE OUT' }
        ];
      } else if (isBClinicalSymptoms) {
        selectedMatches = [
          { name: 'Pulmonary Tuberculosis', icd10: 'A15.0', probability: 70, priority: 'HIGH' },
          { name: 'Lymphoma', icd10: 'C81.9', probability: 25, priority: 'RULE OUT' },
          { name: 'Human Immunodeficiency Virus Infection', icd10: 'B24', probability: 15, priority: 'RULE OUT' },
          { name: 'Community Acquired Pneumonia', icd10: 'J18.9', probability: 12, priority: 'RULE OUT' },
          { name: 'Seasonal Influenza', icd10: 'J11.1', probability: 10, priority: 'RULE OUT' }
        ];
      } else if (isGeneralAnemiaCachexia) {
        selectedMatches = [
          { name: 'Iron Deficiency Anemia', icd10: 'D50.9', probability: 70, priority: 'HIGH' },
          { name: 'Primary Malignancy evaluation', icd10: 'C80.9', probability: 30, priority: 'RULE OUT' },
          { name: 'Anemia of Chronic Disease', icd10: 'D63.8', probability: 25, priority: 'RULE OUT' },
          { name: 'Gastroesophageal Reflux Disease', icd10: 'K21.9', probability: 15, priority: 'RULE OUT' },
          { name: 'Chronic Kidney Disease Progression', icd10: 'N18.9', probability: 10, priority: 'RULE OUT' }
        ];
      } else if (isMSKMonoarticularSep) {
        selectedMatches = [
          { name: 'Septic Arthritis', icd10: 'M00.9', probability: 70, priority: 'HIGH' },
          { name: 'Acute Gouty Arthritis Flare', icd10: 'M10.9', probability: 45, priority: 'MODERATE' },
          { name: 'Acute Pseudogout (CPPD)', icd10: 'M11.9', probability: 25, priority: 'RULE OUT' },
          { name: 'Rheumatoid Arthritis Flare', icd10: 'M06.9', probability: 15, priority: 'RULE OUT' },
          { name: 'Anemia of Chronic Disease', icd10: 'D63.8', probability: 10, priority: 'RULE OUT' }
        ];
      } else if (isMSKPolySymmetric) {
        selectedMatches = [
          { name: 'Rheumatoid Arthritis Flare', icd10: 'M06.9', probability: 75, priority: 'HIGH' },
          { name: 'Systemic Lupus Erythematosus', icd10: 'M32.9', probability: 25, priority: 'RULE OUT' },
          { name: 'Anemia of Chronic Disease', icd10: 'D63.8', probability: 18, priority: 'RULE OUT' },
          { name: 'Chronic Kidney Disease Progression', icd10: 'N18.9', probability: 10, priority: 'RULE OUT' },
          { name: 'Iron Deficiency Anemia', icd10: 'D50.9', probability: 8, priority: 'RULE OUT' }
        ];
      } else if (isMSKBackAbscess) {
        selectedMatches = [
          { name: 'Spinal Epidural Abscess', icd10: 'G06.1', probability: 55, priority: 'MODERATE' },
          { name: 'Vertebral Osteomyelitis', icd10: 'M46.2', probability: 50, priority: 'MODERATE' },
          { name: 'Sepsis secondary to Infection', icd10: 'A41.9', probability: 30, priority: 'RULE OUT' },
          { name: 'Urinary Tract Infection', icd10: 'N39.0', probability: 15, priority: 'RULE OUT' },
          { name: 'Acute Kidney Injury', icd10: 'N17.9', probability: 10, priority: 'RULE OUT' }
        ];
      } else {
        // Fallback matching
        selectedMatches = [
          { name: 'Gastroesophageal Reflux Disease', icd10: 'K21.9', probability: 60, priority: 'MODERATE' },
          { name: 'Seasonal Influenza', icd10: 'J11.1', probability: 55, priority: 'MODERATE' },
          { name: 'Tension Headache', icd10: 'G44.2', probability: 45, priority: 'MODERATE' },
          { name: 'Urinary Tract Infection', icd10: 'N39.0', probability: 30, priority: 'RULE OUT' },
          { name: 'Gastritis', icd10: 'K29.7', probability: 20, priority: 'RULE OUT' }
        ];
      }

      // Adjust probabilities based on labs if includeLabs is enabled and active patient has abnormal lab findings
      if (includeLabs && selectedPatient) {
        const labs = selectedPatient.labResults || selectedPatient.labs || [];
        
        labs.forEach((lab: any) => {
          const status = lab.status || '';
          const testName = (lab.test || lab.name || '').toLowerCase();
          const resultVal = lab.result || '';
          
          if (status === 'High' || status === 'Abnormal' || status === 'Low' || status === 'critical' || status === 'high' || status === 'low' || status === 'abnormal') {
            // Troponin high → increase cardiac diagnoses
            if (testName.includes('troponin')) {
              selectedMatches.forEach((r: any) => {
                if (['Acute Coronary Syndrome', 'STEMI', 'NSTEMI', 'Myocardial Infarction'].some(d => r.name.includes(d))) {
                  r.probability = Math.min(98, r.probability + 10);
                }
              });
            }
            
            // HbA1c high → increase diabetes complications
            if (testName.includes('hba1c') && parseFloat(resultVal) > 7) {
              selectedMatches.forEach((r: any) => {
                if (['Diabetic Nephropathy', 'Diabetic Retinopathy', 'Diabetic Neuropathy'].some(d => r.name.includes(d))) {
                  r.probability = Math.min(95, r.probability + 8);
                }
              });
            }
            
            // Creatinine/eGFR abnormal → increase CKD
            if (testName.includes('creatinine') || testName.includes('egfr')) {
              selectedMatches.forEach((r: any) => {
                if (r.name.includes('Chronic Kidney Disease') || r.name.includes('Renal')) {
                  r.probability = Math.min(95, r.probability + 12);
                }
              });
            }
            
            // WBC high → increase infection
            if (testName.includes('wbc') && parseFloat(resultVal) > 11) {
              selectedMatches.forEach((r: any) => {
                if (['Sepsis', 'Pneumonia', 'Infection', 'Appendicitis', 'Cholecystitis', 'UTI'].some(d => r.name.includes(d))) {
                  r.probability = Math.min(95, r.probability + 7);
                }
              });
            }
            
            // D-dimer high → increase PE/DVT
            if (testName.includes('d-dimer')) {
              selectedMatches.forEach((r: any) => {
                if (['Pulmonary Embolism', 'DVT'].some(d => r.name.includes(d))) {
                  r.probability = Math.min(95, r.probability + 15);
                }
              });
            }
            
            // BNP high → increase HF
            if (testName.includes('bnp')) {
              selectedMatches.forEach((r: any) => {
                if (r.name.includes('Heart Failure')) {
                  r.probability = Math.min(98, r.probability + 12);
                }
              });
            }
          }
        });
      }

      if (includeImaging && selectedPatient?.imaging) {
        selectedPatient.imaging.forEach((img: any) => {
          if (img.findings?.toLowerCase().includes('infiltrate')) {
            selectedMatches.forEach((r: any) => {
              if (r.name.includes('Pneumonia')) {
                r.probability = Math.min(98, r.probability + 10);
              }
            });
          }
          if (img.findings?.toLowerCase().includes('effusion')) {
            selectedMatches.forEach((r: any) => {
              if (r.name.includes('Heart Failure')) {
                r.probability = Math.min(98, r.probability + 8);
              }
            });
          }
        });
      }

      // Populate candidates dynamically with evidence, reasoning and recommendations
      const final: DiagnosticResult[] = selectedMatches.map((m, idx) => {
        const preset = DIAGNOSES_PRESETS[m.name] || {
          icd10: m.icd10,
          evidence: ['Symptom presentation reported by subject', 'Clinical analysis patterns match'],
          reasoning: 'Evaluation indicates typical diagnostic attributes correlating with ' + m.name + '.',
          recommendations: { labs: ['CBC', 'BMP'], imaging: [], meds: ['Supportive Care'], referral: 'Primary Care Specialist' }
        };

        const dynamicEvs: string[] = [];
        const fDet = getSymptomDetailsLocal('Fever');
        const dDet = getSymptomDetailsLocal('Dyspnea');
        const cDet = getSymptomDetailsLocal('Cough');
        const cpDet = getSymptomDetailsLocal('Chest Pain');
        const abDet = getSymptomDetailsLocal('Abdominal Pain');
        const edDet = getSymptomDetailsLocal('Edema');
        const hdDet = getSymptomDetailsLocal('Headache');

        if (hasSymptom('Fever') && fDet.temp) {
          dynamicEvs.push(`Documented pyrexia: ${fDet.temp}°C`);
        }
        if (hasSymptom('Dyspnea') && dDet.o2sat) {
          dynamicEvs.push(`Oxygenation deficit: SpO2 ${dDet.o2sat}%`);
        }
        if (hasSymptom('Chest Pain')) {
          if (cpDet.character) dynamicEvs.push(`Chest pain quality: ${cpDet.character}`);
          if (cpDet.location) dynamicEvs.push(`Substernal region localized to ${cpDet.location}`);
        }
        if (hasSymptom('Cough') && cDet.type) {
          dynamicEvs.push(`Cough representation: ${cDet.type}`);
        }
        if (hasSymptom('Abdominal Pain') && abDet.location) {
          dynamicEvs.push(`Abdominal focal tenderness: ${abDet.location}`);
        }
        if (hasSymptom('Edema') && edDet.grade) {
          dynamicEvs.push(`Lower limb swelling: Grade ${edDet.grade} pitting edema`);
        }
        if (hasSymptom('Headache') && hdDet.character) {
          dynamicEvs.push(`Cephalea presentation: ${hdDet.character}`);
        }

        const combinedEvidences = Array.from(new Set([...dynamicEvs, ...preset.evidence])).slice(0, 4);

        return {
          id: `dx_${idx}_` + Date.now(),
          name: m.name,
          icd10: m.icd10,
          probability: m.probability,
          priority: m.probability > 70 ? 'HIGH' : m.probability >= 30 ? 'MODERATE' : 'RULE OUT',
          evidence: combinedEvidences,
          reasoning: preset.reasoning,
          recommendations: preset.recommendations
        };
      });

      setResults(final);
      setSelectedResultsForSave(final.filter(r => r.priority === 'HIGH').slice(0, 2).map(r => r.id));
      setSelectedResultsForShare(final.slice(0, 3).map(r => r.id));
      setIsAnalyzing(false);

      const session: DiagnosisSession = {
        id: 'sess_' + Date.now(),
        patientId: selectedPatient?.id || 'anon',
        patientName: selectedPatient?.name || 'Anonymous',
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        symptoms: selectedSymptoms.map(s => s.name),
        topDiagnosis: final[0].name,
        results: final
      };
      const updatedSessions = [session, ...sessions].slice(0, 10);
      setSessions(updatedSessions);
      localStorage.setItem('icdss_diagnosis_sessions', JSON.stringify(updatedSessions));
    }, 1500);
  };

  const showToastMsg = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSaveToRecord = () => {
    if (!selectedPatient || !results) return;
    const selected = results.filter(r => selectedResultsForSave.includes(r.id));
    
    // Get existing patients
    const patients = JSON.parse(localStorage.getItem('icdss_patients') || localStorage.getItem('patients') || JSON.stringify(MOCK_PATIENTS));
    
    const today = new Date().toISOString().split('T')[0];
    const timestamp = new Date().toISOString();

    const updated = patients.map((p: Patient) => {
      if (p.mrn === selectedPatient.mrn) {
        const newHistoryEntries = selected.map(dx => ({
          name: dx.name,
          icd10: dx.icd10,
          source: 'Smart Diagnosis — AI-Assisted',
          date: today,
          probability: dx.probability,
          priority: dx.priority,
          addedBy: 'Dr. Sarah Ahmed'
        }));

        const newVisit: PastVisit = {
          id: 'v-' + Date.now(),
          date: today,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'Consultation',
          department: 'Internal Medicine',
          doctor: 'Dr. Sarah Ahmed',
          diagnosis: {
            name: selected[0]?.name || 'Clinical Case',
            code: selected[0]?.icd10 || '---'
          },
          status: 'completed',
          summary: `Smart Diagnosis evaluation. Symptoms: ${selectedSymptoms.map(s => s.name).join(', ')}. Confirmed diagnoses: ${selected.map(s => s.name).join(', ')}.`
        };

        let currentHistory = p.medicalHistory || [];
        if (currentHistory.length === 0 && p.diagnosis && p.diagnosis.length > 0) {
          currentHistory = p.diagnosis.map((d: any) => ({
            name: d.name || 'Chronic Condition',
            icd10: d.code || d.icd10 || '---',
            source: undefined,
            date: d.date || '2019'
          }));
        }

        return {
          ...p,
          lastVisit: today,
          lastDiagnosis: selected[0]?.name || p.lastDiagnosis,
          diagnosis: [...(p.diagnosis || []), ...selected.map(dx => ({ name: dx.name, code: dx.icd10, date: today, source: 'Smart Diagnosis' }))],
          medicalHistory: [...currentHistory, ...newHistoryEntries],
          history: [...(p.history || []), ...selected.map(dx => ({
            date: today,
            diagnosis: dx.name,
            icd10: dx.icd10,
            status: 'Active',
            notes: 'Smart Diagnosis Entry',
            symptoms: selectedSymptoms.map(s => s.name),
            source: 'Smart Diagnosis'
          }))],
          pastVisits: [newVisit, ...(p.pastVisits || [])]
        };
      }
      return p;
    });

    localStorage.setItem('icdss_patients', JSON.stringify(updated));
    localStorage.setItem('patients', JSON.stringify(updated));
    localStorage.setItem('hospital_patients', JSON.stringify(updated));
    
    // Also update current state
    const newlyUpdatedPatient = updated.find((p: Patient) => p.mrn === selectedPatient.mrn);
    if (newlyUpdatedPatient) setSelectedPatient(newlyUpdatedPatient);

    window.dispatchEvent(new Event('patients-updated'));

    setShowSaveModal(false);
    showToastMsg(`${selected.length} diagnoses saved to ${selectedPatient.name}'s record`);
  };

  const deleteMedicalHistoryEntry = (entryId: string, entryName?: string) => {
    if (!selectedPatient) return;
    const nameToDisplay = entryName || 'this diagnosis';
    console.log('DELETE ACTION TRIGGERED');
    try {
      const pts = JSON.parse(localStorage.getItem('icdss_patients') || localStorage.getItem('patients') || localStorage.getItem('hospital_patients') || '[]');
      const idx = pts.findIndex((p: any) => p.mrn === selectedPatient.mrn);
      if (idx !== -1) {
        pts[idx].medicalHistory = (pts[idx].medicalHistory || []).filter((h: any) => h.id !== entryId && h.name !== entryName);
        pts[idx].diagnosis = (pts[idx].diagnosis || []).filter((d: any) => d.id !== entryId && d.name !== entryName && d.code !== entryId && d.icd10 !== entryId);
        
        const jsonData = JSON.stringify(pts);
        localStorage.setItem('icdss_patients', jsonData);
        localStorage.setItem('patients', jsonData);
        localStorage.setItem('hospital_patients', jsonData);
        
        setSelectedPatient({...pts[idx]});
        window.dispatchEvent(new Event('patients-updated'));
        showToastMsg(`Deleted "${nameToDisplay}"`);
      }
    } catch (e) { console.error(e); }
  };

  const getStatusColor = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'normal') return 'emerald';
    if (s === 'high' || s === 'critical') return 'red';
    if (s === 'low' || s === 'elevated' || s === 'amber' || s === 'flagged') return 'amber';
    return 'emerald';
  };

  // Helper to determine status based on result and range
  const determineStatus = (test: string, result: string, range: string) => {
    if (!range || range === '-') return 'Normal';
    try {
      const [low, high] = range.replace(/[^0-9.-]/g, '|').split('|').filter(x => x).map(Number);
      const val = parseFloat(result);
      if (isNaN(val) || isNaN(low) || isNaN(high)) return 'Normal';
      if (val < low) return 'Low';
      if (val > high) return 'High';
      return 'Normal';
    } catch {
      return 'Normal';
    }
  };

  // Edit lab result
  const handleEditLab = (lab: any) => {
    if (!selectedPatient) return;
    
    // For simplicity, use prompt to get new value
    const newResult = window.prompt('Enter new result value:', lab.result);
    if (newResult && newResult !== lab.result) {
      const baseLabs = selectedPatient.labResults || selectedPatient.labs || [];
      const labsToUse = baseLabs.length > 0 ? baseLabs : [
        { id: 'def-1', test: 'Serum Troponin I', name: 'Serum Troponin I', result: '0.04', unit: 'ng/mL', status: 'Normal', range: '0.00-0.04', date: '2026-05-10', notes: '' },
        { id: 'def-2', test: 'HbA1c Glycohemoglobin', name: 'HbA1c Glycohemoglobin', result: '7.8', unit: '%', status: 'High', range: '<5.7', date: '2026-05-10', notes: '' },
        { id: 'def-3', test: 'Serum Potassium (K+)', name: 'Serum Potassium (K+)', result: '3.1', unit: 'mEq/L', status: 'Low', range: '3.5-5.0', date: '2026-05-10', notes: '' },
        { id: 'def-4', test: 'C-Reactive Protein (CRP)', name: 'C-Reactive Protein (CRP)', result: '42.1', unit: 'mg/L', status: 'High', range: '<8.0', date: '2026-05-10', notes: '' },
        { id: 'def-5', test: 'White Blood Cell Count', name: 'White Blood Cell Count', result: '12.4', unit: 'x10^9/L', status: 'Elevated', range: '4.5-11.0', date: '2026-05-10', notes: '' },
        { id: 'def-6', test: 'Hemoglobin (Hgb)', name: 'Hemoglobin (Hgb)', result: '13.8', unit: 'g/dL', status: 'Normal', range: '12.0-16.0', date: '2026-05-10', notes: '' }
      ];
      const updatedLabs = labsToUse.map((l: any) => {
        const checkId = l.id || `lab-${l.test || l.name}`;
        if (checkId === lab.id) {
          return { ...l, result: newResult, status: determineStatus(l.test || l.name || '', newResult, l.range || '') };
        }
        return l;
      });
      
      // Save to localStorage
      const allPatients = JSON.parse(localStorage.getItem('icdss_patients') || localStorage.getItem('patients') || '[]');
      const idx = allPatients.findIndex((p: any) => p.mrn === selectedPatient.mrn);
      if (idx !== -1) {
        allPatients[idx].labResults = updatedLabs;
        allPatients[idx].labs = updatedLabs;
        const jsonData = JSON.stringify(allPatients);
        localStorage.setItem('icdss_patients', jsonData);
        localStorage.setItem('patients', jsonData);
        setSelectedPatient({ ...allPatients[idx] });
      }
    }
  };

  // View lab details
  const handleViewLab = (lab: any) => {
    alert(`
Lab Test: ${lab.test}
Result: ${lab.result} ${lab.unit}
Normal Range: ${lab.range}
Status: ${lab.status}
Date: ${lab.date || 'N/A'}
    `.trim());
  };

  const handleViewFullArchive = () => {
    if (!selectedPatient) return;
    setShowArchiveModal(true);
  };

  const getNormalBorderlineAbnormal = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'normal') return { label: 'Normal', color: 'bg-emerald-50 text-emerald-700 border-emerald-100', dot: 'bg-emerald-500' };
    if (s === 'high' || s === 'critical' || s === 'abnormal' || s === 'dangerous' || s === 'elevated') {
      return { label: 'Abnormal', color: 'bg-red-50 text-red-700 border-red-100', dot: 'bg-red-500' };
    }
    return { label: 'Borderline', color: 'bg-amber-50 text-amber-700 border-amber-100', dot: 'bg-amber-500' };
  };

  const getTrendArrow = (testName: string, result: string) => {
    const name = testName.toLowerCase();
    const val = parseFloat(result);
    if (isNaN(val)) {
      return <ArrowRight size={14} className="text-slate-400" title="Stable" />;
    }
    if (name.includes('troponin')) {
      if (val > 0.03) return <ArrowUp size={14} className="text-red-500 font-bold animate-pulse" title="Increased" />;
      return <ArrowRight size={14} className="text-emerald-500 font-bold" title="Stable" />;
    }
    if (name.includes('hba1c')) {
      if (val > 6.5) return <ArrowUp size={14} className="text-red-500 font-bold animate-pulse" title="Increased" />;
      return <ArrowRight size={14} className="text-emerald-500 font-bold" title="Stable" />;
    }
    if (name.includes('potassium')) {
      if (val < 3.5) return <ArrowDown size={14} className="text-amber-500 font-bold" title="Decreased" />;
      if (val > 5.0) return <ArrowUp size={14} className="text-red-500 font-bold animate-pulse" title="Increased" />;
      return <ArrowRight size={14} className="text-emerald-500 font-bold" title="Stable" />;
    }
    if (name.includes('crp')) {
      if (val > 10.0) return <ArrowUp size={14} className="text-red-500 font-bold animate-pulse" title="Increased" />;
      return <ArrowRight size={14} className="text-emerald-500 font-bold" title="Stable" />;
    }
    if (name.includes('wbc') || name.includes('white blood')) {
      if (val > 11.0) return <ArrowUp size={14} className="text-red-500 font-bold animate-pulse" title="Increased" />;
      if (val < 4.0) return <ArrowDown size={14} className="text-amber-500 font-bold" title="Decreased" />;
      return <ArrowRight size={14} className="text-[#1a6b6b] font-bold" title="Stable" />;
    }
    return <ArrowRight size={14} className="text-slate-400" title="Stable" />;
  };

  // Delete lab result
  const deleteLabResult = (labId: string) => {
    console.log('DELETE BUTTON CLICKED - deleteLabResult labId:', labId);
    console.log('DELETE ACTION TRIGGERED');
    if (!selectedPatient) return;
    
    const baseLabs = selectedPatient.labResults || selectedPatient.labs || [];
    const labsToUse = baseLabs.length > 0 ? baseLabs : [
      { id: 'def-1', test: 'Serum Troponin I', name: 'Serum Troponin I', result: '0.04', unit: 'ng/mL', status: 'Normal', range: '0.00-0.04', date: '2026-05-10', notes: '' },
      { id: 'def-2', test: 'HbA1c Glycohemoglobin', name: 'HbA1c Glycohemoglobin', result: '7.8', unit: '%', status: 'High', range: '<5.7', date: '2026-05-10', notes: '' },
      { id: 'def-3', test: 'Serum Potassium (K+)', name: 'Serum Potassium (K+)', result: '3.1', unit: 'mEq/L', status: 'Low', range: '3.5-5.0', date: '2026-05-10', notes: '' },
      { id: 'def-4', test: 'C-Reactive Protein (CRP)', name: 'C-Reactive Protein (CRP)', result: '42.1', unit: 'mg/L', status: 'High', range: '<8.0', date: '2026-05-10', notes: '' },
      { id: 'def-5', test: 'White Blood Cell Count', name: 'White Blood Cell Count', result: '12.4', unit: 'x10^9/L', status: 'Elevated', range: '4.5-11.0', date: '2026-05-10', notes: '' },
      { id: 'def-6', test: 'Hemoglobin (Hgb)', name: 'Hemoglobin (Hgb)', result: '13.8', unit: 'g/dL', status: 'Normal', range: '12.0-16.0', date: '2026-05-10', notes: '' }
    ];
    const updatedLabs = labsToUse.filter((l: any) => {
      const checkId = l.id || `lab-${l.test || l.name}`;
      return checkId !== labId;
    });
    
    const allPatients = JSON.parse(localStorage.getItem('icdss_patients') || localStorage.getItem('patients') || localStorage.getItem('hospital_patients') || '[]');
    const idx = allPatients.findIndex((p: any) => p.mrn === selectedPatient.mrn);
    if (idx !== -1) {
      allPatients[idx].labResults = updatedLabs;
      allPatients[idx].labs = updatedLabs;
      const jsonData = JSON.stringify(allPatients);
      localStorage.setItem('icdss_patients', jsonData);
      localStorage.setItem('patients', jsonData);
      localStorage.setItem('hospital_patients', jsonData);
      setSelectedPatient({ ...allPatients[idx] });
      window.dispatchEvent(new Event('patients-updated'));
    }
  };

  const handleDeleteLab = (labId: string) => {
    deleteLabResult(labId);
  };

  const getShareDiagnosisReportText = (diagnoses: any[]) => {
    if (!selectedPatient) return '';
    const symptomsList = selectedSymptoms.map(s => s.name).join(', ') || 'None';
    const diagnosisList = diagnoses.map((d, i) => 
      `${i + 1}. ${d.name} (ICD-10: ${d.icd10 || ''}) — ${d.probability || d.value || 0}%`
    ).join('\n');
    return `Dear Doctor,

I would like your expert opinion on the following case:

Patient: ${selectedPatient.name}
MRN: ${selectedPatient.mrn}
Age: ${selectedPatient.age || '—'} | Gender: ${selectedPatient.gender || '—'}

Presenting Symptoms:
${symptomsList}

Differential Diagnosis:

${diagnosisList}

Best regards,
Dr. Sarah Ahmed
Internal Medicine`;
  };

  const handleShare = () => {
    const selectedDoctor = sharingDoctorId;
    const customMessage = shareMessage;
    const diagnoses = results || [];

    if (!selectedDoctor || !selectedPatient || diagnoses.length === 0) return;

    const doctor = doctors.find(d => d.id === selectedDoctor);
    if (!doctor) return;

    // Get selected diagnoses from checkboxes
    const checkboxes = document.querySelectorAll<HTMLInputElement>('#share-modal-checkboxes input[type="checkbox"]');
    const selectedDiagnoses = diagnoses.filter((_, i) => checkboxes[i]?.checked);

    if (selectedDiagnoses.length === 0) {
      alert('Please select at least one diagnosis to share.');
      return;
    }

    const diagnosisListText = selectedDiagnoses.map((d, i) => 
      `${i + 1}. ${d.name} (ICD-10: ${d.icd10}) — ${d.probability}%`
    ).join('\n');

    const symptomsListText = selectedSymptoms.map(s => s.name).join(', ') || 'None';

    const optionalMessageBlock = customMessage ? `\n${customMessage}\n` : '';

    const reportBody = `Dear Dr. ${doctor.name},

I would like your expert opinion on the following case:

Patient: ${selectedPatient.name}
MRN: ${selectedPatient.mrn}
Age: ${selectedPatient.age || '—'} | Gender: ${selectedPatient.gender || '—'}

Presenting Symptoms:
${symptomsListText}

Differential Diagnosis:

${diagnosisListText}
${optionalMessageBlock}
Best regards,
Dr. Sarah Ahmed
Internal Medicine`;

    const newMessage: any = {
      id: 'msg-' + Date.now(),
      fromId: 'dr-001',
      from: 'dr-001',
      fromName: 'Dr. Sarah Ahmed',
      fromSpecialty: 'Internal Medicine',
      toId: doctor.id,
      to: doctor.id,
      toName: doctor.name,
      toSpecialty: doctor.specialty,
      subject: `Consultation: ${selectedPatient.name} — ${selectedDiagnoses[0]?.name || 'Diagnosis'}`,
      body: reportBody,
      type: 'diagnosis',
      attachedDiagnosis: {
        patientName: selectedPatient.name,
        patientMrn: selectedPatient.mrn,
        patientGender: selectedPatient.gender,
        patientAge: selectedPatient.age,
        diagnoses: selectedDiagnoses,
        results: selectedDiagnoses,
        symptoms: selectedSymptoms.map(s => s.name),
        date: new Date().toISOString().split('T')[0],
        attachmentName: shareAttachmentName,
      },
      isRead: false,
      isArchived: false,
      createdAt: new Date().toISOString(),
    };

    // Save to BOTH possible localStorage keys to ensure Messages page finds it
    const messages = JSON.parse(localStorage.getItem('icdss_messages') || '[]');
    messages.unshift(newMessage);
    localStorage.setItem('icdss_messages', JSON.stringify(messages));
    
    // Also save to a generic 'messages' key just in case
    localStorage.setItem('messages', JSON.stringify(messages));

    // Show success and close modal
    alert(`Consultation sent to Dr. ${doctor.name}. Please check Messages.`);
    setShowShareModal(false);
    
    // Dispatch update event to sync Messages view if mounted
    window.dispatchEvent(new Event('messages-updated'));
  };

  const handlePrint = () => {
    if (!selectedPatient || !results) return;
    const printWin = window.open('', '', 'width=800,height=900');
    if (!printWin) return;
    const content = `
      <html>
        <head>
          <title>ICDSS Medical Report - ${selectedPatient.name}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #1e293b; }
            .header { border-bottom: 2px solid #1a6b6b; padding-bottom: 20px; margin-bottom: 30px; }
            .h1 { color: #1a6b6b; margin: 0; font-size: 24px; }
            .section { margin-bottom: 25px; }
            .label { font-weight: bold; font-size: 11px; text-transform: uppercase; color: #64748b; margin-bottom: 5px; }
            .patient-box { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; background: #f8fafc; padding: 20px; border-radius: 10px; }
            .diagnosis-card { border: 1px solid #e2e8f0; padding: 15px; margin-bottom: 10px; border-radius: 8px; }
            .dx-header { display: flex; justify-content: space-between; align-items: center; }
            .dx-name { font-weight: bold; font-size: 16px; }
            .summary { margin-top: 40px; border-top: 1px dashed #cbd5e1; padding-top: 20px; font-style: italic; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="h1">ICDSS Hospital System - Clinical Report</h1>
          </div>
          <div class="section">
            <div class="label">Patient Demographics</div>
            <div class="patient-box">
              <div>
                <p><strong>Name:</strong> ${selectedPatient.name}</p>
                <p><strong>MRN:</strong> ${selectedPatient.mrn}</p>
              </div>
              <div>
                <p><strong>Age/Gender:</strong> ${selectedPatient.age}Y / ${selectedPatient.gender}</p>
              </div>
            </div>
          </div>
          <div class="section">
            <div class="label">Symptoms</div>
            <p>${selectedSymptoms.map(s => s.name).join(', ')}</p>
          </div>
          <div class="section">
            <div class="label">Differential Diagnoses</div>
            ${results.map(r => `
              <div class="diagnosis-card">
                <div class="dx-header">
                  <span class="dx-name">${r.name}</span>
                  <span style="font-weight: black; color: #1a6b6b;">${r.probability}%</span>
                </div>
                <p style="font-size: 10px; color: #64748b;">ICD-10: ${r.icd10}</p>
              </div>
            `).join('')}
          </div>
          <script>window.onload = () => { window.print(); }</script>
        </body>
      </html>
    `;
    printWin.document.write(content);
    printWin.document.close();
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('DELETE BUTTON CLICKED - deleteSession:', id);
    console.log('DELETE ACTION TRIGGERED');
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    localStorage.setItem('icdss_diagnosis_sessions', JSON.stringify(updated));
  };

  const deleteLabResultArchive = (labId: string) => {
    console.log('DELETE BUTTON CLICKED - deleteLabResultArchive labId:', labId);
    console.log('DELETE ACTION TRIGGERED');
    if (!selectedPatient) return;
    
    let labsList = selectedPatient.labs || selectedPatient.labResults || [];
    if (labsList.length === 0) {
      labsList = [
        { id: 'def-1', test: 'Serum Troponin I', name: 'Serum Troponin I', result: '0.04', unit: 'ng/mL', status: 'Normal', range: '0.00-0.04', date: '2026-05-10', notes: '' },
        { id: 'def-2', test: 'HbA1c Glycohemoglobin', name: 'HbA1c Glycohemoglobin', result: '7.8', unit: '%', status: 'High', range: '<5.7', date: '2026-05-10', notes: '' },
        { id: 'def-3', test: 'Serum Potassium (K+)', name: 'Serum Potassium (K+)', result: '3.1', unit: 'mEq/L', status: 'Low', range: '3.5-5.0', date: '2026-05-10', notes: '' },
        { id: 'def-4', test: 'C-Reactive Protein (CRP)', name: 'C-Reactive Protein (CRP)', result: '42.1', unit: 'mg/L', status: 'High', range: '<8.0', date: '2026-05-10', notes: '' },
        { id: 'def-5', test: 'White Blood Cell Count', name: 'White Blood Cell Count', result: '12.4', unit: 'x10^9/L', status: 'Elevated', range: '4.5-11.0', date: '2026-05-10', notes: '' },
        { id: 'def-6', test: 'Hemoglobin (Hgb)', name: 'Hemoglobin (Hgb)', result: '13.8', unit: 'g/dL', status: 'Normal', range: '12.0-16.0', date: '2026-05-10', notes: '' }
      ];
    }
    
    const updatedLabs = labsList.filter((l: any, i: number) => {
      const testName = l.test || l.name || 'Unknown Test';
      const id = l.id || `lab-${testName}-${l.date || i}`;
      return String(id) !== String(labId);
    });
    
    const updatedPatient = {
      ...selectedPatient,
      labs: updatedLabs,
      labResults: updatedLabs
    };
    
    savePatientToStorage(updatedPatient);
    window.dispatchEvent(new Event('patients-updated'));
  };

  const filteredSymptomTags = useMemo(() => {
    let pool = activeTab === 'All Systems' ? ALL_SYMPTOMS : (SYMPTOMS_DATABASE[activeTab]?.symptoms || []);
    if (symptomSearch) {
      pool = pool.filter(s => s.toLowerCase().includes(symptomSearch.toLowerCase()));
    }
    return pool;
  }, [activeTab, symptomSearch]);

  const renderSymptomDetails = (symptom: Symptom) => {
    const d = symptom.details;
    const update = (field: string, val: any) => updateSymptomDetail(symptom.id, field, val);
    const close = () => setActiveDetailId(null);

    const Field = ({ label, children }: { label: string, children: React.ReactNode }) => (
      <div className="space-y-1">
        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</label>
        {children}
      </div>
    );

    const Select = ({ field, options }: { field: string, options: string[] }) => (
      <select 
        value={d[field] || ''} 
        onChange={e => update(field, e.target.value)}
        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-[11px] font-bold outline-none"
      >
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    );

    const Input = ({ field, type = 'text', placeholder = '', suffix = '' }: { field: string, type?: string, placeholder?: string, suffix?: string }) => {
      const isRange = type === 'range';
      const val = d[field];
      const numericVal = val !== undefined && val !== null && val !== '' ? Number(val) : 5;

      return (
        <div className="flex gap-2 items-center w-full">
          <input 
            type={type} 
            min={isRange ? 0 : undefined}
            max={isRange ? 10 : undefined}
            step={isRange ? 1 : undefined}
            value={val !== undefined && val !== null && val !== '' ? val : (isRange ? 5 : '')} 
            onChange={e => update(field, e.target.value)} 
            placeholder={placeholder}
            className={isRange 
              ? "accent-[#1a6b6b] h-1.5 bg-slate-200 dark:bg-slate-700/60 rounded-lg appearance-none cursor-pointer flex-1 py-1"
              : "w-full bg-white border border-slate-200 rounded-lg p-2 text-[11px] font-bold outline-none"
            }
          />
          {isRange && (
            <span className="text-[11px] font-black text-[#1a6b6b] dark:text-teal-400 tracking-wider bg-teal-50/80 dark:bg-teal-950/30 px-2 py-0.5 rounded border border-teal-150/40 shrink-0">
              Severity: {numericVal}/10
            </span>
          )}
          {suffix && !isRange && <span className="flex items-center text-[10px] font-bold text-slate-400">{suffix}</span>}
        </div>
      );
    };

    const Combined = ({ numField, unitField, options }: { numField: string, unitField: string, options: string[] }) => (
      <div className="flex gap-2">
        <input 
          type="number" 
          value={d[numField] || ''} 
          onChange={e => update(numField, e.target.value)}
          className="w-20 bg-white border border-slate-200 rounded-lg p-2 text-[11px] font-bold outline-none" 
        />
        <select 
          value={d[unitField] || options[0]} 
          onChange={e => update(unitField, e.target.value)}
          className="flex-1 bg-white border border-slate-200 rounded-lg p-2 text-[11px] font-bold outline-none"
        >
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    );

    const YesNo = ({ field }: { field: string }) => (
      <div className="flex gap-2">
        {['Yes', 'No'].map(o => (
          <button 
            key={o}
            onClick={() => update(field, o)}
            className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${d[field] === o ? 'bg-[#1a6b6b] text-white shadow-md' : 'bg-white border border-slate-100 text-slate-400 hover:bg-slate-50'}`}
          >
            {o}
          </button>
        ))}
      </div>
    );

    const Checkboxes = ({ field, options }: { field: string, options: string[] }) => (
      <div className="flex flex-wrap gap-2 pt-1">
        {options.map(o => {
          const checked = (d[field] || []).includes(o);
          return (
            <button 
              key={o}
              onClick={() => {
                const current = d[field] || [];
                const next = checked ? current.filter((i: string) => i !== o) : [...current, o];
                update(field, next);
              }}
              className={`px-2 py-1 rounded-md text-[9px] font-black uppercase transition-all flex items-center gap-1.5 ${checked ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
            >
              {checked ? <Check size={10}/> : <Plus size={10}/>} {o}
            </button>
          );
        })}
      </div>
    );

    const renderContent = () => {
      switch (symptom.name) {
        case 'Chest Pain':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Location"><Select field="location" options={['Substernal', 'Left chest', 'Right chest', 'Epigastric', 'Diffuse']} /></Field>
              <Field label="Character"><Select field="character" options={['Pressure', 'Squeezing', 'Sharp', 'Burning', 'Tearing', 'Aching']} /></Field>
              <Field label="Severity (1-10)"><Input field="severity" type="range" placeholder="1-10" /></Field>
              <Field label="Radiation"><Select field="radiation" options={['Left arm', 'Right arm', 'Jaw', 'Back', 'Shoulder', 'None']} /></Field>
              <Field label="Onset"><Select field="onset" options={['Sudden', 'Gradual']} /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Minutes', 'Hours']} /></Field>
              <div className="col-span-2"><Field label="Worse with"><Checkboxes field="worse_with" options={['Movement', 'Breathing', 'Lying flat', 'Eating']} /></Field></div>
              <div className="col-span-2"><Field label="Better with"><Checkboxes field="better_with" options={['Rest', 'Sitting forward', 'Antacids', 'NTG']} /></Field></div>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Diaphoresis', 'Nausea', 'Palpitations', 'Syncope']} /></Field></div>
            </div>
          );
        case 'Dyspnea':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Severity"><Select field="severity" options={['At rest', 'On mild exertion', 'On moderate exertion', 'Only with heavy exercise']} /></Field>
              <Field label="Respiratory Rate"><Input field="rr" type="number" suffix="bpm" /></Field>
              <Field label="O2 Saturation"><Input field="o2sat" type="number" suffix="%" /></Field>
              <Field label="Orthopnea"><YesNo field="orthopnea" /></Field>
              <Field label="PND"><YesNo field="pnd" /></Field>
              <Field label="Onset"><Select field="onset" options={['Sudden', 'Gradual']} /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Minutes', 'Hours', 'Days']} /></Field>
            </div>
          );
        case 'Cough':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Type"><Select field="type" options={['Dry', 'Productive']} /></Field>
              <Field label="Sputum Color"><Select field="sputum_color" options={['Clear', 'White', 'Yellow', 'Green', 'Rusty', 'Blood-tinged']} /></Field>
              <Field label="Sputum Amount"><Select field="sputum_amount" options={['Scant', 'Moderate', 'Copious']} /></Field>
              <Field label="Timing"><Select field="timing" options={['Morning', 'Night', 'Continuous']} /></Field>
              <div className="col-span-2"><Field label="Triggers"><Checkboxes field="triggers" options={['Cold air', 'Exercise', 'Lying down', 'Talking']} /></Field></div>
              <Field label="Severity"><Select field="severity" options={['Mild', 'Moderate', 'Severe']} /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Days', 'Weeks']} /></Field>
            </div>
          );
        case 'Fever':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Temperature (°C)"><Input field="temp" type="number" placeholder="38.5" /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Hours', 'Days']} /></Field>
              <Field label="Pattern"><Select field="pattern" options={['Continuous', 'Intermittent', 'Remittent', 'Evening spikes']} /></Field>
              <Field label="Chills"><YesNo field="chills" /></Field>
              <Field label="Rigors"><YesNo field="rigors" /></Field>
              <Field label="Night Sweats"><YesNo field="night_sweats" /></Field>
            </div>
          );
        case 'Headache':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Location"><Select field="location" options={['Frontal', 'Temporal', 'Occipital', 'Vertex', 'Unilateral', 'Band-like', 'Behind eyes']} /></Field>
              <Field label="Character"><Select field="character" options={['Throbbing', 'Pressure', 'Sharp', 'Dull', 'Burning']} /></Field>
              <Field label="Severity (1-10)"><Input field="severity" type="range" /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Minutes', 'Hours', 'Days']} /></Field>
              <Field label="Onset"><Select field="onset" options={['Sudden', 'Gradual']} /></Field>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Nausea', 'Vomiting', 'Photophobia', 'Phonophobia', 'Visual aura']} /></Field></div>
            </div>
          );
        case 'Abdominal Pain':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Location"><Select field="location" options={['RUQ', 'LUQ', 'RLQ', 'LLQ', 'Epigastric', 'Periumbilical', 'Diffuse']} /></Field>
              <Field label="Character"><Select field="character" options={['Sharp', 'Dull', 'Crampy', 'Burning', 'Colicky', 'Stabbing']} /></Field>
              <Field label="Severity (1-10)"><Input field="severity" type="range" /></Field>
              <Field label="Radiation"><Select field="radiation" options={['Back', 'Shoulder', 'Groin', 'None']} /></Field>
              <Field label="Relation to meals"><Select field="relation" options={['Before', 'After', 'During', 'Not related']} /></Field>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Nausea', 'Vomiting', 'Diarrhea', 'Constipation', 'Fever']} /></Field></div>
            </div>
          );
        case 'Edema':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Location"><Select field="location" options={['Bilateral lower limbs', 'Unilateral lower limb', 'Anasarca', 'Facial', 'Ascites']} /></Field>
              <Field label="Pitting"><YesNo field="pitting" /></Field>
              <Field label="Grade"><Select field="grade" options={['1+ (2mm)', '2+ (4mm)', '3+ (6mm)', '4+ (8mm)']} /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Days', 'Weeks']} /></Field>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Dyspnea', 'Orthopnea', 'Oliguria', 'Weight gain']} /></Field></div>
            </div>
          );
        case 'Nausea':
        case 'Vomiting':
        case 'Nausea/Vomiting':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Frequency (per day)"><Input field="frequency" type="number" /></Field>
              <Field label="Content"><Select field="content" options={['Food', 'Bile', 'Blood (hematemesis)', 'Coffee-ground']} /></Field>
              <Field label="Relation to meals"><Select field="relation" options={['Before', 'After', 'Not related']} /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Hours', 'Days']} /></Field>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Abdominal pain', 'Diarrhea', 'Fever', 'Headache', 'Vertigo']} /></Field></div>
            </div>
          );
        case 'Fatigue':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Days', 'Weeks', 'Months']} /></Field>
              <Field label="Severity"><Select field="severity" options={['Mild', 'Moderate', 'Severe']} /></Field>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Weight loss', 'Night sweats', 'Fever', 'Pallor', 'Anorexia']} /></Field></div>
              <Field label="Sleep"><Select field="sleep" options={['Normal', 'Insomnia', 'Hypersomnia', 'Non-restorative']} /></Field>
            </div>
          );
        case 'Diarrhea':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Frequency (per day)"><Input field="frequency" type="number" /></Field>
              <Field label="Consistency"><Select field="consistency" options={['Watery', 'Loose', 'Mucoid', 'Bloody']} /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Hours', 'Days']} /></Field>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Abdominal pain', 'Fever', 'Nausea', 'Tenesmus']} /></Field></div>
            </div>
          );
        case 'Joint Pain':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Location"><Input field="location" placeholder="e.g. Left Knee" /></Field>
              <Field label="Number of joints"><Select field="count" options={['Monoarticular', 'Oligoarticular', 'Polyarticular']} /></Field>
              <Field label="Symmetry"><Select field="symmetry" options={['Symmetric', 'Asymmetric']} /></Field>
              <Field label="Character"><Select field="character" options={['Aching', 'Sharp', 'Burning']} /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Days', 'Weeks']} /></Field>
              <Field label="Morning stiffness"><Input field="stiffness" type="number" suffix="Minutes" /></Field>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Swelling', 'Redness', 'Warmth', 'Fever']} /></Field></div>
            </div>
          );
        case 'Palpitations':
          return (
            <div className="grid grid-cols-2 gap-4">
               <Field label="Onset"><Select field="onset" options={['Sudden', 'Gradual']} /></Field>
               <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Seconds', 'Minutes', 'Hours']} /></Field>
               <div className="col-span-2"><Field label="Triggers"><Checkboxes field="triggers" options={['Exercise', 'Stress', 'Caffeine', 'Alcohol']} /></Field></div>
               <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Chest pain', 'Dyspnea', 'Dizziness', 'Syncope']} /></Field></div>
            </div>
          );
        case 'Wheezing':
          return (
            <div className="grid grid-cols-2 gap-4">
               <Field label="Timing"><Select field="timing" options={['Inspiratory', 'Expiratory', 'Biphasic']} /></Field>
               <div className="col-span-2"><Field label="Triggers"><Checkboxes field="triggers" options={['Exercise', 'Allergens', 'Cold air', 'Infection']} /></Field></div>
               <Field label="Severity"><Select field="severity" options={['Mild', 'Moderate', 'Severe']} /></Field>
               <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Hours', 'Days']} /></Field>
            </div>
          );
        case 'Dizziness':
        case 'Vertigo':
        case 'Dizziness/Vertigo':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Type"><Select field="type" options={['Lightheadedness', 'Room spinning', 'Imbalance']} /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Seconds', 'Minutes', 'Hours']} /></Field>
              <div className="col-span-2"><Field label="Triggers"><Checkboxes field="triggers" options={['Position change', 'Standing', 'Head movement']} /></Field></div>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Nausea', 'Tinnitus', 'Hearing loss', 'Nystagmus']} /></Field></div>
            </div>
          );
        case 'Syncope':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Prodrome"><YesNo field="prodrome" /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Seconds', 'Minutes']} /></Field>
              <div className="col-span-2"><Field label="Triggers"><Checkboxes field="triggers" options={['Standing', 'Exercise', 'Stress', 'Pain']} /></Field></div>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Palpitations', 'Chest pain', 'Incontinence', 'Tongue biting']} /></Field></div>
            </div>
          );
        case 'Rash':
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Type"><Select field="type" options={['Macular', 'Papular', 'Vesicular', 'Pustular', 'Urticarial', 'Petechial']} /></Field>
              <Field label="Location"><Input field="location" placeholder="e.g. Forearm" /></Field>
              <Field label="Distribution"><Select field="dist" options={['Localized', 'Generalized', 'Dermatomal']} /></Field>
              <Field label="Itching"><YesNo field="itching" /></Field>
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Hours', 'Days']} /></Field>
              <div className="col-span-2"><Field label="Associated"><Checkboxes field="associated" options={['Fever', 'Pain', 'Blistering']} /></Field></div>
            </div>
          );
        default:
          return (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Duration"><Combined numField="duration_num" unitField="duration_unit" options={['Minutes', 'Hours', 'Days', 'Weeks', 'Months']} /></Field>
              <Field label="Severity"><Select field="severity" options={['Mild', 'Moderate', 'Severe']} /></Field>
              <Field label="Onset"><Select field="onset" options={['Sudden', 'Gradual']} /></Field>
              <div className="col-span-2"><Field label="Additional Notes"><textarea value={d.notes || ''} onChange={e => update('notes', e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 text-[11px] font-bold h-20 resize-none outline-none" placeholder="Clinical context, aggravating/relieving factors..." /></Field></div>
            </div>
          );
      }
    };

    return (
      <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4 shadow-inner">
        {renderContent()}
        <div className="flex gap-2 justify-end pt-2 border-t border-slate-200">
          <button onClick={close} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase text-slate-400 hover:bg-white transition-all">Cancel</button>
          <button onClick={close} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase bg-[#1a6b6b] text-white shadow-md hover:bg-[#155555] transition-all">Save Details</button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f1f5f9] font-sans text-[#1e293b]">
      <div className="p-4 max-w-[1366px] mx-auto w-full space-y-6">
        
        {/* Page Header Banner */}
        <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-teal-50 text-teal-600 hover:text-teal-700 transition-colors duration-200 rounded-2xl cursor-pointer">
              <Brain size={24} className="fill-current animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-teal-700 hover:text-teal-800 transition-colors duration-200 cursor-pointer">
                Smart Diagnosis
              </h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Clinical Decision Support Systems
              </p>
            </div>
          </div>
        </div>
        
        {/* TOP ROW: PATIENT CONTEXT (4 CARDS) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Demographics */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between relative group">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-teal-50 rounded-xl text-teal-600"><User size={18} /></div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selected Patient</p>
                <p className="text-xs font-bold text-slate-800 truncate max-w-[120px]">{selectedPatient?.name || 'Search clinical archive'}</p>
              </div>
            </div>

            <div className="relative">
              {/* Dropdown Trigger */}
              <div 
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex items-center shadow-sm hover:border-teal-400 transition-all cursor-pointer"
                onClick={() => setIsPatientDropdownOpen(!isPatientDropdownOpen)}
              >
                <Search size={16} className="text-slate-400 shrink-0 mr-3" />
                <div className="flex-1 min-w-0">
                  {selectedPatient && !isPatientDropdownOpen ? (
                    <div className="flex items-center gap-2 bg-teal-50 border border-teal-200 text-teal-700 rounded-full px-3 py-1 text-sm font-bold w-fit max-w-full">
                      <span className="truncate">{selectedPatient.name}</span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedPatient(null); setSearchTerm(''); }}
                        className="hover:text-teal-900 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <input 
                      type="text"
                      placeholder="Search patients by name or MRN..."
                      value={searchTerm}
                      onClick={(e) => { if (isPatientDropdownOpen) e.stopPropagation(); }}
                      onFocus={() => setIsPatientDropdownOpen(true)}
                      onChange={(e) => { setSearchTerm(e.target.value); setIsPatientDropdownOpen(true); }}
                      className="w-full bg-transparent border-none outline-none text-sm font-medium text-slate-700 placeholder:text-slate-400"
                    />
                  )}
                </div>
                <ChevronDown size={16} className={`text-slate-400 shrink-0 ml-2 transition-transform ${isPatientDropdownOpen ? 'rotate-180' : ''}`} />
              </div>

              {/* Dropdown Content */}
              <AnimatePresence>
                {isPatientDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsPatientDropdownOpen(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden"
                    >
                      <div className="max-h-[300px] overflow-y-auto">
                        {filteredPatients.length > 0 ? filteredPatients.map((p: Patient) => (
                          <div 
                            key={p.id}
                            onClick={() => {
                              handlePatientSelect(p.mrn);
                              setSearchTerm('');
                              setIsPatientDropdownOpen(false);
                            }}
                            className="px-4 py-3 flex items-center gap-3 hover:bg-teal-50 cursor-pointer border-b border-slate-50 last:border-0 transition-all"
                          >
                            <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 font-bold text-xs flex items-center justify-center shrink-0">
                              {p.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                              <p className="text-xs text-slate-500 truncate uppercase tracking-tighter">
                                MRN: {p.mrn} • {p.age}Y • {p.gender}
                              </p>
                            </div>
                          </div>
                        )) : (
                          <div className="px-4 py-8 text-center bg-white">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest italic">No patients found matching "{searchTerm}"</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {selectedPatient && (
              <div className="mt-4 pt-4 border-t border-slate-50 grid grid-cols-2 gap-y-2 text-[11px] font-bold">
                <p className="text-slate-400">MRN: <span className="text-slate-900">{selectedPatient.mrn}</span></p>
                <p className="text-slate-400">Age: <span className="text-slate-900">{selectedPatient.age}Y</span></p>
                <p className="text-slate-400">Sex: <span className="text-slate-900">{selectedPatient.gender}</span></p>
                <p className="text-slate-400">Blood: <span className="text-red-600">{selectedPatient.bloodType}</span></p>
              </div>
            )}
          </div>

          {/* Card 2: Vitals */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-red-50 rounded-xl text-red-500"><Heart size={18} /></div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vital Signs</p>
            </div>
            {selectedPatient && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                {selectedPatient.vitals.slice(0, 4).map((v, i) => (
                  <div key={i} className="flex flex-col">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter truncate">{v.label}</p>
                    <div className="flex items-center gap-1.5 leading-none">
                      <div className={`w-1.5 h-1.5 rounded-full ${v.status === 'critical' ? 'bg-red-500 shadow-[0_0_5px_red]' : v.status === 'caution' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                      <span className={`text-[12px] font-black ${v.status === 'critical' ? 'text-red-600' : 'text-slate-700'}`}>{v.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card 3: Allergies */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-white">
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-xl ${(selectedPatient?.allergies || []).length ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'}`}>
                {(selectedPatient?.allergies || []).length ? <AlertTriangle size={18} /> : <ShieldCheck size={18} />}
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Allergies</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(selectedPatient?.allergies || []).length ? (selectedPatient?.allergies || []).map((a: any, i: number) => {
                const name = typeof a === 'string' ? a : a?.name || '';
                return (
                  <span key={i} className="bg-red-50 border border-red-100 text-red-600 px-2 py-0.5 rounded-lg font-bold text-[10px] uppercase">{name}</span>
                );
              }) : (
                <span className="bg-emerald-50 border border-emerald-100 text-emerald-600 px-2 py-0.5 rounded-lg font-bold text-[11px] uppercase flex items-center gap-1">NKDA</span>
              )}
            </div>
          </div>

          {/* Card 4: Medications */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-50 rounded-xl text-blue-500"><Pill size={18} /></div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Meds</p>
            </div>
            <div className="space-y-1 overflow-y-auto max-h-[60px] pr-2">
              {(selectedPatient?.medications || []).map((m, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-50 p-1 px-2 rounded-lg border border-slate-100">
                  <p className="text-[9px] font-black text-slate-700 truncate max-w-[100px]">{m.name}</p>
                  <p className="text-[8px] font-bold text-blue-500">{m.dosage}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM: TWO COLUMNS (RESPONSIVE) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          
          {/* LEFT COLUMN: SYMPTOMS & DIAGNOSIS */}
          <div className="space-y-6 pb-20">
            {/* Input & Tabs */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-white">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-[#1a6b6b] rounded-2xl shadow-lg shadow-teal-900/10"><Stethoscope size={24} className="text-white" /></div>
                <div>
                  <h2 className="text-lg font-black tracking-tight">Diagnostic Workspace</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Input Patient Presentations</p>
                </div>
              </div>

              {/* Textarea / Search */}
              <div className="relative mb-6">
                <textarea 
                  value={symptomSearch}
                  onChange={e => setSymptomSearch(e.target.value)}
                  placeholder="Start typing symptoms (e.g. Chest pain, Fever)..."
                  className="w-full p-4 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-700 placeholder:text-slate-300 outline-none focus:ring-4 focus:ring-[#1a6b6b]/5 transition-all resize-none shadow-inner h-24"
                />
                
                {/* PREDICTIVE SEARCH DROPDOWN */}
                <AnimatePresence>
                  {suggestions.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 right-0 z-50 mt-2 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden max-h-[300px] overflow-y-auto"
                    >
                      {suggestions.map(s => (
                        <button 
                          key={s} 
                          onClick={() => addSymptom(s)}
                          className="w-full text-left px-4 py-3 text-xs font-black text-slate-600 hover:bg-slate-50 border-b border-slate-50 last:border-none flex items-center justify-between group"
                        >
                          <span className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-lg bg-teal-50 text-[#1a6b6b] flex items-center justify-center"><Plus size={14}/></div>
                            {s}
                          </span>
                          <span className="text-[9px] text-slate-300 uppercase opacity-0 group-hover:opacity-100 tracking-widest">Click to select</span>
                        </button>
                      ))}
                      {!suggestions.includes(symptomSearch) && (
                         <button 
                            onClick={() => addSymptom(symptomSearch)}
                            className="w-full text-left px-4 py-3 text-xs font-black text-[#1a6b6b] bg-teal-50/30 hover:bg-teal-50 flex items-center gap-3"
                         >
                            <Plus size={16}/> Add "{symptomSearch}" as custom symptom
                         </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="absolute top-4 right-4 pointer-events-none opacity-20"><Search size={20} /></div>
              </div>

              {/* TABS */}
              <div className="flex flex-wrap gap-1 mb-4 bg-slate-50 p-1 rounded-xl">
                {['All Systems', ...Object.keys(SYMPTOMS_DATABASE)].map(sys => (
                  <button 
                    key={sys}
                    onClick={() => setActiveTab(sys)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === sys ? 'bg-white shadow-sm text-[#1a6b6b]' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {sys}
                  </button>
                ))}
              </div>

              {/* SYMPTOM POOL */}
              <div className="flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto p-2 border-2 border-dashed border-slate-100 rounded-xl mb-6 bg-slate-50/30">
                {filteredSymptomTags.map(s => {
                  const isSelected = selectedSymptoms.find(sym => sym.name === s);
                  return (
                    <button 
                      key={s} 
                      onClick={() => addSymptom(s)}
                      disabled={!!isSelected}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold border transition-all ${isSelected ? 'bg-teal-50 border-teal-400 text-teal-700' : 'bg-white border-slate-200 text-slate-600 hover:border-[#1a6b6b] hover:text-[#1a6b6b]'}`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>

              {/* SELECTED SYMPTOMS WITH DETAILS */}
              <div className="space-y-3 mb-8">
                <AnimatePresence>
                  {selectedSymptoms.map(s => (
                    <motion.div 
                      key={s.id} 
                      initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                      className={`p-1 rounded-2xl border transition-all duration-300 ${activeDetailId === s.id ? 'bg-slate-50 border-[#1a6b6b]/30' : 'bg-white border-slate-100'}`}
                    >
                      <div className="flex items-center justify-between p-3">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#1a6b6b] flex items-center justify-center font-black"><Check size={16} /></div>
                            <div>
                               <p className="text-xs font-black uppercase tracking-widest">{s.name}</p>
                               <p className="text-[9px] font-black text-slate-400 uppercase opacity-60">{s.category}</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-2">
                            <button onClick={() => setActiveDetailId(activeDetailId === s.id ? null : s.id)} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${activeDetailId === s.id ? 'bg-[#1a6b6b] text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}>Edit Details</button>
                            <button onClick={() => removeSymptom(s.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><X size={16} /></button>
                         </div>
                      </div>
                      {/* Show basic details if not editing */}
                      {activeDetailId !== s.id && Object.keys(s.details).length > 0 && (
                        <div className="px-3 pb-3 flex flex-wrap gap-x-3 gap-y-1">
                          {Object.entries(s.details).filter(([k,v]) => v && k !== 'notes').map(([key, val]) => (
                            <div key={key} className="flex gap-1 items-center">
                              <span className="text-[8px] font-black text-slate-300 uppercase">{key.replace('_', ' ')}:</span>
                              <span className="text-[9px] font-bold text-teal-600">{Array.isArray(val) ? val.join(', ') : val}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {activeDetailId === s.id && renderSymptomDetails(s)}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-slate-100 mb-4 px-1">
                <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={includeLabs} 
                    onChange={(e) => setIncludeLabs(e.target.checked)} 
                    className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500" 
                  />
                  <Flask className="w-4 h-4 text-teal-500" />
                  Include Lab Results in Analysis
                </label>
              </div>

              <button 
                onClick={handleAnalyze}
                disabled={selectedSymptoms.length === 0 || isAnalyzing}
                className="w-full py-5 bg-[#1a6b6b] text-white rounded-xl font-black uppercase tracking-[0.25em] shadow-xl shadow-teal-900/20 flex items-center justify-center gap-4 transition-all enabled:hover:bg-[#155555] enabled:hover:scale-[1.01] active:scale-[0.98] disabled:opacity-30 ripple"
              >
                {isAnalyzing ? <RefreshCw className="animate-spin" size={24} /> : <Brain size={24} className="fill-current" />}
                {isAnalyzing ? 'Processing Medical Logic...' : 'Analyze Symptoms'}
              </button>
            </div>

            {/* RESULTS */}
            <div className="space-y-4">
               <AnimatePresence>
                {results && results.map((dx, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                    key={dx.id} 
                    className={`bg-white rounded-2xl p-6 border-2 transition-all ${dx.priority === 'HIGH' ? 'border-red-100' : dx.priority === 'MODERATE' ? 'border-amber-100' : 'border-slate-100'}`}
                  >
                    <div className="flex items-start justify-between mb-4">
                       <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                             <h3 className="text-md font-black text-slate-800">{dx.name}</h3>
                             <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${dx.priority === 'HIGH' ? 'bg-red-50 text-red-600' : dx.priority === 'MODERATE' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-500'}`}>
                               {dx.priority}
                             </span>
                          </div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ICD-10 Code: {dx.icd10}</p>
                       </div>
                       <div className="text-right">
                          <p className={`text-2xl font-black leading-none ${dx.probability > 70 ? 'text-[#1a6b6b]' : 'text-slate-400'}`}>{dx.probability}%</p>
                          <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-1">Probability Score</p>
                       </div>
                    </div>

                    <div className="w-full h-2 bg-slate-50 rounded-full mb-6 overflow-hidden">
                       <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: `${dx.probability}%` }} 
                          className={`h-full rounded-full ${dx.probability > 70 ? 'bg-[#1a6b6b]' : dx.probability > 40 ? 'bg-amber-500' : 'bg-slate-400'}`} 
                       />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-[10px] font-bold">
                       <div>
                          <p className="font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><Activity size={12}/> Observation Evidence</p>
                          <ul className="space-y-1">
                             {dx.evidence.map((e, i) => <li key={i} className="text-slate-600 flex items-start gap-2"><div className="w-1 h-1 rounded-full bg-[#1a6b6b] mt-1.5 shrink-0"/> {e}</li>)}
                          </ul>
                       </div>
                       <div>
                          <p className="font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><Beaker size={12}/> Primary Recommendations</p>
                          <div className="space-y-2">
                             <p className="text-slate-600 truncate"><span className="text-slate-400">Labs:</span> {dx.recommendations.labs.join(', ')}</p>
                             <p className="text-slate-600 truncate"><span className="text-slate-400">Referral:</span> {dx.recommendations.referral}</p>
                          </div>
                       </div>
                    </div>

                    {/* EXPANDABLE SECTION */}
                    <AnimatePresence>
                      {expandedDiagnosisId === dx.id && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }} 
                          animate={{ height: 'auto', opacity: 1 }} 
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-6 mt-6 border-t border-slate-100 space-y-6">
                            <div>
                               <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Clinical Reasoning & Pathophysiology</p>
                               <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 italic text-[11px] text-slate-600 leading-relaxed">
                                  {dx.reasoning}
                               </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                               <div>
                                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Supporting Evidence</p>
                                  <ul className="space-y-2">
                                     {dx.evidence.map((e, i) => (
                                       <li key={i} className="flex items-start gap-2 text-[10px] text-slate-700">
                                          <div className="w-4 h-4 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5"><Check size={10}/></div>
                                          {e}
                                       </li>
                                     ))}
                                  </ul>
                               </div>
                               <div>
                                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Detailed Recommendations</p>
                                  <div className="space-y-3">
                                     <div>
                                        <p className="text-[9px] font-black text-slate-300 uppercase mb-1">Imaging</p>
                                        <div className="flex flex-wrap gap-1">
                                           {dx.recommendations.imaging.map(img => <span key={img} className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[9px] font-bold">{img}</span>)}
                                        </div>
                                     </div>
                                     <div>
                                        <p className="text-[9px] font-black text-slate-300 uppercase mb-1">Medications</p>
                                        <div className="flex flex-wrap gap-1">
                                           {dx.recommendations.meds.map(med => <span key={med} className="px-2 py-0.5 bg-purple-50 text-purple-600 rounded-md text-[9px] font-bold">{med}</span>)}
                                        </div>
                                     </div>
                                  </div>
                               </div>
                            </div>

                            <div className="p-4 bg-[#1a6b6b]/5 rounded-2xl border border-[#1a6b6b]/10">
                               <p className="text-[9px] font-black text-[#1a6b6b] uppercase tracking-[0.2em] mb-2 flex items-center gap-2"><Info size={12}/> Clinical Guidelines Reference</p>
                               <p className="text-[10px] font-bold text-slate-600 leading-relaxed">Evaluation based on ACC/AHA clinical practice guidelines and UpToDate differential algorithm for acute hospital presentations.</p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button 
                      onClick={() => setExpandedDiagnosisId(expandedDiagnosisId === dx.id ? null : dx.id)}
                      className="w-full mt-6 flex items-center justify-center gap-2 py-2 text-[9px] font-black uppercase text-slate-400 hover:text-slate-600 transition-all border-t border-slate-50 pt-4"
                    >
                      {expandedDiagnosisId === dx.id ? 'Show Less Details' : 'View Clinical Reasoning & More Details'}
                      <motion.div animate={{ rotate: expandedDiagnosisId === dx.id ? 180 : 0 }}>
                        <ChevronDown size={14} />
                      </motion.div>
                    </button>
                  </motion.div>
                ))}
               </AnimatePresence>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex gap-4">
              <button 
                onClick={() => { setShareMessage(''); setShowShareModal(true); }} 
                disabled={!results} 
                className="flex-1 py-4 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-600 font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 hover:bg-slate-50 transition-all disabled:opacity-40 group"
              >
                <Share2 size={16} className="group-hover:text-[#1a6b6b]" /> Share Consultation
              </button>
              <button 
                onClick={handlePrint} 
                disabled={!results} 
                className="flex-1 py-4 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-600 font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 hover:bg-slate-50 transition-all disabled:opacity-40"
              >
                <Printer size={16} /> Generate Report
              </button>
              <button 
                onClick={() => setShowSaveModal(true)} 
                disabled={!results} 
                className="flex-1 py-4 bg-[#1a6b6b] text-white rounded-xl shadow-xl shadow-teal-900/10 font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 hover:bg-[#155555] transition-all disabled:opacity-40"
              >
                <Save size={16} /> Commit to Record
              </button>
            </div>

            {/* LAST DIAGNOSES (from localStorage) */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-white">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><History size={16} /> Diagnosis Session History</h3>
                <button onClick={() => { setSessions([]); localStorage.removeItem('icdss_diagnosis_sessions'); }} className="text-[10px] font-black text-red-500 uppercase hover:underline">Clear History</button>
              </div>
              <div className="space-y-3">
                 {sessions.length > 0 ? sessions.map(s => (
                   <div key={s.id} onClick={() => setResults(s.results)} className="p-4 bg-slate-50 rounded-xl flex items-center justify-between group cursor-pointer hover:bg-white hover:shadow-md border border-transparent hover:border-slate-100 transition-all">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-[#1a6b6b] group-hover:bg-[#1a6b6b] group-hover:text-white transition-all"><Activity size={20}/></div>
                         <div>
                            <p className="text-sm font-black text-slate-800">{s.topDiagnosis}</p>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{s.patientName} • {s.date} at {s.time}</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-2">
                         <button onClick={(e) => deleteSession(s.id, e)} className="p-2 text-slate-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={16}/></button>
                         <ChevronRight size={16} className="text-slate-200 group-hover:text-[#1a6b6b] transition-all" />
                      </div>
                   </div>
                 )) : (
                   <div className="py-10 text-center">
                      <History size={32} className="mx-auto text-slate-100 mb-2" />
                      <p className="text-[11px] font-black text-slate-300 uppercase tracking-widest">No recently archived diagnosis sessions</p>
                   </div>
                 )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: LABS & HISTORY */}
          <div className="space-y-6">
            
            {/* RECENT LABS */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-white">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-teal-50 rounded-2xl text-[#1a6b6b] shadow-sm"><Flask size={24} /></div>
                    <div>
                      <h2 className="text-lg font-black tracking-tight">Clinical Laboratory</h2>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active results • Last 24 Hours</p>
                    </div>
                  </div>
               </div>
               
               <button 
                 onClick={handleViewFullArchive}
                 className="w-full bg-[#1a6b6b] text-white rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-[#155555] transition-all cursor-pointer text-center"
               >
                 View Full Diagnostic Archive
               </button>
            </div>

            {/* MEDICAL HISTORY */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-white">
               <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-sm"><FileText size={24} /></div>
                  <div>
                    <h2 className="text-lg font-black tracking-tight">Active Medical History</h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Longitudinal record</p>
                  </div>
               </div>

               <div className="space-y-4">
                   {patientMedicalHistory.map((item, idx) => {
                    const isSmartDx = item.source === 'Smart Diagnosis — AI-Assisted' || item.source === 'Smart Diagnosis';
                    const displaySource = isSmartDx ? 'Smart Diagnosis' : 'Chronic';
                    const iconColor = 'text-teal-600';
                    const badgeClass = isSmartDx 
                      ? 'bg-teal-50 text-teal-700' 
                      : 'bg-slate-50 text-slate-600';
                    const Icon = isSmartDx ? Brain : ClipboardList;
                    return (
                      <div key={idx} className="group flex items-start justify-between p-4 bg-slate-50/50 rounded-xl border border-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-sm transition-all text-slate-700 dark:text-slate-300">
                         <div className="flex gap-3">
                            <div className={`mt-0.5 shrink-0 ${iconColor}`}>
                               <Icon size={18} />
                            </div>
                            <div>
                               <div className="flex items-center gap-2 flex-wrap text-slate-800 dark:text-slate-100">
                                  <p className="text-xs font-black uppercase tracking-tight">
                                     {item.name} ({item.icd10 || item.code || '---'})
                                  </p>
                                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${badgeClass}`}>
                                     {displaySource}
                                  </span>
                               </div>
                               <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">
                                  {item.date || item.year || '2019'}
                                  {isSmartDx && item.probability && ` • ${item.probability}%`}
                                  {isSmartDx && item.priority && ` • ${item.priority}`}
                                </p>
                             </div>
                          </div>
                      </div>
                    );
                  })}
                  {patientMedicalHistory.length === 0 && (
                    <div className="py-10 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                       <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">No historical record available</p>
                    </div>
                  )}
               </div>
            </div>

          </div>
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* SHARE MODAL */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowShareModal(false)} className="absolute inset-0 bg-[#1e293b]/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl">
              <h2 className="text-xl font-black mb-1">Share Clinical Insights</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Select diagnoses and specialist for review</p>
              
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Select Diagnoses to Share</label>
                  <div id="share-modal-checkboxes" className="space-y-2">
                     {(results || []).map((d, i) => (
                       <label key={d.id || i} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl cursor-pointer border border-slate-100">
                         <input type="checkbox" defaultChecked={true} className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
                         <div>
                           <p className="text-sm font-medium text-slate-700">{d.name} ({d.icd10})</p>
                           <p className="text-xs text-slate-500">{d.probability}% — {d.priority}</p>
                         </div>
                       </label>
                     ))}
                  </div>
                </div>

                <div>
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Select Specialist</label>
                   <select value={sharingDoctorId} onChange={e => setSharingDoctorId(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none">
                      <option value="">Select Doctor...</option>
                      {doctors.map(d => <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>)}
                   </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Optional Message</label>
                    <textarea value={shareMessage} onChange={e => setShareMessage(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none h-24 resize-none" placeholder="Add clinical context or specific questions..." />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Attachment Reference</label>
                    <input
                      type="file"
                      id="share-file-input"
                      className="hidden"
                      accept=".jpg,.png,.pdf,.dicom"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setShareAttachmentName(file.name);
                        }
                      }}
                    />
                    <label
                      htmlFor="share-file-input"
                      className="w-full h-24 border border-dashed border-slate-200 bg-slate-50 rounded-xl flex flex-col items-center justify-center p-2 cursor-pointer hover:bg-slate-100 transition-all text-center gap-1 animate-none select-none"
                    >
                      <Paperclip size={16} className="text-[#1a6b6b]" />
                      <span className="text-[10px] font-black uppercase text-slate-600 block">
                        {shareAttachmentName ? "Change File" : "Attach File"}
                      </span>
                      {shareAttachmentName ? (
                        <span className="text-[9px] text-[#1a6b6b] font-bold truncate max-w-full block px-1">
                          {shareAttachmentName}
                        </span>
                      ) : (
                        <span className="text-[9px] text-slate-400 font-bold block">No file</span>
                      )}
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <button onClick={() => setShowShareModal(false)} className="flex-1 py-4 text-[11px] font-black uppercase text-slate-400 hover:bg-slate-50 rounded-xl transition-all">Cancel</button>
                <button 
                  onClick={handleShare} 
                  disabled={!sharingDoctorId}
                  className="flex-1 py-4 bg-[#1a6b6b] text-white text-[11px] font-black uppercase rounded-xl shadow-xl shadow-teal-900/20 hover:bg-[#155555] transition-all disabled:opacity-40"
                >
                  Send Consultation
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SAVE MODAL */}
      <AnimatePresence>
        {showSaveModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowSaveModal(false)} className="absolute inset-0 bg-[#1e293b]/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white w-full max-w-sm rounded-3xl p-8 shadow-2xl">
              <div className="w-16 h-16 bg-teal-50 text-[#1a6b6b] rounded-2xl flex items-center justify-center mx-auto mb-6"><Database size={32} /></div>
              <h2 className="text-xl font-black mb-1 text-center">Commit to Record</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 text-center">Finalize and save to patient profile</p>
              
              <div className="space-y-2 mb-8">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Select Diagnoses</label>
                {results?.map(r => (
                  <div key={r.id} onClick={() => setSelectedResultsForSave(prev => prev.includes(r.id) ? prev.filter(i => i !== r.id) : [...prev, r.id])} className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${selectedResultsForSave.includes(r.id) ? 'bg-teal-50 border-[#1a6b6b] text-[#1a6b6b]' : 'bg-white border-slate-100 text-slate-600'}`}>
                      <div className="flex flex-col">
                         <span className="text-xs font-black">{r.name}</span>
                         <span className="text-[9px] font-black text-slate-300">ICD-10: {r.icd10}</span>
                      </div>
                      {selectedResultsForSave.includes(r.id) ? <CheckCircle size={18}/> : <Circle size={18} className="opacity-20"/>}
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <button onClick={handleSaveToRecord} disabled={selectedResultsForSave.length === 0} className="w-full py-4 bg-[#1a6b6b] text-white text-[11px] font-black uppercase rounded-xl shadow-xl shadow-teal-900/20 hover:bg-[#155555] transition-all disabled:opacity-40">Confirm & Save to EHR</button>
                <button onClick={() => setShowSaveModal(false)} className="w-full py-4 text-[11px] font-black uppercase text-slate-400 hover:bg-slate-50 rounded-xl transition-all">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DIAGNOSTIC ARCHIVE MODAL */}
      <AnimatePresence>
        {showArchiveModal && selectedPatient && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setShowArchiveModal(false)} 
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }} 
              className="relative bg-white w-full max-w-4xl rounded-3xl p-8 shadow-2xl flex flex-col max-h-[90vh] z-10"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                <div>
                  <h2 className="text-xl font-black text-slate-800">Diagnostic Archive — {selectedPatient.name}</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">MRN: {selectedPatient.mrn} • Longitudinal Lab History</p>
                </div>
                <button 
                  onClick={() => setShowArchiveModal(false)} 
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Table wrapper */}
              <div className="flex-1 overflow-y-auto pr-1">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Date</th>
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Test</th>
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Result</th>
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Unit</th>
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Range</th>
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Status</th>
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-center">Trend</th>
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {patientLabResults.map((l) => {
                      const badgeInfo = getNormalBorderlineAbnormal(l.status);
                      return (
                        <tr key={l.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3.5 px-4 text-xs font-bold text-slate-500">{l.date || '2026-05-10'}</td>
                          <td className="py-3.5 px-4 text-xs font-black text-slate-800 uppercase tracking-tight">{l.test}</td>
                          <td className="py-3.5 px-4 text-xs font-black text-slate-800 text-right">{l.result}</td>
                          <td className="py-3.5 px-4 text-xs font-bold text-slate-500">{l.unit}</td>
                          <td className="py-3.5 px-4 text-xs font-semibold text-slate-400">{l.range || '-'}</td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badgeInfo.color}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${badgeInfo.dot}`} />
                              {badgeInfo.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex justify-center">
                              {getTrendArrow(l.test, l.result)}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => deleteLabResultArchive(l.id)}
                              className="p-1 px-2 text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                              title="Delete lab result"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Action buttons */}
              <div className="flex gap-4 border-t border-slate-100 pt-6 mt-6">
                <button 
                  onClick={() => {
                    const printWin = window.open('', '_blank');
                    if (!printWin) return;
                    const content = `
                      <html>
                        <head>
                          <title>Diagnostic Archive - ${selectedPatient.name}</title>
                          <style>
                            body { font-family: system-ui, sans-serif; padding: 40px; color: #334155; }
                            h1 { color: #0f172a; margin-bottom: 5px; }
                            p { color: #64748b; font-size: 14px; margin-top: 0; margin-bottom: 30px; }
                            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                            th { text-align: left; padding: 12px; border-bottom: 2px solid #e2e8f0; font-size: 11px; text-transform: uppercase; color: #64748b; }
                            td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 13px; }
                            .badge { display: inline-flex; align-items: center; padding: 4px 8px; border-radius: 9999px; font-size: 11px; font-weight: bold; border: 1px solid #cbd5e1; }
                            .status-Normal { background-color: #f0fdf4; color: #166534; border-color: #bbf7d0; }
                            .status-Borderline { background-color: #fefbeb; color: #854d0e; border-color: #fef08a; }
                            .status-Abnormal { background-color: #fef2f2; color: #991b1b; border-color: #fca5a5; }
                          </style>
                        </head>
                        <body>
                          <h1>Diagnostic Archive — ${selectedPatient.name}</h1>
                          <p>MRN: ${selectedPatient.mrn} | Generated on ${new Date().toLocaleDateString()}</p>
                          <table>
                            <thead>
                              <tr>
                                <th>Date</th>
                                <th>Lab Test</th>
                                <th>Result</th>
                                <th>Unit</th>
                                <th>Reference Range</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              ${patientLabResults.map(l => {
                                const b = getNormalBorderlineAbnormal(l.status);
                                return `
                                  <tr>
                                    <td>${l.date || '2026-05-10'}</td>
                                    <td><b>${l.test}</b></td>
                                    <td>${l.result}</td>
                                    <td>${l.unit}</td>
                                    <td>${l.range || '-'}</td>
                                    <td><span class="badge status-${b.label}">${b.label.toUpperCase()}</span></td>
                                  </tr>
                                `;
                              }).join('')}
                            </tbody>
                          </table>
                          <script>window.onload = () => { window.print(); }</script>
                        </body>
                      </html>
                    `;
                    printWin.document.write(content);
                    printWin.document.close();
                  }}
                  className="flex-1 py-4 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-600 font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 hover:bg-slate-50 transition-all cursor-pointer"
                >
                  <Printer size={16} /> Print Diagnostic Report
                </button>
                <button 
                  onClick={() => setShowArchiveModal(false)}
                  className="flex-1 py-4 bg-[#1a6b6b] text-white rounded-xl shadow-xl shadow-teal-900/10 font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 hover:bg-[#155555] transition-all cursor-pointer"
                >
                  Close Archive
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TOAST NOTIFICATION */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] bg-slate-900 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4 min-w-[300px]"
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
              {toast.type === 'success' ? <Check size={18} /> : <AlertTriangle size={18} />}
            </div>
            <p className="text-xs font-bold">{toast.message}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body { background: white !important; margin: 0 !important; color: black !important; }
          .p-4 { padding: 0 !important; }
          .max-w-[1366px] { max-width: 100% !important; }
          .p-6, .p-8, .p-10 { padding: 15px !important; }
          .grid-cols-4, .grid-cols-2 { display: block !important; }
          .grid-cols-4 > div, .grid-cols-2 > div { width: 100% !important; margin-bottom: 20px !important; }
          .no-print, button, .relative, .bg-[#f1f5f9], .shadow-sm, .shadow-xl, .shadow-2xl, .shadow-inner, .ripple { display: none !important; }
          .bg-white { background: white !important; border: 1px solid #eee !important; box-shadow: none !important; }
          .bg-slate-50, .bg-teal-50, .bg-red-50, .bg-blue-50, .bg-purple-50 { background: #fdfdfd !important; border: 1px solid #f0f0f0 !important; }
          .rounded-2xl, .rounded-[2rem], .rounded-[3rem] { border-radius: 8px !important; }
          .text-[#1a6b6b], .text-red-600, .text-blue-500, .text-purple-500 { color: black !important; }
          textarea, select, input[type="range"] { display: none !important; }
          .h-2, .w-full.h-2 { border: 1px solid black !important; background: transparent !important; }
          .h-full.rounded-full { background: black !important; }
          .animate-in, .animate-spin { animation: none !important; opacity: 1 !important; transform: none !important; }
          .max-h-[120px], .max-h-[60px], .overflow-y-auto { max-height: none !important; overflow: visible !important; }
          h1, h2, h3 { color: black !important; font-weight: bold !important; font-size: 14pt !important; }
          p, span, li { font-size: 10pt !important; color: black !important; }
        }
        
        .ripple {
          position: relative;
          overflow: hidden;
        }
        .ripple::after {
          content: "";
          display: block;
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          pointer-events: none;
          background-image: radial-gradient(circle, #fff 10%, transparent 10.01%);
          background-repeat: no-repeat;
          background-position: 50%;
          transform: scale(10, 10);
          opacity: 0;
          transition: transform 0.5s, opacity 1s;
        }
        .ripple:active::after {
          transform: scale(0, 0);
          opacity: 0.3;
          transition: 0s;
        }
      `}} />
    </div>
  );
}
