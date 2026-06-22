import { Patient, PatientStatus } from './types';

export const doctors: any[] = [
  { id: 'dr1', name: 'Dr. Sarah Ahmed', specialty: 'Internal Medicine' },
  { id: 'dr2', name: 'Dr. Mohamed Khalil', specialty: 'Cardiology' },
  { id: 'dr3', name: 'Dr. Fatima Nour', specialty: 'Pulmonology' },
  { id: 'dr4', name: 'Dr. Omar El-Sayed', specialty: 'Gastroenterology' },
  { id: 'dr5', name: 'Dr. Ahmed Tarek', specialty: 'Rheumatology' },
  { id: 'dr6', name: 'Dr. Hala Ibrahim', specialty: 'Nephrology' },
  { id: 'dr7', name: 'Dr. Noha Sherif', specialty: 'Neurology' }
];

export const MOCK_PATIENTS: Patient[] = [
  {
    id: 'p1',
    mrn: '#100001',
    name: 'SARA BLAKE',
    age: 33,
    gender: 'F',
    bloodType: 'O+',
    dob: '1993-04-12',
    insurance: 'Blue Shield PPO',
    admissionDate: '2026-05-10',
    status: PatientStatus.ACTIVE,
    diagnosis: [
      { code: 'E11', name: 'Diabetes Mellitus Type 2' }
    ],
    allergies: ['Penicillin'],
    medications: [
      { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', startDate: '2023-01-15' },
      { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', startDate: '2023-06-20' },
      { name: 'Atorvastatin', dosage: '20mg', frequency: 'Once daily', startDate: '2023-12-01' }
    ],
    vitals: [
      { label: 'Temperature', value: '36.8', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '112', unit: 'bpm', status: 'caution', icon: 'Activity' },
      { label: 'BP', value: '128/82', unit: 'mmHg', status: 'normal', icon: 'Heart' },
      { label: 'O2 Sat', value: '98', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '16', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '2', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [
      { 
        id: 'apt-1', 
        date: '2026-05-25', 
        time: '10:00 AM', 
        type: 'Cardiology Follow-up', 
        department: 'Cardiology', 
        doctor: 'Dr. Mohamed Khalil', 
        doctorId: 'dr-002', 
        status: 'confirmed', 
        createdAt: '2026-05-18T10:00:00Z' 
      }
    ],
    pastVisits: [
      { 
        id: 'pv-1', 
        date: '2026-05-18', 
        time: '2:30 PM', 
        type: 'Emergency Visit', 
        department: 'Internal Medicine', 
        doctor: 'Dr. Sarah Ahmed', 
        diagnosis: { name: 'ACS', code: 'I24.9' }, 
        status: 'completed', 
        summary: 'Presented with chest pain, resolved with nitroglycerin. Referred to cardio.' 
      },
      { 
        id: 'pv-2', 
        date: '2026-05-10', 
        time: '9:00 AM', 
        type: 'Routine Check-up', 
        department: 'Internal Medicine', 
        doctor: 'Dr. Sarah Ahmed', 
        diagnosis: { name: 'DM controlled', code: 'E11' }, 
        status: 'completed', 
        summary: 'Type 2 Diabetes well managed. HbA1c 6.8%.' 
      }
    ]
  },
  {
    id: 'p2',
    mrn: '#100002',
    name: 'ELENA RODRIGUEZ',
    age: 29,
    gender: 'F',
    bloodType: 'B+',
    dob: '1997-08-25',
    insurance: 'Aetna Silver',
    admissionDate: '2026-05-09',
    status: PatientStatus.ACTIVE,
    diagnosis: [
      { code: 'J45', name: 'Bronchial Asthma' }
    ],
    allergies: [],
    medications: [
      { name: 'Albuterol', dosage: '90mcg', frequency: 'As needed', startDate: '2024-02-10' }
    ],
    vitals: [
      { label: 'Temperature', value: '37.2', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '88', unit: 'bpm', status: 'normal', icon: 'Activity' },
      { label: 'BP', value: '115/75', unit: 'mmHg', status: 'normal', icon: 'Heart' },
      { label: 'O2 Sat', value: '96', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '20', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '0', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [
      { 
        id: 'apt-2', 
        date: '2026-05-30', 
        time: '2:00 PM', 
        type: 'Pulmonology Follow-up', 
        department: 'Pulmonology', 
        doctor: 'Dr. Fatima Nour', 
        doctorId: 'dr-003', 
        status: 'confirmed', 
        createdAt: '2026-05-18T10:00:00Z' 
      }
    ],
    pastVisits: [
      { 
        id: 'pv-3', 
        date: '2026-05-17', 
        time: '11:00 AM', 
        type: 'Emergency Visit', 
        department: 'Pulmonology', 
        doctor: 'Dr. Fatima Nour', 
        diagnosis: { name: 'Asthma Exacerbation', code: 'J45.901' }, 
        status: 'completed', 
        summary: 'Acute asthma flare treated with nebulization.' 
      }
    ]
  },
  {
    id: 'p3',
    mrn: '#100003',
    name: 'SAMUEL GREEN',
    age: 62,
    gender: 'M',
    bloodType: 'A-',
    dob: '1964-11-30',
    insurance: 'Medicare Part B',
    admissionDate: '2026-05-08',
    status: PatientStatus.REVIEW,
    diagnosis: [
      { code: 'I10', name: 'Essential Hypertension' }
    ],
    allergies: ['Contrast Dye'],
    medications: [
      { name: 'Lisinopril', dosage: '20mg', frequency: 'Once daily', startDate: '2024-01-10' },
      { name: 'Hydrochlorothiazide', dosage: '25mg', frequency: 'Once daily', startDate: '2024-01-10' }
    ],
    vitals: [
      { label: 'Temperature', value: '37.5', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '92', unit: 'bpm', status: 'caution', icon: 'Activity' },
      { label: 'BP', value: '155/95', unit: 'mmHg', status: 'caution', icon: 'Heart' },
      { label: 'O2 Sat', value: '95', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '18', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '2', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [
      { 
        id: 'apt-3', 
        date: '2026-05-22', 
        time: '9:30 AM', 
        type: 'Cardiology', 
        department: 'Cardiology', 
        doctor: 'Dr. Mohamed Khalil', 
        doctorId: 'dr-002', 
        status: 'confirmed', 
        createdAt: '2026-05-18T10:00:00Z' 
      }
    ],
    pastVisits: [
      { 
        id: 'pv-4', 
        date: '2026-05-18', 
        time: '8:00 AM', 
        type: 'Routine', 
        department: 'Nephrology', 
        doctor: 'Dr. Hala Ibrahim', 
        diagnosis: { name: 'CKD Stage 3', code: 'N18' }, 
        status: 'completed', 
        summary: 'Kidney function stable, continue monitoring GFR.' 
      }
    ]
  },
  {
    id: 'p4',
    mrn: '#100004',
    name: 'ALICE MARSH',
    age: 45,
    gender: 'F',
    bloodType: 'O+',
    dob: '1981-05-15',
    insurance: 'MetLife',
    admissionDate: '2026-05-02',
    status: PatientStatus.ACTIVE,
    diagnosis: [
      { code: 'E03', name: 'Hypothyroidism' }
    ],
    allergies: [],
    medications: [
      { name: 'Levothyroxine', dosage: '100mcg', frequency: 'Once daily', startDate: '2023-01-01' }
    ],
    vitals: [
      { label: 'Temperature', value: '36.6', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '70', unit: 'bpm', status: 'normal', icon: 'Activity' },
      { label: 'BP', value: '120/80', unit: 'mmHg', status: 'normal', icon: 'Heart' },
      { label: 'O2 Sat', value: '99', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '14', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '0', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [],
    pastVisits: [
      { 
        id: 'pv-8', 
        date: '2026-05-12', 
        time: '9:00 AM', 
        type: 'Routine Check-up', 
        department: 'Internal Medicine', 
        doctor: 'Dr. Sarah Ahmed', 
        diagnosis: { name: 'Anemia', code: 'D50' }, 
        status: 'completed', 
        summary: 'Iron deficiency noted, started supplements.' 
      }
    ]
  },
  {
    id: 'p5',
    mrn: '#100005',
    name: 'KARIM HASSAN',
    age: 41,
    gender: 'M',
    bloodType: 'AB+',
    dob: '1985-02-15',
    insurance: 'Bupa Global',
    admissionDate: '2026-05-07',
    status: PatientStatus.CRITICAL,
    diagnosis: [
      { code: 'E11', name: 'Diabetes Mellitus Type 2' },
      { code: 'N18', name: 'Chronic Kidney Disease' }
    ],
    allergies: ['Aspirin'],
    medications: [
      { name: 'Metformin', dosage: '1000mg', frequency: 'Twice daily', startDate: '2024-05-14' },
      { name: 'Lisinopril', dosage: '5mg', frequency: 'Once daily', startDate: '2024-05-14' },
      { name: 'Insulin Glargine', dosage: '20 units', frequency: 'Nightly', startDate: '2024-05-15' },
      { name: 'Furosemide', dosage: '20mg', frequency: 'Once daily', startDate: '2024-05-15' },
      { name: 'Sevelamer', dosage: '800mg', frequency: 'With meals', startDate: '2024-05-15' }
    ],
    vitals: [
      { label: 'Temperature', value: '37.8', unit: '°C', status: 'caution', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '105', unit: 'bpm', status: 'critical', icon: 'Activity' },
      { label: 'BP', value: '165/100', unit: 'mmHg', status: 'critical', icon: 'Heart' },
      { label: 'O2 Sat', value: '92', unit: '%', status: 'critical', icon: 'Wind' },
      { label: 'Respiration', value: '24', unit: 'bpm', status: 'critical', icon: 'Zap' },
      { label: 'Pain Score', value: '5', unit: '/10', status: 'caution', icon: 'Smile' }
    ],
    history: [],
    appointments: [],
    pastVisits: [
      { 
        id: 'pv-5', 
        date: '2026-05-15', 
        time: '2:00 PM', 
        type: 'Follow-up', 
        department: 'Gastroenterology', 
        doctor: 'Dr. Omar El-Sayed', 
        diagnosis: { name: 'GERD', code: 'K21' }, 
        status: 'completed', 
        summary: 'Symptoms reduced with Omeprazole.' 
      }
    ]
  },
  {
    id: 'p6',
    mrn: '#100006',
    name: 'NADIA ALI',
    age: 28,
    gender: 'F',
    bloodType: 'A+',
    dob: '1998-06-05',
    insurance: 'Cigna',
    admissionDate: '2026-05-05',
    status: PatientStatus.STABLE,
    diagnosis: [
      { code: 'K21', name: 'GERD' }
    ],
    allergies: [],
    medications: [
      { name: 'Omeprazole', dosage: '20mg', frequency: 'Once daily', startDate: '2024-05-13' }
    ],
    vitals: [
      { label: 'Temperature', value: '36.7', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '75', unit: 'bpm', status: 'normal', icon: 'Activity' },
      { label: 'BP', value: '110/70', unit: 'mmHg', status: 'normal', icon: 'Heart' },
      { label: 'O2 Sat', value: '99', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '14', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '1', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [
      { 
        id: 'apt-6', 
        date: '2026-05-28', 
        time: '11:00 AM', 
        type: 'Rheumatology Follow-up', 
        department: 'Rheumatology', 
        doctor: 'Dr. Ahmed Tarek', 
        doctorId: 'dr-004', 
        status: 'confirmed', 
        createdAt: '2026-05-18T10:00:00Z' 
      }
    ],
    pastVisits: []
  },
  {
    id: 'p7',
    mrn: '#100007',
    name: 'OMAR FATHY',
    age: 55,
    gender: 'M',
    bloodType: 'B+',
    dob: '1971-03-12',
    insurance: 'GlobeMed',
    admissionDate: '2026-05-04',
    status: PatientStatus.REVIEW,
    diagnosis: [
      { code: 'J44', name: 'COPD' },
      { code: 'I10', name: 'Essential Hypertension' }
    ],
    allergies: [],
    medications: [
      { name: 'Tiotropium', dosage: '18mcg', frequency: 'Once daily', startDate: '2024-01-01' },
      { name: 'Salbutamol', dosage: '100mcg', frequency: 'As needed', startDate: '2024-01-01' },
      { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', startDate: '2024-01-01' },
      { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', startDate: '2024-01-01' }
    ],
    vitals: [
      { label: 'Temperature', value: '37.1', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '82', unit: 'bpm', status: 'normal', icon: 'Activity' },
      { label: 'BP', value: '145/90', unit: 'mmHg', status: 'caution', icon: 'Heart' },
      { label: 'O2 Sat', value: '93', unit: '%', status: 'caution', icon: 'Wind' },
      { label: 'Respiration', value: '22', unit: 'bpm', status: 'caution', icon: 'Zap' },
      { label: 'Pain Score', value: '0', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [
      { 
        id: 'apt-7', 
        date: '2026-05-20', 
        time: '3:00 PM', 
        type: 'Cardiology Follow-up', 
        department: 'Cardiology', 
        doctor: 'Dr. Mohamed Khalil', 
        doctorId: 'dr-002', 
        status: 'confirmed', 
        createdAt: '2026-05-18T10:00:00Z' 
      }
    ],
    pastVisits: [
      { 
        id: 'pv-6', 
        date: '2026-05-10', 
        time: '1:00 PM', 
        type: 'Emergency Visit', 
        department: 'Cardiology', 
        doctor: 'Dr. Mohamed Khalil', 
        diagnosis: { name: 'Atrial Fibrillation', code: 'I48' }, 
        status: 'completed', 
        summary: 'Controlled with medication adjustment.' 
      }
    ]
  },
  {
    id: 'p8',
    mrn: '#100008',
    name: 'LAYLA IBRAHIM',
    age: 37,
    gender: 'F',
    bloodType: 'O-',
    dob: '1989-11-20',
    insurance: 'AXA',
    admissionDate: '2026-05-03',
    status: PatientStatus.STABLE,
    diagnosis: [
      { code: 'I25', name: 'Ischemic Heart Disease' }
    ],
    allergies: [],
    medications: [
      { name: 'Aspirin', dosage: '81mg', frequency: 'Once daily', startDate: '2024-02-15' },
      { name: 'Atorvastatin', dosage: '40mg', frequency: 'Once daily', startDate: '2024-02-15' }
    ],
    vitals: [
      { label: 'Temperature', value: '36.9', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '68', unit: 'bpm', status: 'normal', icon: 'Activity' },
      { label: 'BP', value: '115/75', unit: 'mmHg', status: 'normal', icon: 'Heart' },
      { label: 'O2 Sat', value: '98', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '16', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '0', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [],
    pastVisits: [
      { 
        id: 'pv-7', 
        date: '2026-05-08', 
        time: '10:00 AM', 
        type: 'Consultation', 
        department: 'Neurology', 
        doctor: 'Dr. Noha Sherif', 
        diagnosis: { name: 'Migraine', code: 'G43' }, 
        status: 'completed', 
        summary: 'Prescribed Sumatriptan for acute attacks.' 
      }
    ]
  },
  {
    id: 'p9',
    mrn: '#100009',
    name: 'HASSAN IBRAHIM',
    age: 58,
    gender: 'M',
    bloodType: 'A+',
    dob: '1968-09-10',
    insurance: 'Medicare',
    admissionDate: '2026-05-03',
    status: PatientStatus.REVIEW,
    diagnosis: [
      { code: 'M10', name: 'Gout' }
    ],
    allergies: [],
    medications: [
      { name: 'Allopurinol', dosage: '300mg', frequency: 'Once daily', startDate: '2024-01-15' },
      { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', startDate: '2024-01-15' },
      { name: 'Colchicine', dosage: '0.5mg', frequency: 'Once daily', startDate: '2024-05-01' },
      { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', startDate: '2024-01-15' }
    ],
    vitals: [
      { label: 'Temperature', value: '37.1', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '78', unit: 'bpm', status: 'normal', icon: 'Activity' },
      { label: 'BP', value: '135/85', unit: 'mmHg', status: 'normal', icon: 'Heart' },
      { label: 'O2 Sat', value: '97', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '16', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '3', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [
      { 
        id: 'apt-9', 
        date: '2026-05-26', 
        time: '10:30 AM', 
        type: 'Pulmonology', 
        department: 'Pulmonology', 
        doctor: 'Dr. Fatima Nour', 
        doctorId: 'dr-003', 
        status: 'confirmed', 
        createdAt: '2026-05-18T10:00:00Z' 
      }
    ],
    pastVisits: []
  },
  {
    id: 'p10',
    mrn: '#100010',
    name: 'MONA SAEED',
    age: 35,
    gender: 'F',
    bloodType: 'B+',
    dob: '1991-02-20',
    insurance: 'Etisalat Health',
    admissionDate: '2026-05-09',
    status: PatientStatus.ACTIVE,
    diagnosis: [
      { code: 'D50', name: 'Iron Deficiency Anemia' }
    ],
    allergies: ['Sulfa'],
    medications: [
      { name: 'Ferrous Sulfate', dosage: '325mg', frequency: 'Daily', startDate: '2024-05-01' },
      { name: 'Levothyroxine', dosage: '100mcg', frequency: 'Daily', startDate: '2024-04-10' },
      { name: 'Omeprazole', dosage: '20mg', frequency: 'Daily', startDate: '2024-05-01' }
    ],
    vitals: [
      { label: 'Temperature', value: '36.8', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '72', unit: 'bpm', status: 'normal', icon: 'Activity' },
      { label: 'BP', value: '110/70', unit: 'mmHg', status: 'normal', icon: 'Heart' },
      { label: 'O2 Sat', value: '99', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '14', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '0', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [],
    pastVisits: [
      { 
        id: 'pv-10', 
        date: '2026-05-05', 
        time: '11:00 AM', 
        type: 'Follow-up', 
        department: 'Internal Medicine', 
        doctor: 'Dr. Sarah Ahmed', 
        diagnosis: { name: 'IBS', code: 'K58' }, 
        status: 'completed', 
        summary: 'Dietary modifications discussed, stress management.' 
      }
    ]
  },
  {
    id: 'p11',
    mrn: '#100011',
    name: 'TAREK RAMADAN',
    age: 67,
    gender: 'M',
    bloodType: 'AB-',
    dob: '1959-07-05',
    insurance: 'Egyptian Health Authority',
    admissionDate: '2026-05-07',
    status: PatientStatus.CRITICAL,
    diagnosis: [
      { code: 'I50', name: 'Heart Failure' },
      { code: 'E11', name: 'Diabetes Mellitus Type 2' }
    ],
    allergies: ['Codeine'],
    medications: [
      { name: 'Furosemide', dosage: '40mg', frequency: 'Once daily', startDate: '2024-05-07' },
      { name: 'Metformin', dosage: '1000mg', frequency: 'Twice daily', startDate: '2024-05-07' },
      { name: 'Lisinopril', dosage: '20mg', frequency: 'Once daily', startDate: '2024-05-07' },
      { name: 'Atorvastatin', dosage: '40mg', frequency: 'Once daily', startDate: '2024-05-07' },
      { name: 'Metoprolol', dosage: '50mg', frequency: 'Twice daily', startDate: '2024-05-07' },
      { name: 'Aspirin', dosage: '81mg', frequency: 'Once daily', startDate: '2024-05-07' }
    ],
    vitals: [
      { label: 'Temperature', value: '37.3', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '92', unit: 'bpm', status: 'caution', icon: 'Activity' },
      { label: 'BP', value: '150/95', unit: 'mmHg', status: 'caution', icon: 'Heart' },
      { label: 'O2 Sat', value: '94', unit: '%', status: 'critical', icon: 'Wind' },
      { label: 'Respiration', value: '20', unit: 'bpm', status: 'caution', icon: 'Zap' },
      { label: 'Pain Score', value: '2', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [],
    pastVisits: [
      { 
        id: 'pv-11', 
        date: '2026-05-14', 
        time: '3:00 PM', 
        type: 'Emergency Visit', 
        department: 'Rheumatology', 
        doctor: 'Dr. Ahmed Tarek', 
        diagnosis: { name: 'Gout', code: 'M10' }, 
        status: 'completed', 
        summary: 'Acute flare in left great toe. Responded well to Colchicine.' 
      }
    ]
  },
  {
    id: 'p12',
    mrn: '#100012',
    name: 'FATIMA ALI',
    age: 42,
    gender: 'F',
    bloodType: 'O-',
    dob: '1984-03-30',
    insurance: 'Allianz',
    admissionDate: '2026-05-06',
    status: PatientStatus.REVIEW,
    diagnosis: [
      { code: 'M06', name: 'Rheumatoid Arthritis' }
    ],
    allergies: ['Penicillin'],
    medications: [
      { name: 'Methotrexate', dosage: '15mg', frequency: 'Weekly', startDate: '2024-04-01' },
      { name: 'Prednisone', dosage: '5mg', frequency: 'Daily', startDate: '2024-04-01' },
      { name: 'Omeprazole', dosage: '20mg', frequency: 'Daily', startDate: '2024-04-01' }
    ],
    vitals: [
      { label: 'Temperature', value: '36.9', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '76', unit: 'bpm', status: 'normal', icon: 'Activity' },
      { label: 'BP', value: '120/80', unit: 'mmHg', status: 'normal', icon: 'Heart' },
      { label: 'O2 Sat', value: '98', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '15', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '4', unit: '/10', status: 'caution', icon: 'Smile' }
    ],
    history: [],
    appointments: [
      { 
        id: 'apt-12', 
        date: '2026-05-23', 
        time: '12:00 PM', 
        type: 'Gastroenterology', 
        department: 'Gastroenterology', 
        doctor: 'Dr. Omar El-Sayed', 
        doctorId: 'dr-005', 
        status: 'confirmed', 
        createdAt: '2026-05-18T10:00:00Z' 
      }
    ],
    pastVisits: []
  },
  {
    id: 'p13',
    mrn: '#100013',
    name: 'YOUSSEF NABIL',
    age: 50,
    gender: 'M',
    bloodType: 'B-',
    dob: '1976-12-10',
    insurance: 'Misr Insurance',
    admissionDate: '2026-05-04',
    status: PatientStatus.STABLE,
    diagnosis: [
      { code: 'B18', name: 'Hepatitis C' }
    ],
    allergies: [],
    medications: [
      { name: 'Sofosbuvir', dosage: '400mg', frequency: 'Daily', startDate: '2024-05-01' },
      { name: 'Velpatasvir', dosage: '100mg', frequency: 'Daily', startDate: '2024-05-01' }
    ],
    vitals: [
      { label: 'Temperature', value: '37.0', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '70', unit: 'bpm', status: 'normal', icon: 'Activity' },
      { label: 'BP', value: '115/75', unit: 'mmHg', status: 'normal', icon: 'Heart' },
      { label: 'O2 Sat', value: '98', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '14', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '0', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [
      { 
        id: 'apt-13', 
        date: '2026-05-27', 
        time: '9:00 AM', 
        type: 'Cardiology', 
        department: 'Cardiology', 
        doctor: 'Dr. Mohamed Khalil', 
        doctorId: 'dr-002', 
        status: 'confirmed', 
        createdAt: '2026-05-18T10:00:00Z' 
      }
    ],
    pastVisits: [
      { 
        id: 'pv-13', 
        date: '2026-05-16', 
        time: '10:00 AM', 
        type: 'Cardiology', 
        department: 'Cardiology', 
        doctor: 'Dr. Mohamed Khalil', 
        diagnosis: { name: 'Heart Failure', code: 'I50' }, 
        status: 'completed', 
        summary: 'Echo confirmed reduced EF.' 
      }
    ]
  },
  {
    id: 'p14',
    mrn: '#100014',
    name: 'NOURA SABRY',
    age: 31,
    gender: 'F',
    bloodType: 'A-',
    dob: '1995-01-15',
    insurance: 'Bupa',
    admissionDate: '2026-05-08',
    status: PatientStatus.STABLE,
    diagnosis: [
      { code: 'G43', name: 'Migraine' }
    ],
    allergies: [],
    medications: [
      { name: 'Sumatriptan', dosage: '50mg', frequency: 'As needed', startDate: '2024-03-01' },
      { name: 'Mebeverine', dosage: '135mg', frequency: 'Three times daily', startDate: '2024-03-01' }
    ],
    vitals: [
      { label: 'Temperature', value: '36.7', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '68', unit: 'bpm', status: 'normal', icon: 'Activity' },
      { label: 'BP', value: '108/68', unit: 'mmHg', status: 'normal', icon: 'Heart' },
      { label: 'O2 Sat', value: '99', unit: '%', status: 'normal', icon: 'Wind' },
      { label: 'Respiration', value: '13', unit: 'bpm', status: 'normal', icon: 'Zap' },
      { label: 'Pain Score', value: '1', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [],
    pastVisits: [
      { 
        id: 'pv-14', 
        date: '2026-05-11', 
        time: '8:30 AM', 
        type: 'Routine', 
        department: 'Internal Medicine', 
        doctor: 'Dr. Sarah Ahmed', 
        diagnosis: { name: 'Hyperlipidemia', code: 'E78' }, 
        status: 'completed', 
        summary: 'Statins continued, lifestyle changes advised.' 
      }
    ]
  },
  {
    id: 'p15',
    mrn: '#100015',
    name: 'ADEL FAHMY',
    age: 72,
    gender: 'M',
    bloodType: 'O+',
    dob: '1954-10-20',
    insurance: 'Public Health',
    admissionDate: '2026-05-05',
    status: PatientStatus.CRITICAL,
    diagnosis: [
      { code: 'J44', name: 'COPD' }
    ],
    allergies: ['Latex', 'Penicillin'],
    medications: [
      { name: 'Salmeterol/Fluticasone', dosage: '2 puffs', frequency: 'Twice daily', startDate: '2024-01-01' },
      { name: 'Furosemide', dosage: '40mg', frequency: 'Once daily', startDate: '2024-01-01' },
      { name: 'Lisinopril', dosage: '20mg', frequency: 'Once daily', startDate: '2024-01-01' },
      { name: 'Atorvastatin', dosage: '40mg', frequency: 'Once daily', startDate: '2024-01-01' },
      { name: 'Aspirin', dosage: '81mg', frequency: 'Once daily', startDate: '2024-01-01' },
      { name: 'Metoprolol', dosage: '50mg', frequency: 'Once daily', startDate: '2024-01-01' },
      { name: 'Tiotropium', dosage: '18mcg', frequency: 'Once daily', startDate: '2024-01-01' }
    ],
    vitals: [
      { label: 'Temperature', value: '37.5', unit: '°C', status: 'normal', icon: 'Thermometer' },
      { label: 'Heart Rate', value: '95', unit: 'bpm', status: 'caution', icon: 'Activity' },
      { label: 'BP', value: '145/90', unit: 'mmHg', status: 'caution', icon: 'Heart' },
      { label: 'O2 Sat', value: '91', unit: '%', status: 'critical', icon: 'Wind' },
      { label: 'Respiration', value: '22', unit: 'bpm', status: 'caution', icon: 'Zap' },
      { label: 'Pain Score', value: '3', unit: '/10', status: 'normal', icon: 'Smile' }
    ],
    history: [],
    appointments: [
      { 
        id: 'apt-15', 
        date: '2026-05-24', 
        time: '1:00 PM', 
        type: 'Cardiology', 
        department: 'Cardiology', 
        doctor: 'Dr. Mohamed Khalil', 
        doctorId: 'dr-002', 
        status: 'confirmed', 
        createdAt: '2026-05-18T10:00:00Z' 
      }
    ],
    pastVisits: []
  }
];
