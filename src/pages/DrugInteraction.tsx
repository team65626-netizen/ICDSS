import React, { useState, useEffect, useMemo } from 'react';
import { 
  Pill, 
  Search, 
  Plus, 
  Trash2, 
  Check, 
  Printer, 
  Send, 
  Save, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronDown, 
  Info,
  Share2,
  X,
  FileText,
  User,
  Activity,
  Calendar,
  ClipboardList
} from 'lucide-react';
import { MOCK_PATIENTS } from '../constants';
import { doctors } from '../data/doctors';

interface MedItem {
  id: string;
  name: string;
  dose: string;
  route: "Oral" | "IV" | "Inhalation";
  role: "First line" | "Alternative";
}

interface InteractionResult {
  drugA: string;
  drugB: string;
  severity: "SEVERE" | "MODERATE" | "MILD" | "SAFE";
  description: string;
  recommendation: string;
}

const ICD10_CONDITIONS = [
  { code: 'E11', name: 'Diabetes Mellitus Type 2' },
  { code: 'I10', name: 'Essential Hypertension' },
  { code: 'J45', name: 'Asthma' },
  { code: 'N18', name: 'Chronic Kidney Disease' },
  { code: 'E03', name: 'Hypothyroidism' },
  { code: 'E78', name: 'Hyperlipidemia' },
  { code: 'K21', name: 'GERD' },
  { code: 'J44', name: 'COPD' },
  { code: 'I25', name: 'Ischemic Heart Disease' },
  { code: 'I48', name: 'Atrial Fibrillation' },
  { code: 'M10', name: 'Gout' },
  { code: 'D50', name: 'Iron Deficiency Anemia' },
  { code: 'I50', name: 'Heart Failure' },
  { code: 'M06', name: 'Rheumatoid Arthritis' },
  { code: 'B18', name: 'Hepatitis C' },
  { code: 'K74', name: 'Cirrhosis' },
  { code: 'G43', name: 'Migraine' },
  { code: 'K58', name: 'IBS' }
];

// Predefined matching lookup (Medication guidelines)
const RECOMMENDATIONS_MAP: Record<string, { name: string; dose: string; role: "First line" | "Alternative"; route: "Oral" | "IV" | "Inhalation" }[]> = {
  'E11': [
    { name: 'Metformin', dose: '500mg', role: 'First line', route: 'Oral' },
    { name: 'Glimepiride', dose: '2mg', role: 'Alternative', route: 'Oral' },
    { name: 'Insulin Glargine', dose: '10 units', role: 'Alternative', route: 'IV' } // Map to route constraint
  ],
  'I10': [
    { name: 'Lisinopril', dose: '10mg', role: 'First line', route: 'Oral' },
    { name: 'Amlodipine', dose: '5mg', role: 'Alternative', route: 'Oral' },
    { name: 'Hydrochlorothiazide', dose: '25mg', role: 'Alternative', route: 'Oral' }
  ],
  'J45': [
    { name: 'Salmeterol/Fluticasone', dose: '250mcg', role: 'First line', route: 'Inhalation' },
    { name: 'Albuterol', dose: '90mcg', role: 'Alternative', route: 'Inhalation' },
    { name: 'Montelukast', dose: '10mg', role: 'Alternative', route: 'Oral' }
  ],
  'E78': [
    { name: 'Atorvastatin', dose: '20mg', role: 'First line', route: 'Oral' },
    { name: 'Rosuvastatin', dose: '10mg', role: 'Alternative', route: 'Oral' }
  ],
  'K21': [
    { name: 'Omeprazole', dose: '20mg', role: 'First line', route: 'Oral' },
    { name: 'Famotidine', dose: '40mg', role: 'Alternative', route: 'Oral' }
  ],
  'I50': [
    { name: 'Lisinopril', dose: '10mg', role: 'First line', route: 'Oral' },
    { name: 'Metoprolol', dose: '25mg', role: 'Alternative', route: 'Oral' },
    { name: 'Furosemide', dose: '40mg', role: 'Alternative', route: 'Oral' },
    { name: 'Spironolactone', dose: '25mg', role: 'Alternative', route: 'Oral' }
  ],
  'M10': [
    { name: 'Allopurinol', dose: '100mg', role: 'First line', route: 'Oral' },
    { name: 'Colchicine', dose: '0.5mg', role: 'Alternative', route: 'Oral' }
  ],
  'I48': [
    { name: 'Metoprolol', dose: '25mg', role: 'First line', route: 'Oral' },
    { name: 'Warfarin', dose: '5mg', role: 'Alternative', route: 'Oral' },
    { name: 'Apixaban', dose: '5mg', role: 'Alternative', route: 'Oral' }
  ],
  'D50': [
    { name: 'Ferrous Sulfate', dose: '325mg', role: 'First line', route: 'Oral' }
  ],
  'E03': [
    { name: 'Levothyroxine', dose: '50mcg', role: 'First line', route: 'Oral' }
  ],
  'J44': [
    { name: 'Albuterol', dose: '90mcg', role: 'First line', route: 'Inhalation' },
    { name: 'Tiotropium', dose: '18mcg', role: 'First line', route: 'Inhalation' }
  ],
  'N18': [
    { name: 'Lisinopril', dose: '10mg', role: 'First line', route: 'Oral' }
  ],
  'M06': [
    { name: 'Methotrexate', dose: '15mg', role: 'First line', route: 'Oral' }
  ],
  'I25': [
    { name: 'Aspirin', dose: '81mg', role: 'First line', route: 'Oral' },
    { name: 'Metoprolol', dose: '50mg', role: 'First line', route: 'Oral' }
  ],
  'B18': [
    { name: 'Sofosbuvir', dose: '400mg', role: 'First line', route: 'Oral' }
  ],
  'K74': [
    { name: 'Spironolactone', dose: '100mg', role: 'First line', route: 'Oral' },
    { name: 'Lactulose', dose: '10g', role: 'First line', route: 'Oral' }
  ],
  'G43': [
    { name: 'Sumatriptan', dose: '50mg', role: 'First line', route: 'Oral' },
    { name: 'Propranolol', dose: '40mg', role: 'Alternative', route: 'Oral' }
  ],
  'K58': [
    { name: 'Dicyclomine', dose: '20mg', role: 'First line', route: 'Oral' }
  ]
};

const INTERACTION_RULES = [
  // SEVERE
  {
    drugA: "Warfarin",
    drugB: "Aspirin",
    severity: "SEVERE" as const,
    description: "Increased bleeding risk.",
    recommendation: "Avoid combination if possible, or monitor INR closely."
  },
  {
    drugA: "Warfarin",
    drugB: "NSAIDs",
    severity: "SEVERE" as const,
    description: "GI bleeding hazard.",
    recommendation: "Use acetaminophen instead of NSAIDs."
  },
  {
    drugA: "Warfarin",
    drugB: "Ibuprofen",
    severity: "SEVERE" as const,
    description: "GI bleeding hazard.",
    recommendation: "Use acetaminophen instead."
  },
  {
    drugA: "Lisinopril",
    drugB: "Spironolactone",
    severity: "SEVERE" as const,
    description: "Severe hyperkalemia (high potassium levels).",
    recommendation: "Monitor K+ closely and check renal function."
  },
  {
    drugA: "Metformin",
    drugB: "Contrast dye",
    severity: "SEVERE" as const,
    description: "Risk of lactic acidosis.",
    recommendation: "Stop Metformin 48 hours before and after radiologic studies."
  },
  {
    drugA: "Metformin",
    drugB: "Contrast",
    severity: "SEVERE" as const,
    description: "Risk of lactic acidosis.",
    recommendation: "Stop Metformin 48 hours before and after radiologic studies."
  },
  {
    drugA: "Propranolol",
    drugB: "Albuterol",
    severity: "SEVERE" as const,
    description: "Beta-blocker diminishes the effect of beta-agonist (bronchodilator) and may cause severe bronchospasm.",
    recommendation: "Avoid propranolol in patients requiring albuterol."
  },
  {
    drugA: "Propranolol",
    drugB: "Salmeterol",
    severity: "SEVERE" as const,
    description: "Beta-blocker antagonizes the bronchodilation effect, risking severe airway restriction.",
    recommendation: "Avoid non-selective beta-blockers in patients with bronchodilator therapy."
  },
  {
    drugA: "Carvedilol",
    drugB: "Albuterol",
    severity: "SEVERE" as const,
    description: "Non-selective beta-receptor antagonist strongly inhibits relaxation of bronchial smooth muscle by albuterol.",
    recommendation: "Avoid co-administration; use a selective beta-blocker or alternative agent if possible."
  },
  {
    drugA: "Lisinopril",
    drugB: "Potassium supplements",
    severity: "SEVERE" as const,
    description: "Lisinopril limits aldosterone secretion, which when paired with potassium supplements raises hyperkalemia risk.",
    recommendation: "Discontinue potassium supplements or map strict regular serum potassium checks."
  },
  {
    drugA: "Lisinopril",
    drugB: "Potassium",
    severity: "SEVERE" as const,
    description: "Lisinopril limits aldosterone secretion, which paired with potassium raises hyperkalemia risk.",
    recommendation: "Discontinue potassium supplements or inspect regular serum potassium checks."
  },

  // MODERATE
  {
    drugA: "Lisinopril",
    drugB: "Aspirin",
    severity: "MODERATE" as const,
    description: "Reduced antihypertensive effect.",
    recommendation: "Monitor blood pressure regularly."
  },
  {
    drugA: "Atorvastatin",
    drugB: "Clarithromycin",
    severity: "MODERATE" as const,
    description: "Increased statin toxicity.",
    recommendation: "Suspend Atorvastatin temporarily or use a different antibiotic."
  },
  {
    drugA: "Metoprolol",
    drugB: "Verapamil",
    severity: "MODERATE" as const,
    description: "Risk of severe bradycardia and AV block.",
    recommendation: "Monitor heart rate and blood pressure."
  },
  {
    drugA: "Metoprolol",
    drugB: "Albuterol",
    severity: "MODERATE" as const,
    description: "Cardioselective beta-blocker may still reduce bronchodilator response, especially at higher doses.",
    recommendation: "Monitor pulmonary status; use with caution."
  },
  {
    drugA: "Atenolol",
    drugB: "Albuterol",
    severity: "MODERATE" as const,
    description: "Selective beta-blocker might slightly antagonize the bronchodilatory response of albuterol.",
    recommendation: "Use minimum necessary dose and monitor breathing."
  },
  {
    drugA: "Furosemide",
    drugB: "Gentamicin",
    severity: "MODERATE" as const,
    description: "Increased risk of ototoxicity and nephrotoxicity.",
    recommendation: "Monitor kidney function and hearing acuity; consider adjusting dosage."
  },
  {
    drugA: "Warfarin",
    drugB: "Metronidazole",
    severity: "MODERATE" as const,
    description: "Metronidazole increases Warfarin serum concentration and increases INR, elevating bleeding hazard.",
    recommendation: "Check INR frequently, reduce warfarin dosage if necessary."
  },
  {
    drugA: "Metformin",
    drugB: "Alcohol",
    severity: "MODERATE" as const,
    description: "Alcohol enhances Metformin's effect on lactate metabolism, raising lactic acidosis risk.",
    recommendation: "Advise patient to limit or avoid alcohol consumption while taking metformin."
  },

  // MILD
  {
    drugA: "Omeprazole",
    drugB: "Clopidogrel",
    severity: "MILD" as const,
    description: "Omeprazole reduces the activation of Clopidogrel, yielding a reduced antiplatelet effect.",
    recommendation: "Consider replacing omeprazole with pantoprazole."
  },
  {
    drugA: "Levothyroxine",
    drugB: "Calcium",
    severity: "MILD" as const,
    description: "Calcium carbonate or supplements decrease the oral bioavailability and absorption of levothyroxine.",
    recommendation: "Space intake times by at least 4 hours."
  }
];

const PREDEFINED_DRUGS = [
  "Metformin", "Glimepiride", "Insulin Glargine", "Lisinopril", "Amlodipine", 
  "Hydrochlorothiazide", "Salmeterol/Fluticasone", "Albuterol", "Montelukast", 
  "Atorvastatin", "Rosuvastatin", "Omeprazole", "Famotidine", "Metoprolol", 
  "Furosemide", "Spironolactone", "Allopurinol", "Colchicine", "Warfarin", 
  "Apixaban", "Ferrous Sulfate", "Levothyroxine", "Tiotropium", "Methotrexate", 
  "Aspirin", "Sofosbuvir", "Lactulose", "Sumatriptan", "Propranolol", 
  "Dicyclomine", "Ibuprofen", "Contrast dye", "Clarithromycin", "Verapamil", 
  "Clopidogrel", "Calcium", "Atenolol", "Carvedilol", "Gentamicin", 
  "Metronidazole", "Potassium supplements", "Alcohol", "Salmeterol"
];

const nsaidList = ["nsaid", "nsaids", "ibuprofen", "naproxen", "meloxicam", "diclofenac", "indomethacin", "aspirin"];

const DRUG_DOSAGE_SAFETY: Record<string, { min: number; max: number; minStr: string; maxStr: string }> = {
  'aspirin': { min: 75, max: 900, minStr: '75mg', maxStr: '900mg' },
  'metformin': { min: 250, max: 2550, minStr: '250mg', maxStr: '2550mg' },
  'glimepiride': { min: 1, max: 8, minStr: '1mg', maxStr: '8mg' },
  'warfarin': { min: 1, max: 10, minStr: '1mg', maxStr: '10mg' },
  'lisinopril': { min: 2.5, max: 40, minStr: '2.5mg', maxStr: '40mg' },
  'amlodipine': { min: 2.5, max: 10, minStr: '2.5mg', maxStr: '10mg' },
  'atorvastatin': { min: 10, max: 80, minStr: '10mg', maxStr: '80mg' },
  'rosuvastatin': { min: 5, max: 40, minStr: '5mg', maxStr: '40mg' },
  'omeprazole': { min: 10, max: 40, minStr: '10mg', maxStr: '40mg' },
  'famotidine': { min: 10, max: 40, minStr: '10mg', maxStr: '40mg' },
  'metoprolol': { min: 25, max: 200, minStr: '25mg', maxStr: '200mg' },
  'furosemide': { min: 10, max: 80, minStr: '10mg', maxStr: '80mg' },
  'spironolactone': { min: 12.5, max: 100, minStr: '12.5mg', maxStr: '100mg' },
  'allopurinol': { min: 100, max: 800, minStr: '100mg', maxStr: '800mg' },
  'colchicine': { min: 0.5, max: 1.8, minStr: '0.5mg', maxStr: '1.8mg' },
  'apixaban': { min: 2.5, max: 10, minStr: '2.5mg', maxStr: '10mg' },
  'ferrous sulfate': { min: 200, max: 325, minStr: '200mg', maxStr: '325mg' },
  'levothyroxine': { min: 25, max: 200, minStr: '25mcg', maxStr: '200mcg' },
  'hydrochlorothiazide': { min: 12.5, max: 50, minStr: '12.5mg', maxStr: '50mg' },
  'montelukast': { min: 4, max: 10, minStr: '4mg', maxStr: '10mg' },
};

const validateMedDosage = (name: string, dose: string, isRTL?: boolean): { isValid: boolean; error?: string; finalDoseWithUnit?: string } => {
  if (!dose || !dose.trim()) {
    return { 
      isValid: false, 
      error: isRTL ? "الرجاء إدخال جرعة صالحة." : "Invalid dosage entered. Please enter a valid dose." 
    };
  }

  // Check if dose has letters/symbols other than allowed numeric values and unit suffixes
  const allowedPattern = /^[0-9.\s]+(mg|mcg|units?|puffs?|u)?$/i;
  if (!allowedPattern.test(dose.trim())) {
    return {
      isValid: false,
      error: isRTL 
        ? "يرجى مراجعة تفاصيل الجرعة وإدخال الأرقام فقط." 
        : "Please review the medication dosage before adding to the regimen. Enter numbers only."
    };
  }

  // Extract digits and decimals only
  const cleanDose = dose.replace(/[^\d.]/g, '');
  const numericDose = parseFloat(cleanDose);

  if (isNaN(numericDose) || numericDose <= 0) {
    return { 
      isValid: false, 
      error: isRTL ? "الرجاء إدخال قيمة رقمية صحيحة للجرعة." : "Invalid dosage entered. Please enter a valid dosage." 
    };
  }

  const drugNameLower = name.toLowerCase().trim();
  let matchedKey = '';
  for (const key of Object.keys(DRUG_DOSAGE_SAFETY)) {
    if (drugNameLower.includes(key) || key.includes(drugNameLower)) {
      matchedKey = key;
      break;
    }
  }

  let finalDoseWithUnit = '';

  if (matchedKey) {
    const range = DRUG_DOSAGE_SAFETY[matchedKey];
    const unitSuffix = matchedKey === 'levothyroxine' ? 'mcg' : 'mg';
    if (numericDose < range.min) {
      return {
        isValid: false,
        error: isRTL
          ? `الجرعة المدخلة غير صالحة لـ ${name}. الحد الأدنى الموصى به لهذه المادة هو ${range.min}${unitSuffix}.`
          : `Dosage exceeds the recommended range for this medication (${name}). Minimum safe dose is ${range.min}${unitSuffix}.`
      };
    }
    if (numericDose > range.max) {
      return {
        isValid: false,
        error: isRTL
          ? `الجرعة أقل من المعتاد لـ ${name}. الحد الأقصى الموصى به لهذه المادة هو ${range.max}${unitSuffix}.`
          : `Dosage exceeds the recommended range for this medication (${name}). Maximum safe dose is ${range.max}${unitSuffix}.`
      };
    }
    // Format with unit suffix
    if (range.maxStr.endsWith('mg')) finalDoseWithUnit = `${numericDose}mg`;
    else if (range.maxStr.endsWith('mcg')) finalDoseWithUnit = `${numericDose}mcg`;
    else if (range.maxStr.endsWith('units')) finalDoseWithUnit = `${numericDose} units`;
    else if (range.maxStr.endsWith('puffs')) finalDoseWithUnit = `${numericDose} puffs`;
    else finalDoseWithUnit = `${numericDose}mg`;
  } else {
    // General limits of healthcare safety checking
    if (numericDose < 0.1) {
      return {
        isValid: false,
        error: isRTL
          ? "الجرعة منخفضة جداً. يرجى مراجعة تفاصيل الجرعة قبل إضافتها للعلاج."
          : "Dosage too low. Please review the medication dosage before adding to the regimen."
      };
    }
    if (numericDose > 1000) {
      return {
        isValid: false,
        error: isRTL
          ? "الجرعة تتجاوز الحدود الطبية الآمنة العامة لمقدار الدفعة الواحدة (1000 ملغ). يرجى التحقق."
          : "Dosage exceeds the recommended range for this medication. Please review safety limits."
      };
    }
    finalDoseWithUnit = `${numericDose}mg`;
  }

  return { isValid: true, finalDoseWithUnit };
};

