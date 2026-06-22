
export enum PatientStatus {
  STABLE = 'Stable',
  CRITICAL = 'Critical',
  REVIEW = 'Review Required',
  ACTIVE = 'Active',
  DISCHARGED = 'Discharged'
}

export interface VitalRecord {
  label: string;
  value: string;
  unit: string;
  status: 'normal' | 'caution' | 'critical';
  icon: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
}

export interface Diagnosis {
  code: string;
  name: string;
}

export interface Patient {
  id: string;
  mrn: string;
  name: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  bloodType: string;
  dob: string;
  insurance: string;
  admissionDate: string;
  status: PatientStatus;
  diagnosis: any[];
  allergies: string[];
  medications: Medication[];
  vitals: VitalRecord[];
  lastVisit?: string;
  lastDiagnosis?: string;
  medicalHistory?: any[];
  history: {
    date: string;
    diagnosis: string;
    icd10: string;
    symptoms: string[];
    notes: string;
    status: string;
  }[];
  appointments?: Appointment[];
  pastVisits?: PastVisit[];
}

export interface Appointment {
  id: string;
  date: string;
  time: string;
  type: string;
  department: string;
  doctor: string;
  doctorId: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  notes?: string;
  createdAt: string;
}

export interface PastVisit {
  id: string;
  date: string;
  time: string;
  type: string;
  department: string;
  doctor: string;
  diagnosis?: {
    name: string;
    code: string;
  };
  status: 'completed' | 'cancelled';
  summary: string;
}

export interface User {
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  email: string;
  avatar: string;
  role: string;
  isActive: boolean;
}

export interface Symptom {
  id: string;
  name: string;
  category: string;
  details: Record<string, any>;
}

export interface DiagnosticResult {
  id: string;
  name: string;
  icd10: string;
  probability: number;
  priority: 'HIGH' | 'MODERATE' | 'RULE OUT';
  evidence: string[];
  reasoning: string;
  recommendations: {
    labs: string[];
    imaging: string[];
    meds: string[];
    referral: string;
  };
}

export interface DiagnosisSession {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  symptoms: string[];
  topDiagnosis: string;
  results: DiagnosticResult[];
}

export interface Message {
  id: string;
  fromId: string;
  toId: string;
  subject: string;
  body: string;
  attachmentName?: string;
  attachmentUrl?: string;
  attachedDiagnosis?: {
    patientName: string;
    patientMrn: string;
    patientAge: number;
    patientGender: string;
    symptoms: string[];
    results: {
      name: string;
      icd10: string;
      probability: number;
      recommendations?: { labs: string[]; imaging: string[]; meds: string[]; referral: string };
    }[];
  };
  attachedPatientCase?: {
    patientName: string;
    patientMrn: string;
    patientAge: number;
    patientGender: string;
    summary: {
      vitals?: any[];
      diagnosis?: any[];
      medications?: any[];
      labs?: any[];
      imaging?: any[];
      notes?: any[];
    };
  };
  isRead: boolean;
  isArchived: boolean;
  createdAt: string;
}