export default function DrugInteraction({ t, language }: { t: any; language: 'en' | 'ar' }) {
  const isRTL = language === 'ar';
  
  // Toast notifications state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  // Load patients and keep in sync
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'matching' | 'check'>('matching');
  const [selectedConditionCode, setSelectedConditionCode] = useState<string>('E11');

  // Custom drugs added to active analysis list
  const [analysisRegimen, setAnalysisRegimen] = useState<MedItem[]>([]);
  const setTempMeds = setAnalysisRegimen;
  const [analysesRun, setAnalysesRun] = useState<boolean>(false);
  
  // Custom drug entry state
  const [newDrug, setNewDrug] = useState({
    name: '',
    dose: '',
    route: 'Oral' as "Oral" | "IV" | "Inhalation",
    role: 'First line' as "First line" | "Alternative"
  });
  const [newDrugSearch, setNewDrugSearch] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Share modal state
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [shareData, setShareData] = useState({
    doctorId: '',
    subject: '',
    body: ''
  });

  // Toast auto-clear
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Load patients from local storage or mock database on mount
  const loadPatients = () => {
    const keys = ['hospital_patients', 'patients', 'icdss_patients'];
    let localPatients: any[] = [];
    for (const key of keys) {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            localPatients = parsed;
            break;
          }
        } catch (e) {
          console.error(`Error loading ${key}`, e);
        }
      }
    }
    const combined = [...localPatients, ...MOCK_PATIENTS];
    const seen = new Set();
    const deduped = combined.filter(p => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
    setPatients(deduped);
    if (deduped.length > 0 && !selectedPatientId) {
      setSelectedPatientId(deduped[0].id);
    }
  };

  useEffect(() => {
    loadPatients();
    window.addEventListener('patients-updated', loadPatients);
    return () => {
      window.removeEventListener('patients-updated', loadPatients);
    };
  }, []);

  // Retrieve active selected patient record
  const selectedPatient = useMemo(() => {
    return patients.find(p => p.id === selectedPatientId) || patients[0] || null;
  }, [patients, selectedPatientId]);

  const patient = selectedPatient;

  const patientDiagnoses = useMemo(() => {
    if (!selectedPatient || !selectedPatientId) return [];
    
    // Filter diagnoses strictly using patient ID
    if (selectedPatient.id !== selectedPatientId) return [];

    const list: { code: string; name: string }[] = [];
    const codesSeen = new Set<string>();

    const addDiagnosis = (code?: string, name?: string) => {
      if (!code) return;
      const cleanCode = code.trim().toUpperCase();
      if (codesSeen.has(cleanCode)) return;
      codesSeen.add(cleanCode);
      list.push({
        code: cleanCode,
        name: name || code
      });
    };

    // 1. Read directly from selectedPatient.diagnoses
    const hasDiagnosesField = Array.isArray((selectedPatient as any).diagnoses);
    if (hasDiagnosesField) {
      (selectedPatient as any).diagnoses.forEach((d: any) => {
        if (d && typeof d === 'object') {
          addDiagnosis(d.code || d.icd10, d.name);
        } else if (typeof d === 'string') {
          addDiagnosis(d, d);
        }
      });
    }

    // 2. Read diagnoses directly from Patient History data
    if (Array.isArray(selectedPatient.history)) {
      selectedPatient.history.forEach((h: any) => {
        if (h) {
          addDiagnosis(h.icd10 || h.code, h.diagnosis || h.name);
        }
      });
    }

    // 3. Fallback to diagnosis array to support original patients
    if (!hasDiagnosesField && Array.isArray(selectedPatient.diagnosis)) {
      selectedPatient.diagnosis.forEach((d: any) => {
        if (d && typeof d === 'object') {
          addDiagnosis(d.code || d.icd10, d.name);
        } else if (typeof d === 'string') {
          addDiagnosis(d, d);
        }
      });
    }

    // Map standard names only if code is found, but do NOT merge with global diagnosis list or append default diagnoses automatically
    return list.map(item => {
      const match = ICD10_CONDITIONS.find(c => c.code.toUpperCase() === item.code);
      return {
        code: item.code,
        name: match ? match.name : item.name
      };
    });
  }, [selectedPatient, selectedPatientId]);

  const checkMedicationSafety = (medName: string) => {
    if (!selectedPatient) return { isSafe: true, reason: '' };

    const lowerMed = medName.toLowerCase().trim();

    // 1. Allergies Profile Check
    const allergies = selectedPatient.allergies || [];
    const allergicMatch = allergies.find((allergy: any) => {
      if (!allergy) return false;
      let val = '';
      if (typeof allergy === 'string') {
        val = allergy;
      } else if (typeof allergy === 'object') {
        val = allergy.name || allergy.substance || allergy.allergy || '';
      } else {
        val = String(allergy);
      }
      const cleanAllergy = val.toLowerCase().trim();
      if (!cleanAllergy) return false;
      return lowerMed === cleanAllergy || lowerMed.includes(cleanAllergy) || cleanAllergy.includes(lowerMed);
    });

    if (allergicMatch) {
      let dispName = '';
      if (typeof allergicMatch === 'string') {
        dispName = allergicMatch;
      } else if (typeof allergicMatch === 'object') {
        dispName = allergicMatch.name || allergicMatch.substance || allergicMatch.allergy || 'Unknown Allergy';
      } else {
        dispName = String(allergicMatch);
      }
      return { 
        isSafe: false, 
        reason: isRTL 
          ? `غير آمن لوجود تفاعلات حساسية مسجلة لدى المريض تجاه ${dispName}.`
          : `Unsafe because patient has a recorded allergy to ${dispName}.`
      };
    }

    // 2. Current Medications Interactions Profile Check
    const currentMeds = selectedPatient.medications || [];
    for (const curMed of currentMeds) {
      const curName = curMed.name.toLowerCase().trim();
      
      // Let's check our INTERACTION_RULES
      const interaction = INTERACTION_RULES.find(rule => {
        const rA = rule.drugA.toLowerCase();
        const rB = rule.drugB.toLowerCase();
        
        const matched = (lowerMed.includes(rA) && curName.includes(rB)) || (lowerMed.includes(rB) && curName.includes(rA));
        if (matched) return rule.severity === 'SEVERE' || rule.severity === 'MODERATE';

        // NSAID drug check rule mapping
        if (rA === 'nsaids' || rB === 'nsaids') {
          const specific = rA === 'nsaids' ? rB : rA;
          const isNsaidMed = nsaidList.some(n => lowerMed.includes(n));
          const isNsaidCur = nsaidList.some(n => curName.includes(n));
          if (
            (lowerMed.includes(specific) && isNsaidCur) ||
            (curName.includes(specific) && isNsaidMed)
          ) {
            return rule.severity === 'SEVERE' || rule.severity === 'MODERATE';
          }
        }
        return false;
      });

      if (interaction) {
        return {
          isSafe: false,
          reason: isRTL
            ? `غير آمن: تفاعل خطير/متوسط مع الدواء الحالي ${curMed.name} (${interaction.description}).`
            : `Unsafe: Severe/Moderate interaction with current medication ${curMed.name} (${interaction.description}).`
        };
      }
    }

    // 3. Kidney Disease Contraindications (CKD - N18)
    const hasKidneyDisease = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'N18' || 
      d.name.toLowerCase().includes('kidney') || 
      d.name.toLowerCase().includes('renal') || 
      d.name.toLowerCase().includes('ckd')
    );
    if (hasKidneyDisease) {
      const kidneyContraindicated = ['metformin', 'spironolactone', 'ibuprofen', 'nsaids', 'aspirin'];
      const matchedContra = kidneyContraindicated.find(name => lowerMed.includes(name));
      if (matchedContra) {
        return {
          isSafe: false,
          reason: isRTL
            ? `غير آمن لأن المريض يعاني من مرض الكلى المزمن.`
            : `Unsafe because patient has chronic kidney disease.`
        };
      }
    }

    // 4. Liver Disease Contraindications (Cirrhosis - K74, Hepatitis - B18)
    const hasLiverDisease = patientDiagnoses.some(d => 
      ['B18', 'K74'].includes(d.code.toUpperCase()) || 
      d.name.toLowerCase().includes('liver') || 
      d.name.toLowerCase().includes('hepatic') || 
      d.name.toLowerCase().includes('cirrhosis') || 
      d.name.toLowerCase().includes('hepatitis')
    );
    if (hasLiverDisease) {
      const liverContraindicated = ['atorvastatin', 'rosuvastatin', 'methotrexate', 'ibuprofen', 'nsaids', 'aspirin'];
      const matchedContra = liverContraindicated.find(name => lowerMed.includes(name));
      if (matchedContra) {
        return {
          isSafe: false,
          reason: isRTL
            ? `غير آمن لأن المريض يعاني من أمراض الكبد/تليف الكبد.`
            : `Unsafe because patient has liver disease/cirrhosis (Hepatic Contraindication).`
        };
      }
    }

    // 5. Additional Contraindications
    // Asthma/COPD (J45, J44) + Beta-blockers (Propranolol, Metoprolol)
    const hasAsthmaOrCopd = patientDiagnoses.some(d => 
      ['J45', 'J44'].includes(d.code.toUpperCase()) || 
      d.name.toLowerCase().includes('asthma') || 
      d.name.toLowerCase().includes('copd') || 
      d.name.toLowerCase().includes('bronchial')
    );
    if (hasAsthmaOrCopd && (lowerMed.includes('propranolol') || lowerMed.includes('metoprolol'))) {
      return {
        isSafe: false,
        reason: isRTL
          ? `غير آمن لأن المريض يعاني من الربو/انسداد الرئة المزمن (موانع حاصرات بيتا).`
          : `Unsafe because patient has asthma/COPD (Beta-blocker Bronchospasm Contraindication).`
      };
    }

    // Gout (M10) + Thiazides (Hydrochlorothiazide)
    const hasGout = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'M10' || 
      d.name.toLowerCase().includes('gout')
    );
    if (hasGout && lowerMed.includes('hydrochlorothiazide')) {
      return {
        isSafe: false,
        reason: isRTL
          ? `غير آمن لأن الهيدروكلوروثيازيد يمكن أن يزيد حمض البوليك ويفاقم النقرس.`
          : `Unsafe because Hydrochlorothiazide can cause hyperuricemia and exacerbate patient's Gout.`
      };
    }

    // Heart Failure (I50) + Verapamil
    const hasHeartFailure = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'I50' || 
      d.name.toLowerCase().includes('heart failure')
    );
    if (hasHeartFailure && lowerMed.includes('verapamil')) {
      return {
        isSafe: false,
        reason: isRTL
          ? `غير آمن لأن الفيراباميل له تأثيرات سلبية في انقباض عضلة القلب وموانع استخدامه في قصور القلب.`
          : `Unsafe because CCBs like Verapamil have negative inotropic effects and are contraindicated in heart failure.`
      };
    }

    return { isSafe: true, reason: '' };
  };

  const getDetailedClinicalRisk = (medName: string) => {
    if (!selectedPatient) {
      return {
        status: 'SAFE' as const,
        severity: isRTL ? 'خطر منخفض' : 'Low risk',
        clinicalReasoning: isRTL ? 'لم يتم تحديد مريض لقراءة المعطيات.' : 'No patient selected to retrieve clinical criteria.',
        patientSpecificReasoning: isRTL ? 'يرجى اختيار مريض.' : 'Please select a patient first.',
        alternative: ''
      };
    }

    const lowerMed = medName.toLowerCase().trim();
    const currentMeds = selectedPatient.medications || [];
    const allergies = selectedPatient.allergies || [];
    const labs = selectedPatient.labResults || selectedPatient.labs || [];
    const vitals = selectedPatient.vitals || [];

    // Helper to evaluate patient condition-aware parameters:
    const hasKidneyDisease = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'N18' || 
      d.name.toLowerCase().includes('kidney') || 
      d.name.toLowerCase().includes('renal') || 
      d.name.toLowerCase().includes('ckd')
    );
    const creatinineLab = labs.find((l: any) => l?.name?.toLowerCase().includes('creatinine'));
    const egfrLab = labs.find((l: any) => l?.name?.toLowerCase().includes('egfr') || l?.name?.toLowerCase().includes('gfr'));
    const hasElevatedCreatinine = creatinineLab && parseFloat(creatinineLab.result) > 1.2;
    const hasLowEgfr = egfrLab && parseFloat(egfrLab.result) < 60;
    const hasRenalImpairmentIndicator = hasKidneyDisease || hasElevatedCreatinine || hasLowEgfr;

    const hasLiverDisease = patientDiagnoses.some(d => 
      ['B18', 'K74'].includes(d.code.toUpperCase()) || 
      d.name.toLowerCase().includes('liver') || 
      d.name.toLowerCase().includes('hepatic') || 
      d.name.toLowerCase().includes('cirrhosis') || 
      d.name.toLowerCase().includes('hepatitis')
    );
    const liverLab = labs.find((l: any) => {
      const n = l?.name?.toLowerCase() || '';
      return n.includes('alt') || n.includes('ast') || n.includes('bilirubin') || n.includes('liver') || n.includes('lft');
    });
    const hasElevatedLiverEnzymes = liverLab && (liverLab.status === 'caution' || liverLab.status === 'critical' || parseFloat(liverLab.result) > 40);
    const hasLiverImpairmentIndicator = hasLiverDisease || hasElevatedLiverEnzymes;

    const hasHeartFailure = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'I50' || 
      d.name.toLowerCase().includes('heart failure') || 
      d.name.toLowerCase().includes('chf')
    );
    const hasCoronaryArteryDisease = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'I25' || 
      d.name.toLowerCase().includes('coronary') || 
      d.name.toLowerCase().includes('cad') || 
      d.name.toLowerCase().includes('ischemic heart') || 
      d.name.toLowerCase().includes('angina')
    );
    const hasCardioIndicator = hasHeartFailure || hasCoronaryArteryDisease;

    const hasDiabetes = patientDiagnoses.some(d => 
      d.code.toUpperCase().startsWith('E11') || 
      d.code.toUpperCase().startsWith('E10') || 
      d.name.toLowerCase().includes('diabetes') || 
      d.name.toLowerCase().includes('dm') || 
      d.name.toLowerCase().includes('diabetic')
    );
    const hba1cLab = labs.find((l: any) => l?.name?.toLowerCase().includes('hba1c') || l?.name?.toLowerCase().includes('a1c'));
    const hasElevatedHbA1c = hba1cLab && parseFloat(hba1cLab.result) > 6.5;
    const hasDiabetesIndicator = hasDiabetes || hasElevatedHbA1c;

    const hasHypertension = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'I10' || 
      d.name.toLowerCase().includes('hypertension') || 
      d.name.toLowerCase().includes('htn') || 
      d.name.toLowerCase().includes('high blood pressure')
    );
    const bpVital = vitals.find((v: any) => v?.label?.toUpperCase() === 'BP' || v?.label?.toLowerCase().includes('blood pressure'));
    let isBpCriticallyHigh = false;
    if (bpVital && typeof bpVital.value === 'string') {
      const systolic = parseInt(bpVital.value.split('/')[0]);
      if (systolic > 140) isBpCriticallyHigh = true;
    }
    const hasHypertensionIndicator = hasHypertension || isBpCriticallyHigh;

    const hasAsthmaOrCopd = patientDiagnoses.some(d => 
      ['J45', 'J44'].includes(d.code.toUpperCase()) || 
      d.name.toLowerCase().includes('asthma') || 
      d.name.toLowerCase().includes('copd') || 
      d.name.toLowerCase().includes('bronchial') || 
      d.name.toLowerCase().includes('respiratory') || 
      d.name.toLowerCase().includes('bronchitis')
    );

    const hasGout = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'M10' || 
      d.name.toLowerCase().includes('gout')
    );

    // 1. Check Allergies first
    const allergicMatch = allergies.find((allergy: any) => {
      if (!allergy) return false;
      let val = '';
      if (typeof allergy === 'string') {
        val = allergy;
      } else if (typeof allergy === 'object') {
        val = allergy.name || allergy.substance || allergy.allergy || '';
      } else {
        val = String(allergy);
      }
      const cleanAllergy = val.toLowerCase().trim();
      if (!cleanAllergy) return false;
      return lowerMed === cleanAllergy || lowerMed.includes(cleanAllergy) || cleanAllergy.includes(lowerMed);
    });

    if (allergicMatch) {
      let dispName = typeof allergicMatch === 'string' ? allergicMatch : (allergicMatch.name || allergicMatch.substance || allergicMatch.allergy || 'Unknown Allergy');
      return {
        status: 'UNSAFE' as const,
        severity: isRTL ? 'خطر حرج - تحسس' : 'Critical Allergy Risk',
        clinicalReasoning: isRTL 
          ? `رد فعل تحسسي دوائي حاد تجاه مادة البيئة النشطة. قد يؤدي التعرض إلى صدمة تحسسية حادة مهددة للحياة.` 
          : `Severe drug-allergy hypersensitivity hazard. Exposure can induce acute anaphylactic shock or major systemic injury.`,
        patientSpecificReasoning: isRTL
          ? `المريض لديه حساسية مسجلة من ${dispName} في السجل السريري الإلكتروني الخاص به.`
          : `Patient has a documented history of severe drug-induced allergy or hypersensitivity to ${dispName} in the EHR database.`,
        alternative: isRTL
          ? `تجنب هذه الفئة الدوائية تماماً. يرجى استخدام بديل آمن غير مسبب للحساسية الكيميائية المتصالبة.`
          : `Avoid this drug class entirely. Utilize non-cross-reactive pharmacological alternatives.`
      };
    }

    // 2. Check Specific Condition-Aware analysis (Kidneys, Liver, Cardio, Asthmas, Gouts)
    const isNsaid = nsaidList.some(n => lowerMed.includes(n));

    // A. NSAID in Kidney Disease (CKD)
    if (isNsaid && hasRenalImpairmentIndicator) {
      return {
        status: 'UNSAFE' as const,
        severity: isRTL ? 'موانع استخدام كلوية مطلقة' : 'Absolute Renal Contraindication',
        clinicalReasoning: isRTL
          ? `تمنع مضادات الالتهاب غير الستيروئيدية (NSAIDs) تصنيع بروستاغلاندين الكلى، مما يسبب تضيق الشريان الكلوي الوارد وانخفاض معدل الترشيح الكبيبي الحاد وتراكم السوائل.`
          : `NSAIDs inhibit renal prostaglandin synthesis, causing acute vasoconstriction of afferent renal arterioles, which precipitously drops glomerular filtration (GFR) and triggers fluid retention / acute kidney injury.`,
        patientSpecificReasoning: isRTL
          ? `المريض مصاب بـ ${hasKidneyDisease ? 'اعتلال الكلى المزمن (CKD)' : ''} ${creatinineLab ? `مع ارتفاع مستوى الكرياتينين المخبري (${creatinineLab.result} ${creatinineLab.unit})` : ''} مما يجعله عرضة للقصور الكلوي التام.`
          : `Patient has active kidney disease ${hasKidneyDisease ? '(CKD)' : ''} ${creatinineLab ? `with elevated Serum Creatinine of ${creatinineLab.result} ${creatinineLab.unit}` : ''}, making NSAID administration extremely hazardous for renal survival.`,
        alternative: isRTL
          ? `تجنب مضادات الالتهاب غير الستيروئيدية. ينصح باستخدام الأسيتامينوفين (الباراسيتامول) كبديل آمن لتخفيف الآلام.`
          : `Consider Acetaminophen instead of NSAIDs (e.g. Diclofenac, Ibuprofen) or optimize non-nephrotoxic systemic analgesic classes.`
      };
    }

    // B. Metformin in severe renal impairment
    if (lowerMed.includes('metformin') && hasRenalImpairmentIndicator) {
      return {
        status: 'UNSAFE' as const,
        severity: isRTL ? 'خطر حموضة لبنية مرتفع' : 'High Lactic Acidosis Contraindication',
        clinicalReasoning: isRTL
          ? `يتم تصفية الميتفورمين عبر الكلى بشكل أساسي. يؤدي القصور الكلوي إلى تراكم مستويات الدواء في الدم، مما يهدد بحدوث حموضة لبنية شديدة ووفيات عالية.`
          : `Metformin is exclusively cleared via renal excretion. Mild-to-severe renal impairment drastically decreases excretion, causing toxic systemic accumulation and a high hazard of life-threatening lactic acidosis.`,
        patientSpecificReasoning: isRTL
          ? `المريض يعاني من اعتلال كلوى ${creatinineLab ? `(مستوى الكرياتينين الحالي ${creatinineLab.result} ${creatinineLab.unit})` : ''}، وبذلك يتراكم الميتفورمين بشكل خطر.`
          : `Patient has documented renal impairment ${creatinineLab ? `with elevated creatinine (${creatinineLab.result} ${creatinineLab.unit})` : ''} which severely limits the safe excretion clearance of Metformin.`,
        alternative: isRTL
          ? `تجنب الميتفورمين. ينصح بالاعتماد على الأنسولين أو استخدام منظمات سكر حديثة متجانسة كلوياً مع مراقبة يومية.`
          : `Avoid Metformin. Consider adjusting background Insulin dose, or switch to DPP-4 inhibitors that don't depend on renal clearance.`
      };
    }

    // C. Beta blockers in severe Asthma or COPD
    if (hasAsthmaOrCopd && (lowerMed.includes('propranolol') || lowerMed.includes('metoprolol') || lowerMed.includes('carvedilol') || lowerMed.includes('atenolol'))) {
      const isSelective = !lowerMed.includes('propranolol') && !lowerMed.includes('carvedilol');
      return {
        status: isSelective ? ('CAUTION' as const) : ('UNSAFE' as const),
        severity: isSelective ? (isRTL ? 'حذر سريري شديد' : 'High Clinical Caution') : (isRTL ? 'موانع تنفسية مطلقة' : 'Absolute Respiratory Contraindication'),
        clinicalReasoning: isRTL
          ? `تغلق حاصرات مستقبلات بيتا مستقبلات بيتا-2 في الممرات الهوائية وقصبات الرئة، مما يعاكس التوسيع ويثير تشنجاً شعبياً حاداً يهدد الحياة.`
          : `Beta-adrenergic antagonists block airway beta-2 adrenergic receptors, directly opposing bronchial smooth muscle relaxation and potentially precipitating fatal bronchospasms.`,
        patientSpecificReasoning: isRTL
          ? `يعاني المريض من الربو الشعبي/COPD النشط، مما يجعل غلق بيتا تهديداً مباشراً لميكانيكية الرئة والتهوية.`
          : `Patient's medical history highlights severe reactive upper airway respiratory disease (Asthma/COPD), putting them at risk under beta-blockers.`,
        alternative: isRTL
          ? `استبدال حاصرات بيتا بحاصرات قنوات الكالسيوم (CCB) أو حاصرات مستقبلات الأنجيوتنسين (ARBs) مثل اللوسارتان.`
          : `Consider alternative cardioselective agents at micro-doses if mandatory, or favor safer antihypertensive classes like CCBs or ARBs.`
      };
    }

    // D. Hepatotoxic drugs in Liver disease
    const isHepatotoxic = ['atorvastatin', 'rosuvastatin', 'simvastatin', 'methotrexate', 'amiodarone'].some(n => lowerMed.includes(n));
    if (isHepatotoxic && hasLiverImpairmentIndicator) {
      return {
        status: 'UNSAFE' as const,
        severity: isRTL ? 'ارتفاع خطر السمية الكبدية' : 'Hepatotoxicity Contraindication',
        clinicalReasoning: isRTL
          ? `يتعرض استقلاب الدواء كبدياً للتراجع الحاد في حالات الاعتلال الكبدي، مما يحفز التراكم الدوائي المباشر وتلف الخلايا الكبدية الوعائي (DILI).`
          : `Hepatotoxic drug metabolic clearance is compromised in hepatic insufficiency, elevating serum concentration and risking accelerated drug-induced liver injury (DILI) or worsening encephalopathy.`,
        patientSpecificReasoning: isRTL
          ? `الملف الطبي للمريض يكشف عن إصابة كبدية ${hasLiverDisease ? '(تليف الكبد / التهاب الكبد)' : ''} ${liverLab ? `مع مؤشرات إنزيمية مرتفعة (${liverLab.result})` : ''} مما يستدعي تجنب المواد المجهدة للكبد.`
          : `Patient's history of liver disease / Cirrhosis ${liverLab ? `with elevated liver enzymes (${liverLab.result})` : ''} restricts hepatic-stressing agents.`,
        alternative: isRTL
          ? `تجنب الستاتينات والأسبرين الجهازي والميثوتريكسيت. مراقبة وظائف الكبد (LFTs) دورياً أمر حتمي لتفادي التدهور.`
          : `Avoid high-dose statins (Atorvastatin) or Methotrexate. Optimize lipid lowering or immunosuppression via alternative non-hepatic pathways with frequent LFT monitoring.`
      };
    }

    // E. Heart Failure + Verapamil/Diltiazem
    if (hasHeartFailure && (lowerMed.includes('verapamil') || lowerMed.includes('diltiazem'))) {
      return {
        status: 'UNSAFE' as const,
        severity: isRTL ? 'إبرام قلبي مضاد' : 'Relative Cardiac Contraindication',
        clinicalReasoning: isRTL
          ? `تمتلك حاصرات قنوات الكالسيوم غير ثنائية الهيدروبيريدين تأثيراً سلبياً كبيراً في قوة انقباض عضلة القلب، مما يفاقم قصور القلب الاحتقاني ويؤدي للموت القلبي المفاجئ.`
          : `Non-dihydropyridine CCBs exert robust negative inotropic effects, suppressing myocardial contractility and stroke volume, leading to acute exacerbation/decompensation of congestive heart failure.`,
        patientSpecificReasoning: isRTL
          ? `المريض مشخص بقصور حاد في وظائف القلب (Heart Failure)، وإعطاؤه الفيراباميل قد يسبب تجمعاً رطلوياً للسوائل وصدمة قلبية.`
          : `Patient has a formal history of chronic heart failure. Administering non-dihydropyridine CCBs would trigger negative inotrope-induced decompensation.`,
        alternative: isRTL
          ? `استخدام حاصرات قنوات الكالسيوم ثنائية الهيدروبيريدين الآمنة مثل الأملوديبين بدلاً من الفيراباميل والامتناع النهائي عن المواد المضعفة للضخ.`
          : `Use dihydropyridine Calcium Channel Blockers (e.g. Amlodipine) which do not suppress myocardial contractility, while tracking weekly weights.`
      };
    }

    // F. Gout + Thiazides (Hydrochlorothiazide)
    if (hasGout && lowerMed.includes('hydrochlorothiazide')) {
      return {
        status: 'CAUTION' as const,
        severity: isRTL ? 'خطر هجوم النقرس حاد' : 'Gouty Flare Caution',
        clinicalReasoning: isRTL
          ? `تتنافس المدرات الثيازيدية مع حمض البوليك (Uric Acid) في الأنابيب الكلوية مما يقلل طرحه في البول ويرفع تركيزه الشرياني، مؤدياً لنوبة نقرس مؤلمة.`
          : `Thiazide diuretics compete with uric acid for active tubular secretion in the kidney, decreasing uric acid clearance, raising plasma levels, and triggering severe arthritic gouty attacks.`,
        patientSpecificReasoning: isRTL
          ? `المريض لديه تاريخ مسبق من النقرس (Gout)، الهيدروكلوروثيازيد سيعيق الإخراج الكلوي لحمض اليوريك ويفاقم أعراض المفاصل حركياً.`
          : `Patient has a documented clinical history of Gout. Initiating Hydrochlorothiazide will impair renal excretion of uric acid, increasing systemic crystal deposition risk.`,
        alternative: isRTL
          ? `البدء بحذر أو التبديل لدواء لوسارتان (Losartan) لفوائده الإضافية في خفض وطرح حمض البوليك عبر البول.`
          : `Consider substituting Hydrochlorothiazide with Losartan, which possesses exceptional uricosuric action that actually lowers uric acid levels instead.`
      };
    }

    // G. Kidneys + Potassium retention (Spironolactone)
    if (hasRenalImpairmentIndicator && lowerMed.includes('spironolactone')) {
      return {
        status: 'UNSAFE' as const,
        severity: isRTL ? 'خطر حرج لفرط البوتاسيوم' : 'Hyperkalemia Threat',
        clinicalReasoning: isRTL
          ? `يمنع السبيرونولاكتون طرح البوتاسيوم في القنوات الكلوية البعيدة. في ظل القصور الكلوي، يتراكم البوتاسيوم بسرعة فائقة مسبباً تشنجات قلبية وموت مفاجئ.`
          : `Spironolactone decreases urinary potassium excretion. When GFR is reduced, aldosterone inhibition causes severe potassium accumulation, potentially producing lethal heart arrhythmias.`,
        patientSpecificReasoning: isRTL
          ? `يعاني المريض من قصور كلوي مسبق، ومدرات حبس البوتاسيوم تمثل خطراً قلبياً داهماً.`
          : `Patient's renal clearance is compromised, making co-prescription of potassium-sparing diuretics dangerous without continuous biochemical assay audits.`,
        alternative: isRTL
          ? `استبدله بجرعات دقيقة من الفيروسيميد بمراقبة الأملاح والمعايرة اليومية للبوتاسيوم.`
          : `Avoid Spironolactone. Utilize loop diuretics (e.g. Furosemide) for sodium/volume excretion if renal function allows, combined with lab monitoring of K+.`
      };
    }

    // H. Drug-Drug Interaction
    for (const curMed of currentMeds) {
      const curName = curMed.name.toLowerCase().trim();
      
      const interaction = INTERACTION_RULES.find(rule => {
        const rA = rule.drugA.toLowerCase();
        const rB = rule.drugB.toLowerCase();
        
        const matched = (lowerMed.includes(rA) && curName.includes(rB)) || (lowerMed.includes(rB) && curName.includes(rA));
        if (matched) return true;

        if (rA === 'nsaids' || rB === 'nsaids') {
          const specific = rA === 'nsaids' ? rB : rA;
          const isNsaidMed = nsaidList.some(n => lowerMed.includes(n));
          const isNsaidCur = nsaidList.some(n => curName.includes(n));
          if (
            (lowerMed.includes(specific) && isNsaidCur) ||
            (curName.includes(specific) && isNsaidMed)
          ) {
            return true;
          }
        }
        return false;
      });

      if (interaction) {
        const isSevere = interaction.severity === 'SEVERE';
        return {
          status: isSevere ? ('UNSAFE' as const) : ('CAUTION' as const),
          severity: isSevere 
            ? (isRTL ? 'خطر مرتفع للغاية' : 'High risk') 
            : (isRTL ? 'خطر متوسط' : 'Moderate risk'),
          clinicalReasoning: isRTL
            ? `تداخل دوائي متبادل: ${medName} و ${curMed.name} يسبب تعارضاً صيدلانياً (${interaction.description}).`
            : `Drug-to-drug intersection conflict: concurrent administrative use of ${medName} and ${curMed.name} triggers metabolic interference (${interaction.description}).`,
          patientSpecificReasoning: isRTL
            ? `المريض يتناول حالياً ${curMed.name}، مما يزيد من احتمالية التداخل السام مع الدواء المضاف.`
            : `Patient is concurrently prescribed ${curMed.name}, which significantly elevates metabolic/therapeutic conflict risks with ${medName}.`,
          alternative: isRTL
            ? `علاج بديل مقترح أو خطة متابعة: ${interaction.recommendation}`
            : `Alternative Recommendation: ${interaction.recommendation}`
        };
      }
    }

    // Default safe response
    return {
      status: 'SAFE' as const,
      severity: isRTL ? 'متوافق وآمن' : 'Clinically Compatible',
      clinicalReasoning: isRTL
        ? `متوافق مع التشخيص الحالي للمريض، وملف الأدوية، وحالة الحساسية، ووظائف الأعضاء.`
        : `Compatible with the patient's current diagnoses, medication profile, allergy status, and organ function.`,
      patientSpecificReasoning: isRTL
        ? `آمن بناءً على خلو سجل المريض ${selectedPatient.name} من الحساسية والموانع المرتبطة بوظائف الكلى والكبد والقلب.`
        : `Safe based on patient ${selectedPatient.name}'s profile: no matching allergies, drug-drug conflicts, organ clearance limitations, or high-risk disease triggers detected.`,
      alternative: ''
    };
  };

  const calculateClinicalSafetyScore = (medName: string) => {
    const detailed = getDetailedClinicalRisk(medName);
    const norm = medName.toLowerCase().trim();
    const currentMeds = selectedPatient?.medications || [];
    
    let pct = "95%";
    let reason = isRTL 
      ? "عوامل إيجابية: متوافق مع المريض وخالٍ من التعارضات والتحسس." 
      : "Positive factors: No allergy conflict, compatible with current regimen.";
    
    // Check if it was an UNSAFE due to Allergy
    const allergies = selectedPatient?.allergies || [];
    const allergicMatch = allergies.find((allergy: any) => {
      if (!allergy) return false;
      let val = '';
      if (typeof allergy === 'string') val = allergy;
      else if (typeof allergy === 'object') val = allergy.name || allergy.substance || allergy.allergy || '';
      return val.toLowerCase().trim() === norm || norm.includes(val.toLowerCase().trim()) || val.toLowerCase().trim().includes(norm);
    });

    if (allergicMatch) {
      pct = "85%";
      const label = typeof allergicMatch === 'string' ? allergicMatch : (allergicMatch.name || allergicMatch.substance || "allergen");
      reason = isRTL
        ? `عوامل الخطر: تعارض تحسسي دوائي حاد مع المادة المسببة للحساسية (${label}).`
        : `Risk factors: Absolute allergy hypersensitivity conflict with ${label}.`;
      return { pct, reason };
    }

    // Check specific clinical condition mappings:
    const hasKidneyDisease = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'N18' || d.name.toLowerCase().includes('kidney') || d.name.toLowerCase().includes('renal') || d.name.toLowerCase().includes('ckd')
    );
    const isNsaid = nsaidList.some(n => norm.includes(n));
    if (isNsaid && hasKidneyDisease) {
      pct = "90%";
      reason = isRTL
        ? "عوامل الخطر: خطورة كلوية مطلقة ناتجة عن مضادات الالتهاب غير الستيروئيدية في مرض الكلى المزمن."
        : "Risk factors: Renal afferent vasoconstriction risk from NSAIDs in Chronic Kidney Disease.";
      return { pct, reason };
    }

    if (norm.includes('metformin') && hasKidneyDisease) {
      pct = "92%";
      reason = isRTL
        ? "عوامل الخطر: تراكم خطر للميتفورمين وتهديد متفاقم بالحموضة اللبنية في وجود القصور الكلوي."
        : "Risk factors: Lactic acidosis contraindication with Metformin in renal impairment.";
      return { pct, reason };
    }

    const hasAsthmaOrCopd = patientDiagnoses.some(d => 
      ['J45', 'J44'].includes(d.code.toUpperCase()) || d.name.toLowerCase().includes('asthma') || d.name.toLowerCase().includes('copd')
    );
    if (hasAsthmaOrCopd && (norm.includes('propranolol') || norm.includes('metoprolol') || norm.includes('carvedilol') || norm.includes('atenolol'))) {
      const isSelective = !norm.includes('propranolol') && !norm.includes('carvedilol');
      pct = isSelective ? "50%" : "88%";
      reason = isRTL
        ? `عوامل الخطر: خطورة تشنج برونكي حاد ناتج عن غلق مستقبلات بيتا في ${isSelective ? 'الرئة والتهوية' : 'حالة الربو/الانسداد الرئوي الشديد'}.`
        : `Risk factors: Bronchospasm bronchopulmonary hazard from beta-antagonist in patient with Asthma/COPD.`;
      return { pct, reason };
    }

    const hasLiverDisease = patientDiagnoses.some(d => 
      ['B18', 'K74'].includes(d.code.toUpperCase()) || d.name.toLowerCase().includes('liver') || d.name.toLowerCase().includes('hepatic') || d.name.toLowerCase().includes('cirrhosis')
    );
    const isHepatotoxic = ['atorvastatin', 'rosuvastatin', 'simvastatin', 'methotrexate', 'amiodarone'].some(n => norm.includes(n));
    if (isHepatotoxic && hasLiverDisease) {
      pct = "82%";
      reason = isRTL
        ? "عوامل الخطر: سمية كبدية أو عطب خلايا الكبد المصابة نتيجة تراكم الأدوية المنهكة للكبد."
        : "Risk factors: Potential hepatotoxicity and drug-induced liver injury in active liver disease.";
      return { pct, reason };
    }

    const hasHeartFailure = patientDiagnoses.some(d => d.code.toUpperCase() === 'I50' || d.name.toLowerCase().includes('heart failure') || d.name.toLowerCase().includes('chf'));
    if (hasHeartFailure && (norm.includes('verapamil') || norm.includes('diltiazem'))) {
      pct = "90%";
      reason = isRTL
        ? "عوامل الخطر: تأثيرات سلبية في انقباض عضلة القلب وتدهور فشل القلب الاحتقاني."
        : "Risk factors: Negative inotropic effects prompting cardiac decompensation in Heart Failure.";
      return { pct, reason };
    }

    if (hasKidneyDisease && norm.includes('spironolactone')) {
      pct = "94%";
      reason = isRTL
        ? "عوامل الخطر: احتفاظ خطر بالبوتاسيوم يهدد القلب بفرط البوتاسيوم الشرياني."
        : "Risk factors: High risk of potassium retention leading to hyperkalemia in renal impairment.";
      return { pct, reason };
    }

    const hasGout = patientDiagnoses.some(d => d.code.toUpperCase() === 'M10' || d.name.toLowerCase().includes('gout'));
    if (hasGout && norm.includes('hydrochlorothiazide')) {
      pct = "50%";
      reason = isRTL
        ? "عوامل الخطر: قلة تصفية حمض البوليك مما يزيد خطر نوبة نقرس حلقة حادة في المفاصل."
        : "Risk factors: Inhibited uric acid excretion, risking painful gouty arthritic flare.";
      return { pct, reason };
    }

    // Now check if it's a Drug-Drug Interaction
    for (const curMed of currentMeds) {
      const curName = curMed.name.toLowerCase().trim();
      const rule = INTERACTION_RULES.find(r => {
        const rA = r.drugA.toLowerCase();
        const rB = r.drugB.toLowerCase();
        const direct = (norm.includes(rA) && curName.includes(rB)) || (norm.includes(rB) && curName.includes(rA));
        if (direct) return true;
        if (rA === 'nsaids' || rB === 'nsaids') {
          const spec = rA === 'nsaids' ? rB : rA;
          const isN = nsaidList.some(n => norm.includes(n));
          const isC = nsaidList.some(n => curName.includes(n));
          return (norm.includes(spec) && isC) || (curName.includes(spec) && isN);
        }
        return false;
      });

      if (rule) {
        if (rule.severity === 'SEVERE') {
          pct = "80%";
          reason = isRTL
            ? `عوامل الخطر: تداخل دوائي متبادل شديد الخطورة مع ${curMed.name} (${rule.description}).`
            : `Risk factors: Severe drug interaction with ${curMed.name} (${rule.description}).`;
        } else {
          pct = "50%";
          reason = isRTL
            ? `عوامل الخطر: تداخل دوائي متبادل متوسط مع ${curMed.name} (${rule.description}).`
            : `Risk factors: Moderate drug interaction with ${curMed.name} (${rule.description}).`;
        }
        return { pct, reason };
      }
    }

    // Default based on status
    if (detailed.status === 'SAFE') {
      pct = "95%";
      reason = isRTL
        ? "عوامل إيجابية: متوافق مع المريض وخالٍ من التعارضات والتحسس."
        : "Positive factors: No allergy conflict, compatible with current regimen.";
    } else if (detailed.status === 'CAUTION') {
      pct = "50%";
      reason = isRTL
        ? "عوامل الخطر: يتطلب حذراً ومراقبة سريرية مع ضبط محتمل للجرعات."
        : "Risk factors: Requires clinical caution and potential dose adjustment.";
    } else {
      pct = "85%";
      reason = isRTL
        ? "عوامل الخطر: تداخل محتمل مع وظائف الأعضاء أو تاريخ المريض المرضي."
        : "Risk factors: Contraindications detected based on patient's clinical conditions.";
    }

    return { pct, reason };
  };

  const getInteractionPercentageAndReason = (item: InteractionResult) => {
    let pct = "50%";
    let reason = "";

    const dA = item.drugA.toLowerCase().trim();
    const dB = item.drugB.toLowerCase().trim();
    const severity = (item.severity as string).toUpperCase();

    // Check exact predefined percentages
    if ((dA.includes("propranolol") && dB.includes("albuterol")) || (dB.includes("propranolol") && dA.includes("albuterol"))) {
      pct = "75%";
    } else if ((dA.includes("propranolol") && dB.includes("salmeterol")) || (dB.includes("propranolol") && dA.includes("salmeterol"))) {
      pct = "75%";
    } else if ((dA.includes("metoprolol") && dB.includes("albuterol")) || (dB.includes("metoprolol") && dA.includes("albuterol"))) {
      pct = "45%";
    } else if ((dA.includes("atenolol") && dB.includes("albuterol")) || (dB.includes("atenolol") && dA.includes("albuterol"))) {
      pct = "40%";
    } else if ((dA.includes("carvedilol") && dB.includes("albuterol")) || (dB.includes("carvedilol") && dA.includes("albuterol"))) {
      pct = "70%";
    } else if ((dA.includes("furosemide") && dB.includes("gentamicin")) || (dB.includes("furosemide") && dA.includes("gentamicin"))) {
      pct = "55%";
    } else if ((dA.includes("metformin") && (dB.includes("contrast") || dB.includes("dye"))) || ((dA.includes("contrast") || dA.includes("dye")) && dB.includes("metformin"))) {
      pct = "80%";
    } else if ((dA.includes("omeprazole") && dB.includes("clopidogrel")) || (dB.includes("omeprazole") && dA.includes("clopidogrel"))) {
      pct = "25%";
    } else if ((dA.includes("warfarin") && dB.includes("metronidazole")) || (dB.includes("warfarin") && dA.includes("metronidazole"))) {
      pct = "50%";
    } else if ((dA.includes("levothyroxine") && dB.includes("calcium")) || (dB.includes("levothyroxine") && dA.includes("calcium"))) {
      pct = "20%";
    } else if ((dA.includes("metformin") && dB.includes("alcohol")) || (dB.includes("metformin") && dA.includes("alcohol"))) {
      pct = "45%";
    } else if ((dA.includes("lisinopril") && (dB.includes("potassium") || dB.includes("supplement"))) || (dB.includes("lisinopril") && (dA.includes("potassium") || dA.includes("supplement")))) {
      pct = "85%";
    } else if (severity === 'SEVERE' || severity === 'UNSAFE') {
      pct = "80%";
    } else if (severity === 'MODERATE') {
      pct = "50%";
    } else if (severity === 'MILD') {
      pct = "25%";
    } else {
      pct = "95%";
    }

    const activeConditionsEn: string[] = [];
    const activeConditionsAr: string[] = [];
    
    const hasKidneyDisease = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'N18' || d.name.toLowerCase().includes('kidney') || d.name.toLowerCase().includes('renal') || d.name.toLowerCase().includes('ckd')
    );
    if (hasKidneyDisease) {
      activeConditionsEn.push("chronic kidney disease");
      activeConditionsAr.push("مرض الكلى المزمن");
    }
    const hasHypertension = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'I10' || d.name.toLowerCase().includes('hypertension') || d.name.toLowerCase().includes('htn')
    );
    if (hasHypertension) {
      activeConditionsEn.push("hypertension");
      activeConditionsAr.push("ارتفاع ضغط الدم");
    }
    const hasDiabetes = patientDiagnoses.some(d => 
      d.code.toUpperCase().startsWith('E11') || d.code.toUpperCase().startsWith('E10') || d.name.toLowerCase().includes('diabetes')
    );
    if (hasDiabetes) {
      activeConditionsEn.push("diabetes");
      activeConditionsAr.push("داء السكري");
    }
    const hasHeartFailure = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'I50' || d.name.toLowerCase().includes('heart failure') || d.name.toLowerCase().includes('chf')
    );
    if (hasHeartFailure) {
      activeConditionsEn.push("heart failure");
      activeConditionsAr.push("قصور القلب");
    }
    const hasAsthmaOrCopd = patientDiagnoses.some(d => 
      ['J45', 'J44'].includes(d.code.toUpperCase()) || d.name.toLowerCase().includes('asthma') || d.name.toLowerCase().includes('copd')
    );
    if (hasAsthmaOrCopd) {
      activeConditionsEn.push("asthma/COPD");
      activeConditionsAr.push("الربو أو الانسداد الرئوي");
    }

    const condNamesEn = activeConditionsEn.length > 0 ? activeConditionsEn.join(", ") : "no severe comorbidities";
    const condNamesAr = activeConditionsAr.length > 0 ? activeConditionsAr.join(" و ") : "لا توجد مضاعفات شديدة";

    if (isRTL) {
      if (severity === 'SAFE' || severity === 'LOW') {
        reason = `عوامل الخطر: لا يوجد تعارض دوائي معروف بين [${item.drugA}] و [${item.drugB}]، مع وجود حالة [${condNamesAr || 'سليمة'}].`;
      } else {
        reason = `عوامل الخطر: تداخل دوائي مع [${item.drugB}]، حالة [${condNamesAr || 'الحالة السريرية العامة'}].`;
      }
    } else {
      if (severity === 'SAFE' || severity === 'LOW') {
        reason = `Risk factors: No known interaction between [${item.drugA}] and [${item.drugB}], patient has [${condNamesEn}].`;
      } else {
        reason = `Risk factors: Drug interaction with [${item.drugB}], [${condNamesEn}].`;
      }
    }

    return { pct, reason };
  };

  const getPercentageBadgeClass = (pctStr: string, status?: string) => {
    const normStatus = status?.toUpperCase() || "";
    if (normStatus.includes("SAFE") || normStatus.includes("LOW") || normStatus === "SAFE") {
      return "px-2 py-0.5 text-[10px] font-black rounded-full bg-green-100 text-green-700 border border-green-200 flex items-center leading-none";
    }
    const num = parseInt(pctStr, 10);
    if (isNaN(num)) {
      return "px-2 py-0.5 text-[10px] font-black rounded-full bg-green-100 text-green-700 border border-green-200 flex items-center leading-none";
    }
    if (num <= 30) {
      return "px-2 py-0.5 text-[10px] font-black rounded-full bg-green-100 text-green-700 border border-green-200 flex items-center leading-none";
    } else if (num <= 60) {
      return "px-2 py-0.5 text-[10px] font-black rounded-full bg-yellow-100 text-yellow-700 border border-yellow-200 flex items-center leading-none";
    } else {
      return "px-2 py-0.5 text-[10px] font-black rounded-full bg-red-100 text-red-700 border border-red-200 flex items-center leading-none";
    }
  };

  const getDetailedInteractionDetails = (item: any) => {
    const drA = item.drugA.toLowerCase();
    const drB = item.drugB.toLowerCase();
    
    const isSevere = item.severity === 'SEVERE';
    const isModerate = item.severity === 'MODERATE';
    
    // Evaluate patient-wide attributes:
    const activeConditionsEn: string[] = [];
    const activeConditionsAr: string[] = [];
    
    // 1. Kidney
    const hasKidneyDisease = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'N18' || 
      d.name.toLowerCase().includes('kidney') || 
      d.name.toLowerCase().includes('renal') || 
      d.name.toLowerCase().includes('ckd')
    );
    const labs = selectedPatient?.labResults || selectedPatient?.labs || [];
    const creatinineLab = labs.find((l: any) => l?.name?.toLowerCase().includes('creatinine'));
    const egfrLab = labs.find((l: any) => l?.name?.toLowerCase().includes('egfr') || l?.name?.toLowerCase().includes('gfr'));
    const hasElevatedCreatinine = creatinineLab && parseFloat(creatinineLab.result) > 1.2;
    const hasLowEgfr = egfrLab && parseFloat(egfrLab.result) < 60;
    
    if (hasKidneyDisease || hasElevatedCreatinine || hasLowEgfr) {
      activeConditionsEn.push("chronic kidney disease");
      activeConditionsAr.push("مرض الكلى المزمن");
    }

    // 2. Hypertension / Blood Pressure
    const hasHypertension = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'I10' || 
      d.name.toLowerCase().includes('hypertension') || 
      d.name.toLowerCase().includes('htn') || 
      d.name.toLowerCase().includes('high blood pressure')
    );
    const vitals = selectedPatient?.vitals || [];
    const bpVital = vitals.find((v: any) => v?.label?.toUpperCase() === 'BP' || v?.label?.toLowerCase().includes('blood pressure'));
    let isBpCriticallyHigh = false;
    if (bpVital && typeof bpVital.value === 'string') {
      const systolic = parseInt(bpVital.value.split('/')[0]);
      if (systolic > 140) isBpCriticallyHigh = true;
    }
    if (hasHypertension || isBpCriticallyHigh) {
      activeConditionsEn.push("hypertension");
      activeConditionsAr.push("ارتفاع ضغط الدم");
    }

    // 3. Diabetes
    const hasDiabetes = patientDiagnoses.some(d => 
      d.code.toUpperCase().startsWith('E11') || 
      d.code.toUpperCase().startsWith('E10') || 
      d.name.toLowerCase().includes('diabetes') || 
      d.name.toLowerCase().includes('dm')
    );
    const hba1cLab = labs.find((l: any) => l?.name?.toLowerCase().includes('hba1c') || l?.name?.toLowerCase().includes('a1c'));
    const hasElevatedHbA1c = hba1cLab && parseFloat(hba1cLab.result) > 6.5;
    if (hasDiabetes || hasElevatedHbA1c) {
      activeConditionsEn.push("diabetes");
      activeConditionsAr.push("داء السكري");
    }

    // 4. Heart Failure
    const hasHeartFailure = patientDiagnoses.some(d => 
      d.code.toUpperCase() === 'I50' || 
      d.name.toLowerCase().includes('heart failure') || 
      d.name.toLowerCase().includes('chf')
    );
    if (hasHeartFailure) {
      activeConditionsEn.push("congestive heart failure");
      activeConditionsAr.push("قصور القلب الاحتقاني");
    }

    // 5. Asthma / COPD
    const hasAsthmaOrCopd = patientDiagnoses.some(d => 
      ['J45', 'J44'].includes(d.code.toUpperCase()) || 
      d.name.toLowerCase().includes('asthma') || 
      d.name.toLowerCase().includes('copd')
    );
    if (hasAsthmaOrCopd) {
      activeConditionsEn.push("asthma/COPD");
      activeConditionsAr.push("الربو أو الانسداد الرئوي المزمن");
    }

    // 6. Liver Disease
    const hasLiverDisease = patientDiagnoses.some(d => 
      ['B18', 'K74'].includes(d.code.toUpperCase()) || 
      d.name.toLowerCase().includes('liver') || 
      d.name.toLowerCase().includes('hepatic') || 
      d.name.toLowerCase().includes('cirrhosis') || 
      d.name.toLowerCase().includes('hepatitis')
    );
    const liverLab = labs.find((l: any) => {
      const n = l?.name?.toLowerCase() || '';
      return n.includes('alt') || n.includes('ast') || n.includes('bilirubin') || n.includes('liver') || n.includes('lft');
    });
    const hasElevatedLiverEnzymes = liverLab && (liverLab.status === 'caution' || liverLab.status === 'critical' || parseFloat(liverLab.result) > 40);
    const hasLiverImpairmentIndicator = hasLiverDisease || hasElevatedLiverEnzymes;
    if (hasLiverImpairmentIndicator) {
      activeConditionsEn.push("liver disease");
      activeConditionsAr.push("مرض الكبيس أو الكبد");
    }

    // Build the dynamic severity additions
    let riskIncreaseNoteEn = "";
    let riskIncreaseNoteAr = "";
    if (activeConditionsEn.length > 0) {
      let condsText = "";
      if (activeConditionsEn.length === 1) {
        condsText = activeConditionsEn[0];
      } else if (activeConditionsEn.length === 2) {
        condsText = `${activeConditionsEn[0]} and ${activeConditionsEn[1]}`;
      } else {
        const last = activeConditionsEn[activeConditionsEn.length - 1];
        const rest = activeConditionsEn.slice(0, -1).join(', ');
        condsText = `${rest}, and ${last}`;
      }
      riskIncreaseNoteEn = `Risk increased because patient has ${condsText}.`;
    }
    if (activeConditionsAr.length > 0) {
      riskIncreaseNoteAr = `يزداد الخطر نظراً لإصابة المريض بـ ${activeConditionsAr.join(' و ')}.`;
    }

    let severityAdditionEn = riskIncreaseNoteEn ? ` ${riskIncreaseNoteEn}` : "";
    let severityAdditionAr = riskIncreaseNoteAr ? ` ${riskIncreaseNoteAr}` : "";

    let clinicalReasoning = isRTL 
      ? 'تفاعل دوائي متبادل يؤثر على الامتصاص أو الاستقلاب العضوي.' 
      : 'Pharmacodynamic synergy or pharmacokinetic inhibition creating elevated physiological stress.';
    
    let baseSeverityEn = isSevere ? 'Severe interaction.' : isModerate ? 'Moderate interaction.' : 'Mild interaction.';
    let baseSeverityAr = isSevere ? 'تفاعل شديد الخطورة.' : isModerate ? 'تفاعل متوسط.' : 'تفاعل خفيف.';

    let severityContext = isRTL ? `${baseSeverityAr}${severityAdditionAr}` : `${baseSeverityEn}${severityAdditionEn}`;

    let patientStr = isRTL 
      ? `تم الكشف السريري من مراجعة السجل الطبي والتحاليل الفسيولوجية للمريض.`
      : `Elevated trigger determined based on current patient demographics, concurrent medication lists, and medical background.`;
    let alternative = item.recommendation;

    // A. Warfarin + Aspirin
    if ((drA.includes('warfarin') && drB.includes('aspirin')) || (drA.includes('aspirin') && drB.includes('warfarin'))) {
      clinicalReasoning = isRTL
        ? 'تأثير تآزري مضاد لتخثر الدم: كلاهما يعطل سبل التخثر المختلفة مما يضعف التئام الأوعية ويضاعف خطر النزيف.'
        : 'Synergistic anti-hemostatic effect: concurrent inhibition of platelet aggregation (Aspirin) and clotting factor synthesis (Warfarin).';
      
      const rateEn = "Critical risk (~4x relative risk increase of major internal systemic hemorrhage).";
      const rateAr = "خطر حرج: زيادة تبلغ حوالي 4 أضعاف في احتمال حدوث نزيف داخلي شديد.";
      severityContext = isRTL ? `${rateAr}${severityAdditionAr}` : `${rateEn}${severityAdditionEn}`;
      
      patientStr = isRTL
        ? `المريض المحدد لديه فرط الحساسية الوعائية وتخثر دم معيق لتطبيق كلاهما.`
        : `Patient is flagged as taking Warfarin and Aspirin concurrently, severely threatening vasomotor safety.`;
    }
    // B. Lisinopril + Spironolactone
    else if ((drA.includes('lisinopril') && drB.includes('spironolactone')) || (drA.includes('spironolactone') && drB.includes('lisinopril'))) {
      clinicalReasoning = isRTL
        ? 'تأثيرات مضافة لحبس البوتاسيوم في الكلى: يؤدي استخدام حاصرات مستقبلات الأنجيوتنسين ومضادات الألدوستيرون معاً لمنع الطرح الكلوي للبوتاسيوم.'
        : 'Additive potassium retention: co-administration of ACE inhibitors and aldosterone antagonists restricts renal excretion of potassium.';
      
      const rateEn = "Critical risk (Clinically observed hyperkalemia rate of 18-20% in co-prescribed groups).";
      const rateAr = "خطر حرج: معدل حدوث فرط بوتاسيوم الدم لمرضى الفئة المقارنة يصل لـ 18-20٪.";
      severityContext = isRTL ? `${rateAr}${severityAdditionAr}` : `${rateEn}${severityAdditionEn}`;
      
      patientStr = isRTL
        ? `يصاحب المريض تاريخ فرط ضغط الدم أو مرض السكري النشط مما يعزز خطر فرط البوتاسيوم في أنسجة القلب.`
        : `Patient's active renal function profile combined with Lisinopril suggests close hyperkalemia risk.`;
    }
    // C. Warfarin + NSAID
    else if (drA.includes('warfarin') || drB.includes('warfarin')) {
      clinicalReasoning = isRTL
        ? 'مضادات الالتهاب غير الستيرويدية تعرقل تجمعات الصفائح الدموية وتسبب تقرحات غشاء المعدة، مما يجعل النزيف تحت الوارفارين شديد الاحتمالية.'
        : 'NSAIDs compromise platelet aggregation and injure gastric mucosa, heavily magnifying Warfarin-induced bleeding pathways.';
      
      const rateEn = "Critical risk (~3x to 5x increased risk of acute upper gastrointestinal bleeding).";
      const rateAr = "خطر حرج: زيادة من 3 إلى 5 أضعاف في خطر حدوث نزيف معدي معوي حاد.";
      severityContext = isRTL ? `${rateAr}${severityAdditionAr}` : `${rateEn}${severityAdditionEn}`;
      
      patientStr = isRTL
        ? `ملف المريض يشمل تداخلات النزيف وتحديات تصفية الكلى المصاحبة.`
        : `Co-administering NSAIDs on patient under active anticoagulant (Warfarin) medication severely multiplies bleeding indices.`;
    }
    // D. Metformin + Contrast (Dye)
    else if ((drA.includes('metformin') && drB.includes('contrast')) || (drB.includes('metformin') && drA.includes('contrast'))) {
      clinicalReasoning = isRTL
        ? 'صبغة التباين تضعف التصفية الكلوية مؤقتاً، مما يؤدي إلى انخفاض الترشيح الكبيبي وتهديد مباشر بالحموضة اللبنية الميتة.'
        : 'Contrast media temporarily reduces kidney clearance, promoting systemic Metformin accumulation and subsequent lactic acidosis.';
      
      const rateEn = "Critical risk (High mortality risk of metformin-induced lactic acidosis in impaired renal margins).";
      const rateAr = "خطر حرج: خطر الإصابة بحموضة لبنية مهددة للحياة مع معدل وفيات مرتفع في وجود قصور كلوي.";
      severityContext = isRTL ? `${rateAr}${severityAdditionAr}` : `${rateEn}${severityAdditionEn}`;
      
      patientStr = isRTL
        ? `وجود إصابة المريض الحالية يدعو لتعليق فوري للميتفورمين قبل الفحص الإشعاعي.`
        : `Elevated organ function hazard detected. Pre-procedural contrast protocol requires withholding Metformin for 48 hours.`;
    }
    // E. Lisinopril + Aspirin (Specific example from prompt)
    else if ((drA.includes('lisinopril') && drB.includes('aspirin')) || (drB.includes('lisinopril') && drA.includes('aspirin'))) {
      clinicalReasoning = isRTL
        ? 'يقلل الأسبرين بجرعاته المضادة للالتهاب من تصنيع البروستاغلاندينات الموسعة للشرايين الكلوية، مما يعاكس الأثر الخافض للضغط لحاصرات ACE ويقلل كفاءة الكلى.'
        : 'Aspirin inhibits renal vasodilatory prostaglandins, opposing the systemic vasodilatory and antihypertensive mechanism of Lisinopril, which can reduce GFR.';
      
      severityContext = isRTL ? `${baseSeverityAr}${severityAdditionAr}` : `${baseSeverityEn}${severityAdditionEn}`;
      
      patientStr = isRTL
        ? `المريض مشخص بـ ${activeConditionsAr.join(' و ')}، مما يضاعف من خطر التداخل الدوائي التراكمي.`
        : `Patient condition profile shows ${activeConditionsEn.join(' and ')}, magnifying the cumulative risk.`;
    }

    return {
      clinicalReasoning,
      severityContext,
      patientStr,
      alternative,
      riskIncreaseNoteEn,
      riskIncreaseNoteAr
    };
  };

  // When patient selection shifts, load patient's current medications into analysis regimen
  useEffect(() => {
    if (selectedPatient) {
      const meds: MedItem[] = (selectedPatient.medications || []).map((m: any, idx: number) => ({
        id: `pm-${idx}-${m.name}`,
        name: m.name,
        dose: m.dosage || m.dose || 'Standard dose',
        route: (m.route && ["Oral", "IV", "Inhalation"].includes(m.route) ? m.route : 'Oral') as "Oral" | "IV" | "Inhalation",
        role: (m.role && ["First line", "Alternative"].includes(m.role) ? m.role : 'First line') as "First line" | "Alternative"
      }));
      setAnalysisRegimen(meds);
      setAnalysesRun(false);

      if (patientDiagnoses.length > 0) {
        setSelectedConditionCode(patientDiagnoses[0].code);
      } else {
        setSelectedConditionCode('');
      }
    }
  }, [selectedPatient, patientDiagnoses]);

  // Write patient list update helper to save changes to all three local storage keys correctly
  const updatePatientAndSave = (updatedPatient: any) => {
    const updatedPatients = patients.map(p => p.id === updatedPatient.id ? updatedPatient : p);
    setPatients(updatedPatients);
    
    // Save to all three local storage keys for maximum stability and fallback compatibility
    localStorage.setItem('hospital_patients', JSON.stringify(updatedPatients));
    localStorage.setItem('patients', JSON.stringify(updatedPatients));
    localStorage.setItem('icdss_patients', JSON.stringify(updatedPatients));

    // Dispatch system events
    window.dispatchEvent(new Event('patients-updated'));
  };

  // Add guideline medication from matching tab to selected patient's actual record
  const handleAddGuidelineMed = (med: any) => {
    if (!selectedPatient) {
      setToast({ message: isRTL ? 'الرجاء اختيار مريض أولاً' : 'Please select a patient first.', type: 'error' });
      return;
    }

    // Validate medication dosage before adding to patient
    const validation = validateMedDosage(med.name, med.dose || med.dosage, isRTL);
    if (!validation.isValid) {
      setToast({ message: validation.error || 'Invalid dosage.', type: 'error' });
      return;
    }

    const calculatedDose = validation.finalDoseWithUnit || med.dose || med.dosage;

    const safety = checkMedicationSafety(med.name);
    if (!safety.isSafe) {
      const gConfirm = window.confirm(
        isRTL 
          ? `تحذير سريري خطير:\n${safety.reason}\n\nهل تعي وتحتمل المسؤولية وتريد المتابعة وإضافة هذا الدواء بالرغم من التعارض السريري؟`
          : `CLINICAL CONTRAINDICATION WARNING:\n${safety.reason}\n\nAre you sure you want to proceed and assign this medication despite the identified risks?`
      );
      if (!gConfirm) return;
    }

    // Check if medication is already in patient's list
    const currentMeds = selectedPatient.medications || [];
    const isAdded = currentMeds.some((m: any) => m.name.toLowerCase().trim() === med.name.toLowerCase().trim());
    
    if (isAdded) {
      setToast({ 
        message: isRTL ? `الدواء "${med.name}" مضاف بالفعل للمريض` : `Medication "${med.name}" is already assigned to this patient.`, 
        type: 'warning' 
      });
      return;
    }

    const newMedObject = {
      name: med.name,
      dosage: calculatedDose,
      frequency: med.role === "First line" ? 'Once daily' : 'Twice daily',
      startDate: new Date().toISOString().split('T')[0],
      route: med.route,
      role: med.role,
      dose: calculatedDose
    };

    const updatedPatient = {
      ...selectedPatient,
      medications: [newMedObject, ...currentMeds]
    };

    updatePatientAndSave(updatedPatient);
    setToast({ 
      message: isRTL ? `تمت إضافة "${med.name}" إلى سجل المريض بنجاح` : `Successfully added "${med.name}" to patient's record!`, 
      type: 'success' 
    });
  };

  // Logic to execute calculation of Drug-Drug Interactions
  const interactionsFound = useMemo(() => {
    if (!analysesRun) return [];
    
    const results: InteractionResult[] = [];
    const names = analysisRegimen.map(m => m.name.toLowerCase());

    for (let i = 0; i < analysisRegimen.length; i++) {
      for (let j = i + 1; j < analysisRegimen.length; j++) {
        const medA = analysisRegimen[i].name.toLowerCase();
        const medB = analysisRegimen[j].name.toLowerCase();

        for (const rule of INTERACTION_RULES) {
          const rA = rule.drugA.toLowerCase();
          const rB = rule.drugB.toLowerCase();

          let matched = false;
          // Direct matching
          if ((medA.includes(rA) && medB.includes(rB)) || (medA.includes(rB) && medB.includes(rA))) {
            matched = true;
          }

          // NSAID dynamic rules mapping
          if (!matched && (rA === 'nsaids' || rB === 'nsaids')) {
            const specificDrug = rA === 'nsaids' ? rB : rA;
            if (
              (medA.includes(specificDrug) && nsaidList.some(n => medB.includes(n))) ||
              (medB.includes(specificDrug) && nsaidList.some(n => medA.includes(n)))
            ) {
              matched = true;
            }
          }

          if (matched) {
            // Avoid duplicates
            const hasDuplicateRegimen = results.some(r => 
              (r.drugA.toLowerCase() === rule.drugA.toLowerCase() && r.drugB.toLowerCase() === rule.drugB.toLowerCase()) ||
              (r.drugA.toLowerCase() === rule.drugB.toLowerCase() && r.drugB.toLowerCase() === rule.drugA.toLowerCase())
            );
            if (!hasDuplicateRegimen) {
              results.push({
                drugA: rule.drugA,
                drugB: rule.drugB,
                severity: rule.severity,
                description: rule.description,
                recommendation: rule.recommendation
              });
            }
          }
        }
      }
    }

    return results;
  }, [analysisRegimen, analysesRun]);

  // Handle addition of custom/candidate drug to the dynamic analysis regimen state
  const handleAddCustomDrug = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDrug.name.trim()) {
      setToast({ message: isRTL ? 'الرجاء إدخال اسم الدواء' : 'Please enter a drug name.', type: 'error' });
      return;
    }

    // Validate dosage
    const validation = validateMedDosage(newDrug.name, newDrug.dose, isRTL);
    if (!validation.isValid) {
      setToast({ message: validation.error || 'Invalid dosage.', type: 'error' });
      return;
    }

    const finalDoseWithUnit = validation.finalDoseWithUnit || newDrug.dose;

    const id = `custom-${Date.now()}`;
    const duplicate = analysisRegimen.some(m => m.name.toLowerCase().trim() === newDrug.name.toLowerCase().trim());
    if (duplicate) {
      setToast({ message: isRTL ? 'هذا الدواء مضاف مسبقاً في القائمة' : 'This medicine is already in the check list.', type: 'warning' });
      return;
    }

    setAnalysisRegimen(prev => [...prev, {
      id,
      name: newDrug.name,
      dose: finalDoseWithUnit,
      route: newDrug.route,
      role: newDrug.role
    }]);

    setNewDrug({
      name: '',
      dose: '',
      route: 'Oral',
      role: 'First line'
    });
    setNewDrugSearch('');
    setIsDropdownOpen(false);
    setAnalysesRun(false); // require re-click of analysis
    setToast({ message: isRTL ? 'تمت إضافة الدواء إلى قائمة التحليل' : 'Drug added to candidate regimen check.', type: 'success' });
  };

  // Remove drug from analysis list
  const handleRemoveDrug = (id: string, name: string) => {
    // Adheres strictly to requirements: include the specified log and confirm deletion
    console.log('TEMP DELETE ACTION TRIGGERED');
    console.log('Medication ID:', id);
    console.log('TEMP REGIMEN DELETE CLICKED', id);
    console.log('DELETE ACTION TRIGGERED');

    if (!id.startsWith('custom-')) {
      console.log('Warning: Original patient medications are protected and cannot be deleted.');
      return;
    }

    const confirmed = window.confirm(`Remove ${name} from current analysis?`);
    if (!confirmed) {
      return;
    }

    setAnalysisRegimen(prev => prev.filter(m => m.id !== id));
    setToast({ message: isRTL ? 'تمت إزالة الدواء بنجاح' : 'Removed medicine from check list.', type: 'error' });
  };

  // Action: Print results
  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (printWindow) {
      printWindow.document.write(`
        <html><head><title>Drug Report - ${patient?.name || 'Patient'}</title>
        <style>
          body { font-family: Arial; padding: 30px; color: #000; }
          h1 { color: #1a6b6b; border-bottom: 2px solid #1a6b6b; }
          table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          th { background: #f1f5f9; padding: 8px; text-align: left; border: 1px solid #ddd; }
          td { padding: 8px; border: 1px solid #ddd; }
          .footer { margin-top: 20px; font-size: 11px; color: #666; text-align: center; }
        </style></head>
        <body>
          <h1>ICDSS — Medication Report</h1>
          <p><strong>Patient:</strong> ${patient?.name || 'N/A'} | <strong>MRN:</strong> ${patient?.mrn || 'N/A'}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          
          <h3>Patient Diagnoses</h3>
          <ul>
            ${(patientDiagnoses || []).map(d => `<li><strong>${d.code}</strong>: ${d.name}</li>`).join('') || '<li>None</li>'}
          </ul>

          <h3>Current Medications</h3>
          <table>
            <thead>
              <tr>
                <th>Medication</th>
                <th>Dosage</th>
                <th>Route</th>
                <th>Start Date</th>
              </tr>
            </thead>
            <tbody>
              ${(patient?.medications || []).map((m: any) => `
                <tr>
                  <td>${m.name}</td>
                  <td>${m.dosage || m.dose || 'N/A'}</td>
                  <td>${m.route || 'Oral'}</td>
                  <td>${m.startDate || 'N/A'}</td>
                </tr>
              `).join('') || '<tr><td colspan="4">No medications registered</td></tr>'}
            </tbody>
          </table>

          <h3>Interaction Results</h3>
          ${analysesRun ? (
            interactionsFound.length > 0 ? `
              <ul>
                ${interactionsFound.map(i => {
                  const details = getDetailedInteractionDetails(i);
                  const activeNote = isRTL ? details.riskIncreaseNoteAr : details.riskIncreaseNoteEn;
                  return `
                    <li>
                      <strong style="color: ${i.severity === 'Severe' ? '#dc2626' : '#d97706'}">[${i.severity}] ${i.drugA} × ${i.drugB}</strong>: ${i.description}
                      ${activeNote ? `<br/><span style="color: #b45309; font-weight: bold;">⚠️ Alert: ${activeNote}</span>` : ''}
                      ${i.recommendation ? `<br/><em>Advice: ${i.recommendation}</em>` : ''}
                    </li>
                  `;
                }).join('')}
              </ul>
            ` : '<p style="color: #16a34a; font-weight: bold;">No significant drug-drug interactions detected.</p>'
          ) : '<p>Interaction analysis not run.</p>'}

          <h3>Safety Recommendations & Guidelines</h3>
          ${selectedConditionCode ? `
            <p><strong>Selected Target Diagnosis:</strong> ${
              patientDiagnoses.find(c => c.code === selectedConditionCode)?.name || 
              ICD10_CONDITIONS.find(c => c.code === selectedConditionCode)?.name || 
              selectedConditionCode
            } (${selectedConditionCode})</p>
            
            ${activeRecommendations.length > 0 ? `
              <p><strong>Protocol Recommendations:</strong></p>
              <ul>
                ${activeRecommendations.map(r => {
                  const detailedRisk = getDetailedClinicalRisk(r.name);
                  return `<li><strong>${r.name}</strong> - ${r.dose} (${r.route}) [${r.role}] — <strong>Suitability: ${detailedRisk.status}</strong> (${detailedRisk.clinicalReasoning})</li>`;
                }).join('')}
              </ul>
            ` : `
              <p><strong>Supportive Options:</strong></p>
              <ul>
                ${fallbackProtocol.suggestions.map(s => {
                  const detailedRisk = getDetailedClinicalRisk(s.name);
                  return `<li><strong>${s.name}</strong> - ${s.dose} [${s.role}] — <strong>Suitability: ${detailedRisk.status}</strong> (${detailedRisk.clinicalReasoning})</li>`;
                }).join('')}
              </ul>
              <p><strong>Monitoring Guidelines:</strong></p>
              <ul>
                ${fallbackProtocol.monitoring.map(m => `<li>${m}</li>`).join('')}
              </ul>
              <p><strong>Clinical Safety Notes:</strong></p>
              <ul>
                ${fallbackProtocol.safetyNotes.map(n => `<li>${n}</li>`).join('')}
              </ul>
            `}
          ` : '<p>No ICD-10 Diagnosis selected.</p>'}

          <div class="footer">Generated by ICDSS — Internal Medicine CDSS</div>
          <script>window.onload = function() { window.print(); }</script>
        </body></html>
      `);
      printWindow.document.close();
    }
  };

  // Action: Save updated analysis list to active patient's medical profiles permanantly
  const handleSaveToPatientRecord = () => {
    if (!selectedPatient) return;
    
    // Validate all dosages in the list
    for (const m of analysisRegimen) {
      const validation = validateMedDosage(m.name, m.dose, isRTL);
      if (!validation.isValid) {
        setToast({ message: validation.error || 'Invalid dosage.', type: 'error' });
        return;
      }
    }
    
    const formattedMeds = analysisRegimen.map(m => {
      const validation = validateMedDosage(m.name, m.dose, isRTL);
      const calculatedDose = (validation.isValid && validation.finalDoseWithUnit) ? validation.finalDoseWithUnit : m.dose;
      return {
        name: m.name,
        dosage: calculatedDose,
        frequency: 'Once daily', // generic defaults
        startDate: new Date().toISOString().split('T')[0],
        route: m.route,
        role: m.role,
        dose: calculatedDose
      };
    });

    const updatedPatient = {
      ...selectedPatient,
      medications: formattedMeds
    };

    updatePatientAndSave(updatedPatient);
    setToast({ 
      message: isRTL ? 'تم حفظ التركيبة الجديدة في السجل الطبي للمريض بنجاح!' : 'Successfully saved active candidates combination to patient record!', 
      type: 'success' 
    });
  };

  // Share assessment with Pharmacy Department
  const handleShareClick = () => {
    if (!selectedPatient) return;

    const activeMedsString = analysisRegimen.map(m => `- ${m.name} (${m.dose}, ${m.route}, ${m.role})`).join('\n');
    let summaryText = `Dear Pharmacy Department,\n\nI am requesting a dynamic pharmaceutical review of patient ${selectedPatient.name} (MRN: ${selectedPatient.mrn}, Age: ${selectedPatient.age}, Gender: ${selectedPatient.gender}).\n\nActive Medication Regimen Checked:\n${activeMedsString}\n\n`;

    if (interactionsFound.length > 0) {
      summaryText += `DRUG-DRUG INTERACTIONS DETECTED (${interactionsFound.length}):\n`;
      interactionsFound.forEach((i, idx) => {
        const details = getDetailedInteractionDetails(i);
        const warningNote = details.riskIncreaseNoteEn;
        summaryText += `${idx+1}. [${i.severity}] ${i.drugA} + ${i.drugB}: ${i.description}\n`;
        if (warningNote) {
          summaryText += `   ⚠️ Patient Condition Risk Alert: ${warningNote}\n`;
        }
        summaryText += `   Recommendation: ${i.recommendation}\n\n`;
      });
    } else {
      summaryText += `No significant interactions detected in the candidate regimen.\n\n`;
    }

    if (selectedConditionCode) {
      const conditionName = patientDiagnoses.find(c => c.code === selectedConditionCode)?.name || 
        ICD10_CONDITIONS.find(c => c.code === selectedConditionCode)?.name || 
        selectedConditionCode;
      summaryText += `Target ICD-10 Diagnosis Guidelines: ${conditionName} (${selectedConditionCode})\n`;
      if (activeRecommendations.length > 0) {
        summaryText += `Protocol Recommendations:\n` + activeRecommendations.map(r => `  - ${r.name} (${r.dose}, ${r.route}) [${r.role}]`).join('\n') + `\n\n`;
      } else {
        summaryText += `Supportive Alternatives:\n` + fallbackProtocol.suggestions.map(s => `  - ${s.name} (${s.dose}) [${s.role}]`).join('\n') + `\n`;
        summaryText += `Monitoring Checkpoints:\n` + fallbackProtocol.monitoring.map(m => `  - ${m}`).join('\n') + `\n`;
        summaryText += `Safety Guidelines:\n` + fallbackProtocol.safetyNotes.map(n => `  - ${n}`).join('\n') + `\n`;
      }
    }

    const messagesLocal = localStorage.getItem('icdss_messages');
    const existingMessages = messagesLocal ? JSON.parse(messagesLocal) : [];

    const newMessage = {
      id: 'msg-' + Date.now(),
      from: 'dr-001',
      fromName: 'Dr. Sarah Ahmed',
      to: 'pharmacy',
      toName: 'Pharmacy Department',
      subject: 'Medication Review: ' + selectedPatient.name,
      body: summaryText,
      type: 'pharmacy_report',
      attachedData: {
        patientId: selectedPatient.id,
        patientName: selectedPatient.name,
        medications: analysisRegimen,
        interactions: interactionsFound
      },
      isRead: false,
      createdAt: new Date().toISOString()
    };

    const updated = [newMessage, ...existingMessages];
    localStorage.setItem('icdss_messages', JSON.stringify(updated));
    localStorage.setItem('messages', JSON.stringify(updated));
    window.dispatchEvent(new Event('messages-updated'));

    setToast({ 
      message: isRTL ? 'تم مشاركة التقرير مع الصيدلية بنجاح!' : 'Successfully shared medication review with Pharmacy!', 
      type: 'success' 
    });
  };

  // Load predefined guideline recommendations with correct dynamic matching
  const activeRecommendations = useMemo(() => {
    if (!selectedConditionCode) return [];
    const codeUpper = selectedConditionCode.trim().toUpperCase();
    
    // Helper to find recommendations by code prefix or match
    const findByCode = (code: string) => {
      const keys = Object.keys(RECOMMENDATIONS_MAP);
      // 1. Exact match
      if (RECOMMENDATIONS_MAP[code]) return RECOMMENDATIONS_MAP[code];
      
      // 2. Starts with match (e.g. E11.9 starts with E11)
      const baseMatch = keys.find(k => code.startsWith(k) || k.startsWith(code));
      if (baseMatch) return RECOMMENDATIONS_MAP[baseMatch];
      
      return null;
    };

    const directMatch = findByCode(codeUpper);
    if (directMatch) return directMatch;

    // Attempt match with standard conditions in selected patient or ICD-10 conditions list
    const condObj = patientDiagnoses.find(d => d.code.toUpperCase() === codeUpper) || 
                    ICD10_CONDITIONS.find(c => c.code.toUpperCase() === codeUpper);
                    
    if (condObj) {
      // Try searching by condObj.code
      const codeMatch = findByCode(condObj.code.toUpperCase());
      if (codeMatch) return codeMatch;

      // Try searching by condObj.name substring/keyword match
      const condName = condObj.name.toLowerCase();
      
      const keywordMappings: { keywords: string[]; targetCode: string }[] = [
        { keywords: ['diabet', 'dm', 'sugar'], targetCode: 'E11' },
        { keywords: ['hypertension', 'htn', 'high blood pressure'], targetCode: 'I10' },
        { keywords: ['asthma', 'reactive airway'], targetCode: 'J45' },
        { keywords: ['kidney', 'renal', 'ckn', 'ckd', 'nephro'], targetCode: 'N18' },
        { keywords: ['thyroid', 'levothyroxine', 'hypothyroid'], targetCode: 'E03' },
        { keywords: ['lipid', 'cholesterol', 'hyperlipidemia'], targetCode: 'E78' },
        { keywords: ['gerd', 'reflux', 'heartburn'], targetCode: 'K21' },
        { keywords: ['copd', 'bronchitis', 'emphysema'], targetCode: 'J44' },
        { keywords: ['ischemic', 'coronary', 'ihd', 'cad', 'heart disease'], targetCode: 'I25' },
        { keywords: ['atrial fibrillation', 'afib', 'flutter'], targetCode: 'I48' },
        { keywords: ['gout', 'uric acid'], targetCode: 'M10' },
        { keywords: ['anemia', 'iron deficiency'], targetCode: 'D50' },
        { keywords: ['heart failure', 'chf'], targetCode: 'I50' },
        { keywords: ['rheumatoid', 'arthritis'], targetCode: 'M06' },
        { keywords: ['hepatitis'], targetCode: 'B18' },
        { keywords: ['cirrhosis', 'liver failure'], targetCode: 'K74' },
        { keywords: ['migraine', 'headache'], targetCode: 'G43' },
        { keywords: ['ibs', 'irritable bowel'], targetCode: 'K58' },
      ];

      for (const mapping of keywordMappings) {
        if (mapping.keywords.some(kw => condName.includes(kw))) {
          if (RECOMMENDATIONS_MAP[mapping.targetCode]) {
            return RECOMMENDATIONS_MAP[mapping.targetCode];
          }
        }
      }
    }
    
    return [];
  }, [selectedConditionCode, patientDiagnoses]);

  // Generates safe medication suggestions, monitoring, and safety notes for unmapped diagnosis
  const fallbackProtocol = useMemo(() => {
    const list: { name: string; dose: string; role: 'First line' | 'Alternative'; route: 'Oral' | 'IV' | 'Inhalation' }[] = [];
    
    const checkIsSafe = (medName: string) => {
      const safety = checkMedicationSafety(medName);
      return safety.isSafe;
    };

    if (checkIsSafe('Acetaminophen')) {
      list.push({ name: 'Acetaminophen', dose: '500mg', role: 'First line', route: 'Oral' });
    }
    if (checkIsSafe('Famotidine')) {
      list.push({ name: 'Famotidine', dose: '20mg', role: 'Alternative', route: 'Oral' });
    }
    if (checkIsSafe('Multivitamins')) {
      list.push({ name: 'Multivitamins', dose: '1 Tab', role: 'Alternative', route: 'Oral' });
    }

    const monitoring = isRTL 
      ? [
          'مراقبة العلامات الحيوية (ضغط الدم، معدل ضربات القلب، ودرجة الحرارة) كل 8-12 ساعة الطبيعية.',
          'تقييم نسبة تصفية الكلى (eGFR) وفحص وظائف الكبد قبل بدء أي علاج جهازي جديد.',
          'تسجيل شدة وتطور الأعراض السريرية للمريض يومياً.'
        ]
      : [
          'Monitor vital signs (Blood Pressure, Heart Rate, and Temp) every 8-12 hours regularly.',
          'Verify renal clearance (eGFR/CrCl) and baseline hepatic profile prior to initiating systemic therapies.',
          'Document symptom progression and severity metrics daily.'
        ];

    const safetyNotes = isRTL
      ? [
          'تجنب وصف الأدوية التي تحتوي على مسببات الحساسية المعروفة لدى المريض.',
          'مراجعة وتدقيق قائمة الأدوية النشطة للمريض لمنع التفاعلات الدوائية المحتملة.',
          'إعادة تقييم الحالة السريرية خلال 48-72 ساعة إذا لم يطرأ أي تحسن واضح.'
        ]
      : [
          'Avoid prescribing agents matching the patient\'s documented allergy profile.',
          'Cross-reference any new drug additions against the active co-medications on record.',
          'Perform clinical re-evaluation within 48-72 hours if no therapeutic response is observed.'
        ];

    return {
      suggestions: list,
      monitoring,
      safetyNotes
    };
  }, [selectedConditionCode, patientDiagnoses, selectedPatient]);

  return (
    <>
      <div className="p-6 max-w-[1366px] mx-auto min-h-[calc(100vh-80px)] print:hidden" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Toast Alert */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border-l-4 flex items-center gap-3 animate-bounce ${
          toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-l-emerald-500' :
          toast.type === 'error' ? 'bg-red-50 text-red-800 border-l-red-500' : 'bg-amber-50 text-amber-800 border-l-amber-500'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="text-emerald-500" size={20} /> : <AlertTriangle className="text-amber-500" size={20} />}
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Header Panel */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 mb-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#1a6b6b]/10 rounded-xl flex items-center justify-center text-[#1a6b6b]">
            <Pill size={26} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              {isRTL ? 'تفاعلات الأدوية ومطابقة العلاج' : 'Drug Interaction & Medication Matching'}
            </h1>
            <p className="text-xs text-slate-500">
              {isRTL ? 'تقييم سلامة وملائمة الأدوية وتوصيات الأخصائيين لمرضى الباطنة' : 'Medication Safety & Recommendations • Hospital DSS Module'}
            </p>
          </div>
        </div>

        {/* Patient Selection Dropdown */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            {isRTL ? 'المريض المستهدف:' : 'Active Patient:'}
          </label>
          <div className="relative">
            <select
              value={selectedPatientId}
              onChange={(e) => {
                setSelectedPatientId(e.target.value);
              }}
              className="appearance-none bg-slate-50 border border-slate-200 rounded-xl py-2 pl-4 pr-10 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1a6b6b] cursor-pointer"
            >
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.mrn})</option>
              ))}
            </select>
            <ChevronDown className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none`} size={16} />
          </div>
        </div>
      </div>

      {/* Selected Patient Demographics Details Card */}
      {selectedPatient && (
        <div className="bg-gradient-to-r from-emerald-500/5 to-teal-500/5 border border-teal-100 rounded-2xl p-4 mb-6 flex flex-wrap gap-y-3 justify-between items-center text-sm">
          <div className="flex items-center gap-2 text-slate-700">
            <User size={16} className="text-[#1a6b6b]" />
            <span className="font-bold text-slate-800">{selectedPatient.name}</span>
            <span className="text-slate-400">|</span>
            <span>MRN: <strong className="font-mono text-slate-800">{selectedPatient.mrn}</strong></span>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600">
            <span className="bg-white/80 border border-slate-200 px-2.5 py-1 rounded-lg">
              {isRTL ? 'العمر' : 'Age'}: <strong className="text-slate-800">{selectedPatient.age}</strong>
            </span>
            <span className="bg-white/80 border border-slate-200 px-2.5 py-1 rounded-lg">
              {isRTL ? 'الجنس' : 'Sex'}: <strong className="text-slate-800">{selectedPatient.gender === 'F' ? (isRTL ? 'أنثى' : 'Female') : (isRTL ? 'ذكر' : 'Male')}</strong>
            </span>
            <span className="bg-white/80 border border-slate-200 px-2.5 py-1 rounded-lg">
              {isRTL ? 'فصيلة الدم' : 'Blood'}: <strong className="text-slate-800">{selectedPatient.bloodType || 'B+'}</strong>
            </span>
            <span className="bg-white/80 border border-slate-200 px-2.5 py-1 rounded-lg">
              {isRTL ? 'الحالة الحالية' : 'Status'}: <strong className="text-amber-700 uppercase font-bold">{selectedPatient.status || 'Active'}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Tabs Switcher and Primary Action Buttons Panel */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 border-b border-slate-200 pb-3">
        <div className="bg-slate-100 p-1.5 rounded-xl flex gap-1.5 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('matching')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 py-2 px-5 text-sm font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'matching' 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Activity size={16} className={activeTab === 'matching' ? 'text-[#1a6b6b]' : 'text-slate-400'} />
            {isRTL ? 'مطابقة ومقترحات الأدوية' : 'Medication Matching'}
          </button>
          
          <button
            onClick={() => setActiveTab('check')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 py-2 px-5 text-sm font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'check' 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Pill size={16} className={activeTab === 'check' ? 'text-red-500' : 'text-slate-400'} />
            {isRTL ? 'فحص تفاعلات الأدوية' : 'Drug Interaction Check'}
          </button>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto self-end">
          <button
            onClick={() => {
              const printWindow = window.open('', '_blank', 'width=900,height=700');
              printWindow.document.write(`
                <html><head><title>Drug Report - ${patient?.name || 'Patient'}</title>
                <style>
                  body { font-family: Arial; padding: 30px; color: #000; }
                  h1 { color: #1a6b6b; border-bottom: 2px solid #1a6b6b; }
                  table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                  th { background: #f1f5f9; padding: 8px; text-align: left; border: 1px solid #ddd; }
                  td { padding: 8px; border: 1px solid #ddd; }
                  .footer { margin-top: 20px; font-size: 11px; color: #666; text-align: center; }
                </style></head>
                <body>
                  <h1>ICDSS — Medication Report</h1>
                  <p><strong>Patient:</strong> ${patient?.name || 'N/A'} | <strong>MRN:</strong> ${patient?.mrn || 'N/A'}</p>
                  <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <div class="footer">Generated by ICDSS — Internal Medicine CDSS</div>
                  <script>window.onload = function() { window.print(); }</script>
                </body></html>
              `);
              printWindow.document.close();
            }}
            className="flex-1 sm:flex-initial py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            title="Print Clinical Summary"
          >
            <Printer size={15} />
            {isRTL ? 'طباعة' : 'Print'}
          </button>
          
          {activeTab === 'check' && (
            <>
              <button
                onClick={handleSaveToPatientRecord}
                className="flex-1 sm:flex-initial py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title="Save Regimen permanently to Patient record"
              >
                <Save size={15} />
                {isRTL ? 'حفظ في السجل' : 'Save Regimen'}
              </button>
              
              <button
                onClick={handleShareClick}
                className="flex-1 sm:flex-initial py-2 px-4 bg-[#1a6b6b] hover:bg-[#155555] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title="Share assessment with Pharmacy Department"
              >
                <Share2 size={15} />
                {isRTL ? 'مشاركة مع الصيدلية' : 'Share with Pharmacy'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tab Sections Containers */}
      <div>
        {activeTab === 'matching' ? (
          /* =========================================================
             TAB 1: MEDICATION MATCHING & ICD-10 SELECTOR
             ========================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* LHS Condition Selector */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                <FileText size={18} className="text-[#1a6b6b]" />
                {isRTL ? 'اختر التشخيص الطبي (ICD-10):' : 'Select ICD-10 Diagnosis'}
              </h2>
              
              <div className="space-y-1.5 overflow-y-auto max-h-[50vh] pr-1">
                {patientDiagnoses.length > 0 ? (
                  patientDiagnoses.map((cond) => {
                    const isSelected = selectedConditionCode === cond.code;
                    return (
                      <button
                        key={cond.code}
                        onClick={() => setSelectedConditionCode(cond.code)}
                        className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                          isSelected 
                            ? 'bg-[#1a6b6b]/10 border-l-4 border-[#1a6b6b] text-teal-900 font-bold' 
                            : 'hover:bg-slate-50 text-slate-600 border-l-4 border-transparent'
                        }`}
                      >
                        <div className="flex flex-col align-left items-start text-left">
                          <span className="text-xs font-bold text-[#1a6b6b]">{cond.code}</span>
                          <span className="text-sm tracking-tight">{cond.name}</span>
                        </div>
                        {isSelected ? <Check size={16} className="text-[#1a6b6b] shrink-0" /> : null}
                      </button>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-slate-400">
                    <Info size={24} className="mx-auto text-slate-300 mb-2 font-light" />
                    <p className="text-xs font-semibold">
                      {isRTL ? 'لم يتم العثور على تشخيصات لهذا المريض.' : 'No diagnoses found for this patient.'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* RHS Recommendations Panel */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-800 mb-0.5">
                    {isRTL ? 'التوصيات الإرشادية المعتمدة لـ' : 'Approved Guideline Recommendations for'}
                  </h2>
                  <p className="text-[#1a6b6b] text-sm font-bold">
                    {selectedConditionCode ? (
                      (patientDiagnoses.find(c => c.code === selectedConditionCode)?.name || 
                       ICD10_CONDITIONS.find(c => c.code === selectedConditionCode)?.name || 
                       selectedConditionCode) + ` (${selectedConditionCode})`
                    ) : (
                      isRTL ? 'لا يوجد تشخيص محدد' : 'No diagnosis selected'
                    )}
                  </p>
                </div>
                <span className="text-xs bg-teal-50 text-[#1a6b6b] font-bold border border-teal-100 p-1 px-2.5 rounded-lg uppercase tracking-wide">
                  {isRTL ? 'البروتوكول السريري' : 'Clinical Protocol'}
                </span>
              </div>

              {activeRecommendations.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeRecommendations.map((med, index) => {
                    const isAlreadyOnPatient = selectedPatient?.medications?.some(
                      (m: any) => m.name.toLowerCase().trim() === med.name.toLowerCase().trim()
                    );
                    const safetyCheck = checkMedicationSafety(med.name);
                    const detailedCheck = getDetailedClinicalRisk(med.name);

                    return (
                      <div 
                        key={`${med.name}-${index}`} 
                        className={`border rounded-2xl p-4 transition-all relative overflow-hidden flex flex-col justify-between ${
                          isAlreadyOnPatient 
                            ? 'bg-slate-50 border-slate-200' 
                            : detailedCheck.status === 'UNSAFE' 
                              ? 'bg-red-50/10 border-red-200 hover:shadow-md' 
                              : detailedCheck.status === 'CAUTION'
                                ? 'bg-amber-50/15 border-amber-200 hover:shadow-md'
                                : 'border-slate-200 hover:shadow-md hover:border-teal-200'
                        }`}
                      >
                        {/* Status Role Ribbon Top Right */}
                        <div className={`absolute top-0 right-0 text-[10px] font-bold tracking-tight px-3 py-1 rounded-bl-xl ${
                          med.role === 'First line' 
                            ? 'bg-emerald-500 text-white' 
                            : 'bg-amber-500 text-white'
                        }`}>
                          {med.role}
                        </div>

                        <div className="mb-4">
                          <span className="text-[10px] uppercase font-black tracking-wider text-slate-400">
                            {isRTL ? 'العلاج الموصى به' : 'RECOMMENDED AGENT'}
                          </span>
                          <h3 className="text-base font-black text-slate-800 mt-1 flex items-center gap-2">
                            <Pill size={16} className="text-[#1a6b6b]" />
                            {med.name}
                          </h3>
                          <div className="flex flex-wrap gap-2 mt-2">
                            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg font-mono">
                              {med.dose}
                            </span>
                            <span className="text-xs bg-[#1a6b6b]/5 text-[#1a6b6b] px-2.5 py-1 rounded-lg font-bold">
                              {med.route}
                            </span>
                          </div>

                          {/* Refined Clinical Risk Assessment Block */}
                          <div className={`mt-3 p-3 rounded-xl text-xs space-y-2 border text-left leading-relaxed ${
                            detailedCheck.status === 'UNSAFE' ? 'bg-red-50/70 border-red-200 text-red-950' :
                            detailedCheck.status === 'CAUTION' ? 'bg-amber-50/70 border-amber-200 text-amber-950' :
                            'bg-emerald-50/40 border-emerald-100 text-emerald-950'
                          }`}>
                            <div className="flex items-center justify-between font-black pb-1 border-b border-black/5 flex-wrap gap-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {detailedCheck.status === 'UNSAFE' ? <AlertTriangle size={13} className="text-red-500 shrink-0" /> :
                                 detailedCheck.status === 'CAUTION' ? <AlertTriangle size={13} className="text-amber-500 shrink-0" /> :
                                 <Check size={13} className="text-emerald-500 shrink-0" />}
                                <span className="uppercase text-[10px] tracking-wider flex items-center gap-1">
                                  {isRTL ? 'مستوى الأمان السريري:' : 'Clinical Safety:'} {detailedCheck.status}
                                </span>
                                <span className={getPercentageBadgeClass(calculateClinicalSafetyScore(med.name).pct, detailedCheck.status)}>
                                  {calculateClinicalSafetyScore(med.name).pct}
                                </span>
                              </div>
                              <span className="text-[10px] bg-white/60 px-2 py-0.5 rounded-md border border-black/5">
                                {detailedCheck.severity}
                              </span>
                            </div>
                            
                            <div className="space-y-1 text-[11px]">
                              <p>
                                <strong>{isRTL ? 'التحليل السريري:' : 'Clinical Reasoning:'}</strong> {detailedCheck.clinicalReasoning}
                              </p>
                              <p>
                                <strong>{isRTL ? 'ارتباط المريض بالتحديد:' : 'Patient-Specific:'}</strong> {detailedCheck.patientSpecificReasoning}
                              </p>
                              {detailedCheck.alternative && (
                                <p className="mt-1 bg-white/50 p-1.5 rounded-lg border border-black/5 font-semibold">
                                  <strong>{isRTL ? 'دواء بديل / استراتيجية مفضلة:' : 'Alternative / Strategy:'}</strong> {detailedCheck.alternative}
                                </p>
                              )}
                              <p className="border-t border-black/5 pt-1 mt-1 text-slate-600 font-medium">
                                <strong>{isRTL ? 'تحليل العوامل والمخاطر:' : 'Score Attribution Directives:'}</strong> {calculateClinicalSafetyScore(med.name).reason}
                              </p>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleAddGuidelineMed(med)}
                          disabled={isAlreadyOnPatient}
                          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                            isAlreadyOnPatient 
                              ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                              : !safetyCheck.isSafe
                                ? 'bg-red-600 hover:bg-red-700 text-white hover:shadow-md'
                                : 'bg-[#1a6b6b] hover:bg-[#155555] text-white hover:shadow-md'
                          }`}
                        >
                          {isAlreadyOnPatient ? (
                            <>
                              <Check size={14} />
                              {isRTL ? 'مضاف مسبقاً للمريض' : 'Already in Patient Profile'}
                            </>
                          ) : (
                            <>
                              <Plus size={14} />
                              {isRTL ? 'إضافة إلى ملف المريض' : 'Assign to Patient'}
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-6">

                  {/* General Safe Medication Suggestions if available */}
                  {fallbackProtocol.suggestions.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-black tracking-wider uppercase text-slate-400 flex items-center gap-1.5">
                        <Pill size={14} className="text-teal-600" />
                        {isRTL ? 'مقترحات أدوية عامة آمنة (متوافقة سريرياً)' : 'General Safe Medication Suggestions (Contraindication Verified)'}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {fallbackProtocol.suggestions.map((med, index) => {
                          const isAlreadyOnPatient = selectedPatient?.medications?.some(
                            (m: any) => m.name.toLowerCase().trim() === med.name.toLowerCase().trim()
                          );
                          const safetyCheck = checkMedicationSafety(med.name);
                          const detailedCheck = getDetailedClinicalRisk(med.name);

                          return (
                            <div 
                              key={`${med.name}-fb-${index}`} 
                              className={`border rounded-2xl p-4 transition-all relative overflow-hidden flex flex-col justify-between ${
                                isAlreadyOnPatient 
                                  ? 'bg-slate-50 border-slate-200' 
                                  : detailedCheck.status === 'UNSAFE' 
                                    ? 'bg-red-50/10 border-red-200 hover:shadow-md' 
                                    : detailedCheck.status === 'CAUTION'
                                      ? 'bg-amber-50/15 border-amber-200 hover:shadow-md'
                                      : 'border-slate-200 hover:shadow-md hover:border-teal-200'
                              }`}
                            >
                              <div className={`absolute top-0 right-0 text-[10px] font-bold tracking-tight px-3 py-1 rounded-bl-xl ${
                                med.role === 'First line' 
                                  ? 'bg-emerald-500 text-white' 
                                  : 'bg-slate-500 text-white'
                              }`}>
                                {med.role}
                              </div>

                              <div className="mb-4">
                                <span className="text-[10px] uppercase font-black tracking-wider text-slate-400">
                                  {isRTL ? 'إجراء داعم مقترح' : 'SUPPORTIVE OPTION'}
                                </span>
                                <h3 className="text-base font-black text-slate-800 mt-1 flex items-center gap-2">
                                  <Pill size={16} className="text-teal-500" />
                                  {med.name}
                                </h3>
                                <div className="flex flex-wrap gap-2 mt-2">
                                  <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg font-mono">
                                    {med.dose}
                                  </span>
                                  <span className="text-xs bg-teal-50/50 text-[#1a6b6b] px-2.5 py-1 rounded-lg font-bold">
                                    {med.route}
                                  </span>
                                </div>

                                {/* Refined Clinical Risk Assessment Block for Alternative Suggestions */}
                                <div className={`mt-3 p-3 rounded-xl text-xs space-y-2 border text-left leading-relaxed ${
                                  detailedCheck.status === 'UNSAFE' ? 'bg-red-50/70 border-red-200 text-red-950' :
                                  detailedCheck.status === 'CAUTION' ? 'bg-amber-50/70 border-amber-200 text-amber-950' :
                                  'bg-emerald-50/40 border-emerald-100 text-emerald-950'
                                }`}>
                                  <div className="flex items-center justify-between font-black pb-1 border-b border-black/5 flex-wrap gap-1">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      {detailedCheck.status === 'UNSAFE' ? <AlertTriangle size={13} className="text-red-500 shrink-0" /> :
                                       detailedCheck.status === 'CAUTION' ? <AlertTriangle size={13} className="text-amber-500 shrink-0" /> :
                                       <Check size={13} className="text-emerald-500 shrink-0" />}
                                      <span className="uppercase text-[10px] tracking-wider flex items-center gap-1">
                                        {isRTL ? 'مستوى الأمان السريري:' : 'Clinical Safety:'} {detailedCheck.status}
                                      </span>
                                      <span className={getPercentageBadgeClass(calculateClinicalSafetyScore(med.name).pct, detailedCheck.status)}>
                                        {calculateClinicalSafetyScore(med.name).pct}
                                      </span>
                                    </div>
                                    <span className="text-[10px] bg-white/60 px-2 py-0.5 rounded-md border border-black/5">
                                      {detailedCheck.severity}
                                    </span>
                                  </div>
                                  
                                  <div className="space-y-1 text-[11px]">
                                    <p>
                                      <strong>{isRTL ? 'التحليل السريري:' : 'Clinical Reasoning:'}</strong> {detailedCheck.clinicalReasoning}
                                    </p>
                                    <p>
                                      <strong>{isRTL ? 'ارتباط المريض بالتحديد:' : 'Patient-Specific:'}</strong> {detailedCheck.patientSpecificReasoning}
                                    </p>
                                    {detailedCheck.alternative && (
                                      <p className="mt-1 bg-white/50 p-1.5 rounded-lg border border-black/5 font-semibold">
                                        <strong>{isRTL ? 'دواء بديل / استراتيجية مفضلة:' : 'Alternative / Strategy:'}</strong> {detailedCheck.alternative}
                                      </p>
                                    )}
                                    <p className="border-t border-black/5 pt-1 mt-1 text-slate-600 font-medium">
                                      <strong>{isRTL ? 'تحليل العوامل والمخاطر:' : 'Score Attribution Directives:'}</strong> {calculateClinicalSafetyScore(med.name).reason}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <button
                                onClick={() => handleAddGuidelineMed(med)}
                                disabled={isAlreadyOnPatient}
                                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                  isAlreadyOnPatient 
                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                                    : 'bg-[#1a6b6b] hover:bg-[#155555] text-white hover:shadow-md'
                                }`}
                              >
                                {isAlreadyOnPatient ? (
                                  <>
                                    <Check size={14} />
                                    {isRTL ? 'مضاف مسبقاً للمريض' : 'Already in Patient Profile'}
                                  </>
                                ) : (
                                  <>
                                    <Plus size={14} />
                                    {isRTL ? 'إضافة إلى ملف المريض' : 'Assign to Patient'}
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Recommendations and Safety notes Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Monitoring recommendations */}
                    <div className="border border-slate-100 bg-slate-50/30 rounded-2xl p-4">
                      <h4 className="text-xs font-black tracking-wider uppercase text-slate-500 flex items-center gap-1.5 mb-3">
                        <Activity size={15} className="text-teal-600" />
                        {isRTL ? 'توصيات المراقبة والمتابعة' : 'Monitoring Recommendations'}
                      </h4>
                      <ul className="space-y-2 text-left">
                        {fallbackProtocol.monitoring.map((item, idx) => (
                          <li key={idx} className="text-xs text-slate-600 flex gap-2 items-start leading-relaxed">
                            <span className="text-[#1a6b6b] mt-1 shrink-0 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Safety notes */}
                    <div className="border border-slate-100 bg-slate-50/30 rounded-2xl p-4">
                      <h4 className="text-xs font-black tracking-wider uppercase text-slate-500 flex items-center gap-1.5 mb-3">
                        <ClipboardList size={15} className="text-red-500" />
                        {isRTL ? 'ملاحظات السلامة والتحذيرات السريرية' : 'Safety & Contraindication Notes'}
                      </h4>
                      <ul className="space-y-2 text-left">
                        {fallbackProtocol.safetyNotes.map((item, idx) => (
                          <li key={idx} className="text-xs text-slate-600 flex gap-2 items-start leading-relaxed">
                            <span className="text-red-500 mt-1 shrink-0 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* =========================================================
             TAB 2: DRUG INTERACTION CO-REGIMEN ANALYSIS CHECKER
             ========================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Drug Regimen Input (Left Column) */}
            <div className="space-y-6">
              {/* Predefined Add Candidate Form */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                <h2 className="text-base font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <Plus size={18} className="text-[#1a6b6b]" />
                  {isRTL ? 'إضافة دواء جديد للاختبار' : 'Add Drug to Regimen Analysis'}
                </h2>
                
                <form onSubmit={handleAddCustomDrug} className="space-y-4">
                  {/* Predefined Drug Selection dropdown with search style input fallback */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      {isRTL ? 'اسم المادة الفعالة / الدواء:' : 'Drug Name (Active Agent)'}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder={isRTL ? 'ابحث أو اكتب اسماً علمياً للدواء...' : 'Search or type drug name...'}
                        value={newDrugSearch}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewDrugSearch(val);
                          setNewDrug(prev => ({ ...prev, name: val }));
                          setIsDropdownOpen(true);
                        }}
                        onFocus={() => setIsDropdownOpen(true)}
                        onBlur={() => setTimeout(() => setIsDropdownOpen(false), 250)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a6b6b] pr-10"
                      />
                      <ChevronDown 
                        className={`absolute ${isRTL ? 'left-3.5' : 'right-3.5'} top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer`} 
                        size={16}
                        onClick={() => setIsDropdownOpen(prev => !prev)}
                      />

                      {isDropdownOpen && (
                        <div className="absolute z-50 left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg divide-y divide-slate-100">
                          {(() => {
                            const query = newDrugSearch.trim().toLowerCase();
                            const matchingDrugs = PREDEFINED_DRUGS.filter(d => 
                              d.toLowerCase().includes(query)
                            ).sort();

                            const exactMatch = PREDEFINED_DRUGS.some(d => d.toLowerCase() === query);

                            return (
                              <>
                                {matchingDrugs.length > 0 ? (
                                  matchingDrugs.map((drugName) => (
                                    <button
                                      key={drugName}
                                      type="button"
                                      onMouseDown={(e) => {
                                        // prevent blur before click
                                        e.preventDefault();
                                      }}
                                      onClick={() => {
                                        setNewDrugSearch(drugName);
                                        setNewDrug(prev => ({ ...prev, name: drugName }));
                                        setIsDropdownOpen(false);
                                      }}
                                      className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#1a6b6b] transition-colors flex items-center justify-between"
                                    >
                                      <span>{drugName}</span>
                                      <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded-full uppercase">
                                        {isRTL ? 'معرف' : 'Predefined'}
                                      </span>
                                    </button>
                                  ))
                                ) : (
                                  <div className="px-4 py-2 text-xs text-slate-400 italic">
                                    {isRTL ? 'لا يوجد تطابق مباشر' : 'No exact predefined match.'}
                                  </div>
                                )}

                                {query && !exactMatch && (
                                  <button
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                      setNewDrugSearch(newDrugSearch.trim());
                                      setNewDrug(prev => ({ ...prev, name: newDrugSearch.trim() }));
                                      setIsDropdownOpen(false);
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm font-bold text-teal-850 bg-teal-50 hover:bg-teal-100 transition-colors flex flex-col gap-0.5"
                                  >
                                    <span className="text-xs text-teal-600 font-extrabold uppercase tracking-wide">
                                      {isRTL ? 'إدخال دواء مخصص:' : 'Custom medication directive:'}
                                    </span>
                                    <span>
                                      {isRTL ? `إضافة "${newDrugSearch}" كدواء مخصص` : `Add "${newDrugSearch}" as custom medication`}
                                    </span>
                                  </button>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Dosage Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      {isRTL ? 'الجرعة:' : 'Dosage (e.g., 500, 10)'}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      placeholder="e.g., 10, 500"
                      value={newDrug.dose}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^\d.]/g, '');
                        setNewDrug({ ...newDrug, dose: val });
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1a6b6b]"
                    />
                  </div>

                  {/* Route and Role Row Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                        {isRTL ? 'طريقة الإعطاء:' : 'Route'}
                      </label>
                      <select
                        value={newDrug.route}
                        onChange={(e) => setNewDrug({ ...newDrug, route: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1a6b6b]"
                      >
                        <option value="Oral">Oral</option>
                        <option value="IV">IV</option>
                        <option value="Inhalation">Inhalation</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                        {isRTL ? 'دور العلاج:' : 'Role'}
                      </label>
                      <select
                        value={newDrug.role}
                        onChange={(e) => setNewDrug({ ...newDrug, role: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1a6b6b]"
                      >
                        <option value="First line">First line</option>
                        <option value="Alternative">Alternative</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-[#1a6b6b] hover:bg-[#155555] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer mt-2"
                  >
                    <Plus size={14} />
                    {isRTL ? 'إضافة إلى تركيبة التحليل' : 'Add To Analysis Regimen'}
                  </button>
                </form>
              </div>
            </div>

            {/* Middle Column: Current Regimen Queue */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-4">
                  <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <ClipboardList size={18} className="text-slate-600" />
                    {isRTL ? 'التركيبة الخاضعة للاختبار' : 'Current Regimen Candidates'}
                  </h2>
                  <span className="text-xs bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-lg">
                    {analysisRegimen.length} {isRTL ? 'مادة' : 'drugs'}
                  </span>
                </div>

                <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                  {analysisRegimen.length > 0 ? (
                    analysisRegimen.map((med) => {
                      return (
                        <div 
                          key={med.id} 
                          className="group border border-slate-200 rounded-xl p-3 hover:border-teal-200 hover:shadow-sm transition-all flex items-center justify-between"
                        >
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-black text-slate-800 truncate flex items-center gap-2">
                              <span className="w-2.5 h-2.5 bg-teal-500 rounded-full shrink-0" />
                              {med.name}
                            </h4>
                            <div className="flex flex-wrap gap-1.5 mt-1.5 text-[10px] font-semibold text-slate-500">
                              <span className="bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">
                                {med.dose}
                              </span>
                              <span className="bg-teal-50/50 text-[#1a6b6b] px-2 py-0.5 rounded">
                                {med.route}
                              </span>
                              <span className={`px-2 py-0.5 rounded ${med.role === 'First line' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                {med.role}
                              </span>
                            </div>
                          </div>

                          {/* Ensure click event is properly bound, utilizes correct handlers, and logs DELETE ACTION TRIGGERED! */}
                          {(med.id.startsWith('custom-') || !med.id.startsWith('pm-')) ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const medicationId = med.id;
                                console.log('TEMP DELETE ACTION TRIGGERED');
                                console.log('Medication ID:', medicationId);

                                // Step 1: Delete immediately
                                setTempMeds(prev => {
                                  const filtered = prev.filter(m => m.id !== medicationId);
                                  console.log('Regimen state updated. Remained count:', filtered.length);
                                  return filtered;
                                });

                                // Step 2: Show non-blocking success toast
                                setToast({
                                  message: isRTL ? 'تمت إزالة الدواء بنجاح.' : 'Medication removed successfully.',
                                  type: 'success'
                                });
                              }}
                              className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer group animate-fade-in z-30 relative block"
                              title="Remove Drug"
                              style={{ pointerEvents: 'auto' }}
                            >
                              <Trash2 
                                size={14} 
                                className="pointer-events-none"
                              />
                            </button>
                          ) : (
                            <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2.5 py-1 rounded-lg border border-slate-200">
                              {isRTL ? 'الحالي' : 'Current'}
                            </span>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12 text-slate-400">
                      <InboxPlaceholder size={32} />
                      <p className="text-xs font-semibold mt-2">{isRTL ? 'لم يتم العثور على أدوية للتحليل مضافة بعد' : 'Selected patient contains no drug profiles.'}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{isRTL ? 'الرجاء اختيار مريض أو إضافة أدوية مخصصة' : 'Assign agents above to generate assessments.'}</p>
                    </div>
                  )}
                </div>
              </div>

              {analysisRegimen.length > 0 && (
                <div className="pt-4 border-t border-slate-100 mt-4">
                  <button
                    onClick={() => setAnalysesRun(true)}
                    className="w-full py-3 px-4 bg-[#1a6b6b] hover:bg-[#155555] text-white text-sm font-bold rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-2"
                  >
                    <Activity size={16} />
                    {isRTL ? 'تشغيل فحص التفاعلات الدوائية' : 'Run Drug Interaction Check'}
                  </button>
                </div>
              )}
            </div>

            {/* RHS Column: Interaction Verification Outputs */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2.5 mb-4 flex items-center gap-2">
                <AlertTriangle size={18} className="text-red-500" />
                {isRTL ? 'النتائج والمخاطر السريرية المكتشفة' : 'Co-Regimen Interaction Severity'}
              </h2>

              {!analysesRun ? (
                <div className="text-center py-16 text-slate-400">
                  <Activity size={44} className="mx-auto text-slate-300 animate-pulse mb-3" />
                  <p className="text-xs font-bold text-slate-500">
                    {isRTL ? 'لم يتم تشغيل فحص التفاعلات بعد' : 'Awaiting clinical assessment trigger.'}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {isRTL ? 'انقر على "تشغيل فحص التفاعلات الدوائية" لبدء التحليل الرقمي المستقل' : 'Regimen must contain at least 2 active clinical agents.'}
                  </p>
                </div>
              ) : interactionsFound.length > 0 ? (
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                  {interactionsFound.map((item, idx) => {
                    return (
                      <div 
                        key={idx} 
                        className={`border rounded-xl p-4 border-l-4 transition-all ${
                          item.severity === 'SEVERE' ? 'bg-red-50/50 border-red-200 border-l-red-500 text-red-900' :
                          item.severity === 'MODERATE' ? 'bg-amber-50/40 border-amber-200 border-l-amber-500 text-amber-900' :
                          'bg-sky-50/30 border-slate-200 border-l-sky-500 text-sky-900'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full ${
                              item.severity === 'SEVERE' ? 'bg-red-100 text-red-700 border border-red-200' :
                              item.severity === 'MODERATE' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                              'bg-blue-100 text-blue-700 border border-blue-200'
                            }`}>
                              {item.severity}
                            </span>
                            <span className={getPercentageBadgeClass(getInteractionPercentageAndReason(item).pct, item.severity)}>
                              {getInteractionPercentageAndReason(item).pct}
                            </span>
                          </div>
                          <span className="text-xs font-bold opacity-70">
                            {item.drugA} + {item.drugB}
                          </span>
                        </div>

                        {(() => {
                          const detailExpanded = getDetailedInteractionDetails(item);
                          const activeNote = isRTL ? detailExpanded.riskIncreaseNoteAr : detailExpanded.riskIncreaseNoteEn;
                          return (
                            <div className="mt-2.5 space-y-2 text-left text-xs text-slate-900">
                              <p className="leading-relaxed">
                                <strong>{isRTL ? 'الوصف السريري:' : 'Clinical Description:'}</strong> <span className="text-slate-700">{item.description}</span>
                              </p>
                              {activeNote && (
                                <div className="p-2.5 bg-amber-50 border border-amber-200/80 rounded-xl text-amber-900 font-extrabold flex items-start gap-1.5 leading-relaxed my-2">
                                  <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                                  <span>{activeNote}</span>
                                </div>
                              )}
                              <p className="leading-relaxed">
                                <strong>{isRTL ? 'التحليل السريري:' : 'Clinical Reasoning:'}</strong> <span className="text-slate-700">{detailExpanded.clinicalReasoning}</span>
                              </p>
                              <p className="leading-relaxed">
                                <strong>{isRTL ? 'تفسير درجة الخطورة:' : 'Severity Context:'}</strong> <span className="text-slate-700">{detailExpanded.severityContext}</span>
                              </p>
                              <p className="leading-relaxed">
                                <strong>{isRTL ? 'تحليل حالة المريض:' : 'Patient-Specific:'}</strong> <span className="text-slate-700">{detailExpanded.patientStr}</span>
                              </p>
                              
                              <div className="mt-2 bg-white/80 rounded-lg p-2.5 border border-slate-200 flex items-start gap-2">
                                <Info size={13} className="text-[#1a6b6b] shrink-0 mt-0.5" />
                                <p className="text-[11px] font-bold text-slate-800 leading-normal">
                                  {isRTL ? 'الإجراء المقترح (البدائل / المراقبة):' : 'Suggested Action (Alternative/Monitoring):'} <span className="font-medium text-slate-600 font-sans">{detailExpanded.alternative}</span>
                                </p>
                              </div>
                              <p className="text-[11px] font-medium text-slate-600 border-t border-black/5 pt-1.5 mt-1.5">
                                <strong>{isRTL ? 'عوامل تحليل المخاطر الكلية:' : 'Clinical Risk Drivers Explanation:'}</strong> {getInteractionPercentageAndReason(item).reason}
                              </p>
                            </div>
                          );
                        })()}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-16 bg-emerald-50/40 border border-dashed border-emerald-200 rounded-2xl">
                  <CheckCircle2 size={44} className="mx-auto text-emerald-500 mb-3" />
                  <p className="text-sm font-black text-emerald-800">
                    {isRTL ? 'لا توجد تفاعلات متبادلة خطيرة مكتشفة!' : 'Regimen Regarded Safely'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-[80%] mx-auto font-medium">
                    {isRTL ? 'جميع الأدوية المدرجة للتحليل في السجل آمنة للاستخدام المتبادل ولا تشكل أية مخاطر.' : 'Regimen contains no flagged contraindications.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      </div>

      {/* CLINICALLY STRUCTURED PRINT-ONLY REPORT */}
      <div className="hidden print:block bg-white text-slate-900 p-10 font-sans max-w-4xl mx-auto" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Hospital Header */}
        <div className="border-b-4 border-[#1a6b6b] pb-6 mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {isRTL ? 'تقرير تقييم ملائمة وسلامة الأدوية' : 'Medication Appropriateness & Safety Assessment Report'}
            </h1>
            <p className="text-sm font-bold text-[#1a6b6b] mt-1">
              {isRTL ? 'وحدة دعم القرار السريري - مستشفى الباطنة التخصصي' : 'Clinical Decision Support Unit • Internal Medicine Department'}
            </p>
          </div>
          <div className="text-right text-xs font-mono text-slate-500">
            <div><strong>{isRTL ? 'التاريخ/الوقت:' : 'Date/Time:'}</strong> {new Date().toLocaleString()}</div>
            <div><strong>{isRTL ? 'رقم التقرير:' : 'Report ID:'}</strong> MAS-{Math.floor(100000 + Math.random() * 900000)}</div>
          </div>
        </div>

        {/* Patient Demographics */}
        <div className="bg-slate-50 rounded-xl p-5 mb-6 border border-slate-200 grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-slate-500 uppercase font-black">{isRTL ? 'اسم المريض' : 'Patient Name'}</div>
            <div className="text-base font-bold text-slate-950 mt-1">{selectedPatient?.name || '---'}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 uppercase font-black">{isRTL ? 'الرقم الطبي (MRN)' : 'Medical Record Number (MRN)'}</div>
            <div className="text-base font-mono font-bold text-slate-950 mt-1">{selectedPatient?.mrn || selectedPatient?.id || '---'}</div>
          </div>
          {selectedPatient?.age && (
            <div>
              <div className="text-xs text-slate-500 uppercase font-black">{isRTL ? 'العمر' : 'Age'}</div>
              <div className="text-sm font-bold mt-1 text-slate-950">{selectedPatient.age}</div>
            </div>
          )}
          {selectedPatient?.gender && (
            <div>
              <div className="text-xs text-slate-500 uppercase font-black">{isRTL ? 'الجنس' : 'Gender'}</div>
              <div className="text-sm font-bold mt-1 text-slate-950">
                {isRTL 
                  ? (selectedPatient.gender === 'Female' ? 'أنثى' : 'ذكر')
                  : selectedPatient.gender}
              </div>
            </div>
          )}
        </div>

        {/* Diagnoses Section */}
        <div className="mb-6">
          <h2 className="text-sm font-black tracking-wider uppercase text-slate-500 border-b border-slate-200 pb-1.5 mb-2.5">
            {isRTL ? 'التشخيصات الطبية للمريض (ICD-10)' : 'Current Patient Diagnoses (ICD-10)'}
          </h2>
          {patientDiagnoses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm leading-relaxed">
              {patientDiagnoses.map((diag, idx) => (
                <div key={idx} className="flex gap-2 items-start py-1 px-2.5 bg-slate-100/50 rounded-lg">
                  <span className="font-mono font-bold bg-[#1a6b6b]/10 text-[#1a6b6b] px-2 py-0.5 rounded text-xs select-none">
                    {diag.code}
                  </span>
                  <span className="font-medium text-slate-800">{diag.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm italic text-slate-500">
              {isRTL ? 'لم يتم العثور على تشخيصات مسجلة لهذا المريض.' : 'No diagnoses found for this patient.'}
            </p>
          )}
        </div>

        {/* Active Medications */}
        <div className="mb-6">
          <h2 className="text-sm font-black tracking-wider uppercase text-slate-500 border-b border-slate-200 pb-1.5 mb-3">
            {isRTL ? 'الملف الدوائي الحالي المعتمد للمريض' : 'Approved Patient Current Medications'}
          </h2>
          {selectedPatient?.medications && selectedPatient.medications.length > 0 ? (
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-xs">
                  <th className="p-2.5 text-left">{isRTL ? 'اسم الدواء' : 'Medication'}</th>
                  <th className="p-2.5 text-left">{isRTL ? 'الجرعة والعدد' : 'Dosage'}</th>
                  <th className="p-2.5 text-left">{isRTL ? 'طريقة الاستعمال' : 'Route'}</th>
                  <th className="p-2.5 text-left">{isRTL ? 'تاريخ البدء' : 'Start Date'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedPatient.medications.map((med: any, idx: number) => (
                  <tr key={idx} className="text-slate-800 hover:bg-slate-50/50">
                    <td className="p-2.5 font-bold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-[#1a6b6b] rounded-full"></span>
                      {med.name}
                    </td>
                    <td className="p-2.5 font-mono text-xs">{med.dosage || med.dose || '---'}</td>
                    <td className="p-2.5">{med.route || 'Oral'}</td>
                    <td className="p-2.5 font-mono text-xs">{med.startDate || '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm italic text-slate-500">
              {isRTL ? 'لا توجد أدوية مسجلة في الملف الطبي للمريض.' : 'No medications recorded in patient profile.'}
            </p>
          )}
        </div>

        {/* Drug Analysis Candidate Regimen */}
        <div className="mb-6">
          <h2 className="text-sm font-black tracking-wider uppercase text-slate-500 border-b border-slate-200 pb-1.5 mb-2.5">
            {isRTL ? 'الأدوية المقترحة أو المضافة للتحليل' : 'Analyzed Candidate Medication Regimen'}
          </h2>
          {analysisRegimen.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {analysisRegimen.map((med, idx) => (
                <div key={idx} className="bg-teal-50 border border-teal-200 text-teal-900 rounded-xl px-3 py-1.5 text-xs font-bold font-mono">
                  {med.name} - {med.dose} [{med.route}]
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm italic text-slate-500">
              {isRTL ? 'لا توجد أدوية مضافة لقائمة التحليل حالياً.' : 'No candidate medications added to analysis list.'}
            </p>
          )}
        </div>

        {/* Drug-Drug Interaction Check Result */}
        <div className="mb-6">
          <h2 className="text-sm font-black tracking-wider uppercase text-slate-500 border-b border-slate-200 pb-1.5 mb-3">
            {isRTL ? 'نتائج فحص التعارضات الدوائية للكانديديتس' : 'Candidate Regimen Drug-Drug Interaction Results'}
          </h2>
          {analysesRun ? (
            interactionsFound.length > 0 ? (
              <div className="space-y-3">
                {interactionsFound.map((interaction, idx) => {
                  const details = getDetailedInteractionDetails(interaction);
                  const activeNote = isRTL ? details.riskIncreaseNoteAr : details.riskIncreaseNoteEn;
                  return (
                    <div key={idx} className={`border p-4 rounded-xl text-sm ${
                      interaction.severity.toUpperCase() === 'SEVERE' 
                        ? 'bg-red-50 border-red-200 text-red-900' 
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}>
                      <div className="font-bold flex items-center justify-between gap-2 flex-wrap mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-xs uppercase font-black rounded ${
                            interaction.severity.toUpperCase() === 'SEVERE' ? 'bg-red-600 text-white' : 'bg-amber-500 text-slate-950'
                          }`}>
                            {interaction.severity}
                          </span>
                          <span className={getPercentageBadgeClass(getInteractionPercentageAndReason(interaction).pct, interaction.severity)}>
                            {getInteractionPercentageAndReason(interaction).pct}
                          </span>
                          <span>{interaction.drugA} × {interaction.drugB}</span>
                        </div>
                      </div>
                      <p className="text-xs mt-1.5 leading-relaxed">{interaction.description}</p>
                      <p className="text-[11px] mt-2 text-slate-600 font-medium italic border-t border-black/5 pt-1">
                        <strong>{isRTL ? 'عوامل تحليل المخاطر الكلية:' : 'Clinical Risk Drivers Explanation:'}</strong> {getInteractionPercentageAndReason(interaction).reason}
                      </p>
                      
                      {activeNote && (
                        <div className="p-2.5 bg-amber-50 border border-amber-200/80 rounded-xl text-amber-900 font-extrabold flex items-start gap-1.5 leading-relaxed my-2">
                          <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                          <span>{activeNote}</span>
                        </div>
                      )}

                      {interaction.recommendation && (
                        <p className="text-xs mt-1.5 font-bold italic">
                          <strong>{isRTL ? 'التوصية السريرية:' : 'Clinical Advice:'}</strong> {interaction.recommendation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-xl text-sm font-bold flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                {isRTL 
                  ? 'لم يتم الكشف عن أي تعارضات دوائية خطيرة في التركيبة المحددة حالياً.' 
                  : 'No significant drug-drug interactions detected in the current regimen.'}
              </div>
            )
          ) : (
            <p className="text-sm italic text-slate-500">
              {isRTL ? 'يرجى تشغيل الفحص أولاً للحصول على نتائج دقيقة.' : 'Run the interaction analysis in the interactive interface to view assessment.'}
            </p>
          )}
        </div>

        {/* Clinical Guidelines / Safety Recommendations */}
        <div className="mb-6">
          <h2 className="text-sm font-black tracking-wider uppercase text-slate-500 border-b border-slate-200 pb-1.5 mb-3">
            {isRTL ? 'إرشادات السلامة والتوجيهات السريرية' : 'Clinical Guidelines & Safety Recommendations'}
          </h2>
          {selectedConditionCode ? (
            <div className="space-y-4">
              <div className="font-bold text-sm text-slate-800">
                {isRTL ? 'التشخيص المحدد الموجه:' : 'Target Diagnosis Guideline:'}{' '}
                <span className="text-[#1a6b6b]">
                  {patientDiagnoses.find(c => c.code === selectedConditionCode)?.name || 
                   ICD10_CONDITIONS.find(c => c.code === selectedConditionCode)?.name || 
                   selectedConditionCode} ({selectedConditionCode})
                </span>
              </div>

              {activeRecommendations.length > 0 ? (
                <div>
                  <div className="text-xs font-black uppercase text-slate-400 mb-2">{isRTL ? 'الأدوية الموصى بها بالبروتوكول:' : 'Protocol Recommended Medications:'}</div>
                  <div className="grid grid-cols-2 gap-35">
                    {activeRecommendations.map((rec, idx) => {
                      const detailedRisk = getDetailedClinicalRisk(rec.name);
                      const isUnsafe = detailedRisk.status === 'UNSAFE';
                      const isCaution = detailedRisk.status === 'CAUTION';
                      const riskColor = isUnsafe 
                        ? 'text-red-700 bg-red-50 border-red-200/60 font-black' 
                        : isCaution 
                          ? 'text-amber-700 bg-amber-50 border-amber-200/60 font-black' 
                          : 'text-emerald-700 bg-emerald-50 border-emerald-100/60 font-black';
                      return (
                        <div key={idx} className="border border-slate-200 bg-slate-50 rounded-lg p-2.5 text-xs">
                          <div className="font-bold text-[#1a6b6b] flex items-center justify-between gap-2.5">
                            <span>{rec.name}</span>
                            <span className={`text-[9px] uppercase font-black px-1.5 py-0.5 rounded border leading-none ${riskColor}`}>
                              {detailedRisk.status}
                            </span>
                          </div>
                          <div className="text-slate-500 mt-0.5">{rec.dose} • {rec.route} ({rec.role})</div>
                          <div className="text-[10.5px] mt-1.5 pt-1.5 border-t border-slate-200 text-slate-700 leading-relaxed">
                            <strong>{isRTL ? 'تحليل السلامة:' : 'Clinical Safety Reason:'}</strong> {isRTL ? detailedRisk.clinicalReasoning : detailedRisk.clinicalReasoning}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  
                  
                  {fallbackProtocol.suggestions.length > 0 && (
                    <div>
                      <div className="text-xs font-black uppercase text-slate-400 mb-2">{isRTL ? 'الخيارات الداعمة الآمنة:' : 'Supportive Safe Alternatives:'}</div>
                      <div className="grid grid-cols-3 gap-2">
                        {fallbackProtocol.suggestions.map((med, idx) => {
                          const detailedRisk = getDetailedClinicalRisk(med.name);
                          const isUnsafe = detailedRisk.status === 'UNSAFE';
                          const isCaution = detailedRisk.status === 'CAUTION';
                          const riskColor = isUnsafe 
                            ? 'text-red-700 bg-red-50 border-red-200/60 font-black' 
                            : isCaution 
                              ? 'text-amber-700 bg-amber-50 border-amber-200/60 font-black' 
                              : 'text-emerald-700 bg-emerald-50 border-emerald-100/60 font-black';
                          return (
                            <div key={idx} className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-xs flex flex-col justify-between">
                              <div>
                                <div className="font-bold text-slate-700 flex items-center justify-between gap-1.5">
                                  <span className="truncate">{med.name}</span>
                                  <span className={`text-[8px] uppercase font-black px-1 py-0.5 rounded border leading-none shrink-0 ${riskColor}`}>
                                    {detailedRisk.status}
                                  </span>
                                </div>
                                <span className="block text-[10px] text-slate-500 font-mono mt-0.5">{med.dose} ({med.role})</span>
                              </div>
                              <div className="text-[10.5px] mt-1.5 pt-1.5 border-t border-slate-200 text-slate-700 leading-normal">
                                <strong>{isRTL ? 'تحليل السلامة:' : 'Clinical Safety Reason:'}</strong> {detailedRisk.clinicalReasoning}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs font-black uppercase text-slate-400 mb-1.5">{isRTL ? 'توصيات المراقبة والمتابعة:' : 'Monitoring Guidelines:'}</div>
                      <ul className="text-xs space-y-1 list-disc list-inside text-slate-700">
                        {fallbackProtocol.monitoring.map((m, idx) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase text-slate-400 mb-1.5">{isRTL ? 'ملاحظات السلامة السريرية:' : 'Clinical Safety Notes:'}</div>
                      <ul className="text-xs space-y-1 list-disc list-inside text-slate-700">
                        {fallbackProtocol.safetyNotes.map((s, idx) => (
                          <li key={idx} className="text-red-700 font-medium">{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm italic text-slate-500">
              {isRTL ? 'اختر رمز ICD-10 التشخيصي المنسق لتوليد توصيات مطابقة.' : 'Select an active patient ICD-10 diagnosis to generate guidelines.'}
            </p>
          )}
        </div>

        {/* Clinical Disclaimer Sign-off */}
        <div className="border-t border-dashed border-slate-300 pt-6 mt-12 flex justify-between items-end text-xs text-slate-500">
          <div className="max-w-md leading-normal">
            <strong>{isRTL ? 'إخلاء مسؤولية سريري:' : 'Clinical Disclaimer:'}</strong>{' '}
            {isRTL 
              ? 'تم التحقق من تفاعلات وعلاج الأدوية بناءً على خوارزميات السلامة المحدثة ودليل التفاعل المضمّن. يتم تحديد قرارات الرعاية بالتنسيق مع الطبيب المرخص.'
              : 'Drug interactions and treatments are verified against clinical safety algorithms. Treatment decisions remain under the sole discretion of the attending certified specialist.'}
          </div>
          <div className="text-center w-48 border-b border-slate-400 pb-8 uppercase font-bold text-slate-700 select-none">
            {isRTL ? 'توقيع الطبيب المعالج' : 'Physician Signature'}
          </div>
        </div>
      </div>
    </>
  );
}

// Simple Placeholder helper component for clean layout
function InboxPlaceholder({ size = 24 }: { size?: number }) {
  return (
    <div className="flex items-center justify-center p-2 text-slate-300">
      <Pill size={size} className="animate-pulse" />
    </div>
  );
}
