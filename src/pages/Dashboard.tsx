import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Calendar, 
  UserPlus, 
  FlaskConical as Flask, 
  Clock, 
  Activity, 
  CheckCircle, 
  Trash2, 
  Plus, 
  ChevronRight 
} from 'lucide-react';
import { PatientStatus, Patient } from '../types';
import { MOCK_PATIENTS } from '../constants';

const generateRealisticPatients = (existing: Patient[]): Patient[] => {
  const countToGenerate = 150 - existing.length;
  if (countToGenerate <= 0) return existing;

  const firstNamesM = ['David', 'James', 'John', 'Robert', 'Michael', 'William', 'Joseph', 'Ahmed', 'Mohamed', 'Karim', 'Hassan', 'Ibrahim', 'Tariq', 'Omar', 'Ali', 'Yusuf', 'Bilal'];
  const firstNamesF = ['Mary', 'Patricia', 'Jennifer', 'Elizabeth', 'Sarah', 'Karen', 'Nancy', 'Lisa', 'Fatimah', 'Nour', 'Yasmin', 'Amira', 'Farida', 'Mona', 'Nada', 'Mariam'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Hassan', 'Ibrahim', 'Khalil', 'El-Masry', 'Mansour', 'Haddad', 'Najjar', 'Saleh', 'Harb'];
  const insurances = ['Blue Shield PPO', 'Aetna HMO', 'UnitedHealth', 'Blue Cross', 'Medicare Gold'];
  const bloodTypes = ['A+', 'O+', 'B+', 'AB+', 'A-', 'O-', 'B-', 'AB-'];

  const matchedIds = new Set(existing.map(p => p.id));
  const matchedMrns = new Set(existing.map(p => p.mrn));

  let currentId = 1;
  let currentMrn = 100016;

  const getUniqueId = () => {
    while (matchedIds.has(`p-gen-${currentId}`)) currentId++;
    matchedIds.add(`p-gen-${currentId}`);
    return `p-gen-${currentId}`;
  };

  const getUniqueMrn = () => {
    while (matchedMrns.has(`#${currentMrn}`)) currentMrn++;
    matchedMrns.add(`#${currentMrn}`);
    return `#${currentMrn}`;
  };

  let existingHigh = existing.filter(p => p.status === PatientStatus.CRITICAL).length;
  let existingMed = existing.filter(p => p.status === PatientStatus.REVIEW).length;

  let highNeeded = Math.max(0, 30 - existingHigh);
  let medNeeded = Math.max(0, 53 - existingMed);

  const getExistingDiagCount = (keyword: string) => existing.filter(p => {
    const all = [...(p.diagnosis || []), ...((p as any).diagnoses || []), ...(p.medicalHistory || [])]
      .map(d => (d?.name || d?.code || d || '').toString().toLowerCase());
    return all.some(s => s.includes(keyword));
  }).length;

  let hyperToGen = Math.max(0, 53 - getExistingDiagCount('hypertension'));
  let lipidToGen = Math.max(0, 37 - getExistingDiagCount('hyperlipidemia'));
  let diabToGen = Math.max(0, 30 - getExistingDiagCount('diabetes'));
  let asthToGen = Math.max(0, 15 - getExistingDiagCount('asthma'));

  const generated: any[] = [];

  for (let i = 0; i < countToGenerate; i++) {
    const gender = Math.random() < 0.5 ? 'M' : 'F';
    const age = Math.floor(Math.random() * 55) + 25;
    
    const first = gender === 'M' 
      ? firstNamesM[Math.floor(Math.random() * firstNamesM.length)]
      : firstNamesF[Math.floor(Math.random() * firstNamesF.length)];
    const last = lastNames[Math.floor(Math.random() * lastNames.length)];
    const fullName = `${first} ${last}`.toUpperCase();

    let status = PatientStatus.STABLE;
    if (highNeeded > 0) {
      status = PatientStatus.CRITICAL;
      highNeeded--;
    } else if (medNeeded > 0) {
      status = PatientStatus.REVIEW;
      medNeeded--;
    }

    let diag = { code: 'K21.9', name: 'Gastro-esophageal reflux disease' };
    let meds = [{ name: 'Omeprazole', dosage: '20mg', frequency: 'Once daily', startDate: '2026-01-10' }];
    let syp = ['Heartburn', 'Acid reflux'];
    let note = 'Controlled with PPI.';

    if (hyperToGen > 0) {
      diag = { code: 'I10', name: 'Essential (primary) hypertension' };
      meds = [{ name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', startDate: '2026-02-15' }];
      syp = ['Asymptomatic', 'Elevated pressure'];
      note = 'Prescribed Lisinopril, monitor BP.';
      hyperToGen--;
    } else if (lipidToGen > 0) {
      diag = { code: 'E78.5', name: 'Hyperlipidemia, unspecified' };
      meds = [{ name: 'Atorvastatin', dosage: '20mg', frequency: 'Once daily', startDate: '2026-03-01' }];
      syp = ['Elevated total cholesterol'];
      note = 'High LDL. Outlined lifestyle counseling.';
      lipidToGen--;
    } else if (diabToGen > 0) {
      diag = { code: 'E11.9', name: 'Type 2 diabetes mellitus without complications' };
      meds = [{ name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', startDate: '2026-01-20' }];
      syp = ['Mild fatigue', 'Glycosuria'];
      note = 'HbA1c of 7.2%. Standard Metformin plan.';
      diabToGen--;
    } else if (asthToGen > 0) {
      diag = { code: 'J45.909', name: 'Unspecified asthma, uncomplicated' };
      meds = [
        { name: 'Albuterol Inhaler', dosage: '90mcg', frequency: 'As needed', startDate: '2026-04-05' },
        { name: 'Fluticasone Inhaler', dosage: '110mcg', frequency: 'Twice daily', startDate: '2026-04-05' }
      ];
      syp = ['Dry cough', 'Wheezing'];
      note = 'Pollen triggers. Prescribed Fluticasone.';
      asthToGen--;
    }

    const days = Math.floor(Math.random() * 80) + 10;
    const date = new Date();
    date.setDate(date.getDate() - days);
    const dateStr = date.toISOString().split('T')[0];

    const blood = bloodTypes[Math.floor(Math.random() * bloodTypes.length)];
    const ins = insurances[Math.floor(Math.random() * insurances.length)];
    const dob = `${2026 - age}-06-01`;

    const vitals = [
      { label: 'Temperature', value: '36.8', unit: '°C', status: 'normal' as const, icon: 'Thermometer' },
      { label: 'Heart Rate', value: '75', unit: 'bpm', status: 'normal' as const, icon: 'Activity' },
      { label: 'BP', value: status === PatientStatus.CRITICAL ? '146/92' : '122/78', unit: 'mmHg', status: status === PatientStatus.CRITICAL ? ('critical' as const) : ('normal' as const), icon: 'Heart' },
      { label: 'O2 Sat', value: '98', unit: '%', status: 'normal' as const, icon: 'Wind' },
      { label: 'Respiration', value: '16', unit: 'bpm', status: 'normal' as const, icon: 'Zap' },
      { label: 'Pain Score', value: '0', unit: '/10', status: 'normal' as const, icon: 'Smile' }
    ];

    const patientId = getUniqueId();

    generated.push({
      id: patientId,
      mrn: getUniqueMrn(),
      name: fullName,
      age,
      gender,
      bloodType: blood,
      dob,
      insurance: ins,
      admissionDate: dateStr,
      lastVisit: dateStr,
      status,
      diagnosis: [diag],
      medicalHistory: [diag],
      allergies: ['NKDA'],
      medications: meds,
      vitals,
      labs: [{
        id: `lab-${patientId}-1`,
        name: diag.name + ' Blood Panel',
        status: status === PatientStatus.CRITICAL ? 'Review Required' : 'Completed',
        date: dateStr
      }],
      labResults: [{
        id: `lab-${patientId}-1`,
        name: diag.name + ' Blood Panel',
        status: status === PatientStatus.CRITICAL ? 'Review Required' : 'Completed',
        date: dateStr
      }],
      appointments: [{
        id: `apt-${patientId}-1`,
        date: dateStr,
        time: '10:00 AM',
        type: 'Follow-up',
        department: 'Internal Medicine',
        doctor: 'Dr. Sarah Ahmed',
        doctorId: 'dr-001',
        status: 'confirmed',
        createdAt: dateStr
      }],
      history: [{
        date: dateStr,
        diagnosis: diag.name,
        icd10: diag.code,
        symptoms: syp,
        notes: note,
        status: status === PatientStatus.CRITICAL ? 'critical' : 'normal'
      }]
    });
  }

  return [...existing, ...generated] as Patient[];
};

interface DashboardProps {
  patients: Patient[];
  onPatientClick: (id: string) => void;
  onNavigate: (path: string) => void;
  t: any;
  language: string;
}

export function Dashboard({ patients, onPatientClick, onNavigate, t, language }: DashboardProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  const [localPatients, setLocalPatients] = useState<Patient[]>(() => {
    let list = patients;
    if (list.length === 0) {
      const rawVal = localStorage.getItem('hospital_patients') || localStorage.getItem('patients') || localStorage.getItem('icdss_patients');
      if (rawVal) {
        try { list = JSON.parse(rawVal); } catch {}
      }
    }
    if (list.length === 0) {
      list = [...MOCK_PATIENTS];
    }
    if (list.length < 150) {
      const filled = generateRealisticPatients(list);
      localStorage.setItem('icdss_patients', JSON.stringify(filled));
      localStorage.setItem('hospital_patients', JSON.stringify(filled));
      localStorage.setItem('patients', JSON.stringify(filled));
      setTimeout(() => {
        window.dispatchEvent(new Event('patients-updated'));
      }, 0);
      return filled;
    }
    return list;
  });

  // Sync Timer for Live Clock Updates
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (patients.length >= 150) {
      if (patients.length !== localPatients.length) {
        setLocalPatients(patients);
      }
    } else {
      const filled = generateRealisticPatients(patients);
      localStorage.setItem('icdss_patients', JSON.stringify(filled));
      localStorage.setItem('hospital_patients', JSON.stringify(filled));
      localStorage.setItem('patients', JSON.stringify(filled));
      setLocalPatients(filled);
      setTimeout(() => {
        window.dispatchEvent(new Event('patients-updated'));
      }, 0);
    }

    const handleSync = () => {
      const rawVal = localStorage.getItem('hospital_patients') || localStorage.getItem('patients') || localStorage.getItem('icdss_patients');
      if (rawVal) {
        try {
          const parsed = JSON.parse(rawVal);
          if (parsed && parsed.length >= 150 && parsed.length !== localPatients.length) {
            setLocalPatients(parsed);
          }
        } catch {}
      }
    };

    window.addEventListener('patients-updated', handleSync);
    return () => window.removeEventListener('patients-updated', handleSync);
  }, [patients]);

  // Populate Messages with Realistic Laboratory Communications using "Laboratory Admin" sender
  useEffect(() => {
    const rawVal = localStorage.getItem('icdss_messages');
    let messages: any[] = [];
    if (rawVal) {
      try { messages = JSON.parse(rawVal); } catch {}
    }
    
    const hasLabMsgs = messages.some(m => m.subject?.includes('CBC results') || m.subject?.includes('HbA1c completed') || m.subject?.includes('Renal function'));
    
    if (!hasLabMsgs) {
      const currentTimeMs = Date.now();
      const labMessages = [
        {
          id: 'lab-msg-1',
          fromId: 'lab-dept',
          fromName: 'Laboratory Admin',
          toId: 'dr-001',
          subject: 'CBC results uploaded for review.',
          body: "Dear Dr. Ahmed,\n\nWe have completed processing the Complete Blood Count (CBC) for patient SARA BLAKE (#100001). The results show a mild leukocytosis and are now uploaded to her digital clinical file. Please review at your earliest convenience.\n\nBest regards,\nClinical Laboratory Department",
          isRead: false,
          isArchived: false,
          createdAt: new Date(currentTimeMs - 10 * 60 * 1000).toISOString(), // 10 mins ago
        },
        {
          id: 'lab-msg-2',
          fromId: 'lab-dept',
          fromName: 'Laboratory Admin',
          toId: 'dr-001',
          subject: 'HbA1c completed and available.',
          body: "Dear Dr. Ahmed,\n\nThe HbA1c test ordered for MICHAEL MILLER (#100002) is complete. The glycated hemoglobin level is measured at 8.1%, indicating moderate sub-optimal control. The complete panel details have been synced.\n\nThank you,\nClinical Laboratory Department",
          isRead: false,
          isArchived: false,
          createdAt: new Date(currentTimeMs - 45 * 60 * 1000).toISOString(), // 45 mins ago
        },
        {
          id: 'lab-msg-3',
          fromId: 'lab-dept',
          fromName: 'Laboratory Admin',
          toId: 'dr-001',
          subject: 'Renal function panel reviewed.',
          body: "Dear Dr. Ahmed,\n\nThe Renal Function Test (RFT) for SAMUEL GREEN (#100003) has been finalized and reviewed. Creatinine is slightly elevated at 1.4 mg/dL. All other values are within expected limits.\n\nRegards,\nClinical Laboratory Department",
          isRead: false,
          isArchived: false,
          createdAt: new Date(currentTimeMs - 2 * 3600 * 1000).toISOString(), // 2 hrs ago
        },
        {
          id: 'lab-msg-4',
          fromId: 'lab-dept',
          fromName: 'Laboratory Admin',
          toId: 'dr-001',
          subject: 'Liver function test ready.',
          body: "Dear Dr. Ahmed,\n\nWe would like to report that the Liver Function Test (LFT) for KARIM HASSAN (#100004) is ready and matches standard validation parameters. Results are attached to the patient case.\n\nSincerely,\nClinical Laboratory Department",
          isRead: true,
          isArchived: false,
          createdAt: new Date(currentTimeMs - 5 * 3600 * 1000).toISOString(), // 5 hrs ago
        },
        {
          id: 'lab-msg-5',
          fromId: 'lab-dept',
          fromName: 'Laboratory Admin',
          toId: 'dr-001',
          subject: 'Lipid profile finalized.',
          body: "Dear Dr. Ahmed,\n\nThe Lipid Profile panel for HASSAN IBRAHIM (#100005) is finalized. Total cholesterol is 240 mg/dL with LDL at 165 mg/dL. Please follow up on his medication regimen.\n\nRegards,\nClinical Laboratory Department",
          isRead: true,
          isArchived: false,
          createdAt: new Date(currentTimeMs - 12 * 3600 * 1000).toISOString(), // 12 hrs ago
        }
      ];

      const mergedMsgs = [...labMessages, ...messages];
      localStorage.setItem('icdss_messages', JSON.stringify(mergedMsgs));
      localStorage.setItem('messages', JSON.stringify(mergedMsgs));
      window.dispatchEvent(new Event('messages-updated'));
    }
  }, []);

  const formatDate = (date: Date) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const formatTime = (date: Date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  const formatRecentVisitDate = (dateStr: string) => {
    try {
      if (!dateStr) return '01 Jun 2026';
      const parsed = new Date(dateStr);
      if (isNaN(parsed.getTime())) return dateStr;
      return parsed.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const [deletedFallbackLabIds, setDeletedFallbackLabIds] = useState<string[]>([]);
  const [deletedFallbackAptIds, setDeletedFallbackAptIds] = useState<string[]>([]);
  
  const [fallbackLabs, setFallbackLabs] = useState<any[]>([
    { patientId: 'p1', patientName: 'SARA BLAKE', patientMrn: '#100001', id: 'lab-f1', name: 'Complete Blood Count (CBC)', date: '2026-06-01', status: 'Pending' },
    { patientId: 'p2', patientName: 'MICHAEL MILLER', patientMrn: '#100002', id: 'lab-f2', name: 'HbA1c Glycated Hemoglobin', date: '2026-05-31', status: 'Ordered' },
    { patientId: 'p3', patientName: 'SAMUEL GREEN', patientMrn: '#100003', id: 'lab-f3', name: 'Renal Function Test (RFT)', date: '2026-06-01', status: 'Pending' },
    { patientId: 'p4', patientName: 'KARIM HASSAN', patientMrn: '#100004', id: 'lab-f4', name: 'Liver Function Test (LFT)', date: '2026-05-30', status: 'Pending' },
    { patientId: 'p5', patientName: 'HASSAN IBRAHIM', patientMrn: '#100005', id: 'lab-f5', name: 'Lipid Profile', date: '2026-06-01', status: 'Ordered' }
  ]);

  const [fallbackApts, setFallbackApts] = useState<any[]>([
    { id: 'apt-f1', patientId: 'p1', patientName: 'SARA BLAKE', patientMrn: '#100001', time: '08:30 AM', type: 'Follow-up', status: 'completed' },
    { id: 'apt-f2', patientId: 'p3', patientName: 'SAMUEL GREEN', patientMrn: '#100003', time: '10:00 AM', type: 'Review', status: 'pending' },
    { id: 'apt-f3', patientId: 'p4', patientName: 'KARIM HASSAN', patientMrn: '#100004', time: '11:15 AM', type: 'Urgent Consultation', status: 'scheduled' },
    { id: 'apt-f4', patientId: 'p5', patientName: 'HASSAN IBRAHIM', patientMrn: '#100005', time: '01:30 PM', type: 'New Patient Exam', status: 'scheduled' }
  ]);

  // Modals status
  const [showAppointmentsModal, setShowAppointmentsModal] = useState(false);
  const [selectedLabModal, setSelectedLabModal] = useState<any | null>(null);

  const conicStyle = {
    background: 'conic-gradient(#1a6b6b 0% 45%, #d97706 45% 80%, #dc2626 80% 100%)'
  };

  const pendingLabs = useMemo(() => {
    const list: any[] = [];
    localPatients.forEach(p => {
      const labs = (p as any).labs || (p as any).labResults || [];
      labs.forEach((l: any) => {
        const norm = (l.status || '').toLowerCase();
        if (norm === 'ordered' || norm === 'pending' || norm === 'review' || norm === 'review required') {
          list.push({
            patientId: p.id,
            patientName: p.name,
            patientMrn: p.mrn,
            id: l.id,
            name: l.name,
            date: l.date || p.admissionDate || '2026-06-01',
            status: l.status === 'Review Required' ? 'Pending' : (l.status || 'Pending')
          });
        }
      });
    });

    const activeFallbacks = fallbackLabs.filter(f => {
      const s = f.status.toLowerCase();
      return s !== 'reviewed' && s !== 'completed' && !deletedFallbackLabIds.includes(f.id);
    });
    
    const merged = [...activeFallbacks, ...list];
    const seen = new Set();
    return merged.filter(item => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [localPatients, fallbackLabs, deletedFallbackLabIds]);

  const deletePendingLab = (pId: string, labId: string) => {
    if (labId.startsWith('lab-f')) {
      setDeletedFallbackLabIds(prev => [...prev, labId]);
      setToast('Item deleted successfully.');
      return;
    }

    const localDef = localStorage.getItem('icdss_patients') || localStorage.getItem('hospital_patients') || localStorage.getItem('patients');
    let db = localPatients;
    if (localDef) {
      try { db = JSON.parse(localDef); } catch {}
    }

    const updated = db.map(p => {
      if (p.id === pId) {
        const currentLabs = (p as any).labs || (p as any).labResults || [];
        const refreshedLabs = currentLabs.filter((l: any) => l.id !== labId);
        return { ...p, labs: refreshedLabs, labResults: refreshedLabs };
      }
      return p;
    });

    localStorage.setItem('icdss_patients', JSON.stringify(updated));
    localStorage.setItem('hospital_patients', JSON.stringify(updated));
    localStorage.setItem('patients', JSON.stringify(updated));
    setLocalPatients(updated);
    setToast('Item deleted successfully.');
    window.dispatchEvent(new Event('patients-updated'));
  };

  const handleMarkLabAsReviewed = (lab: any) => {
    if (lab.id.startsWith('lab-f')) {
      setFallbackLabs(prev => prev.map(l => l.id === lab.id ? { ...l, status: 'Reviewed' } : l));
      setSelectedLabModal(prev => prev ? { ...prev, status: 'Reviewed' } : null);
      return;
    }

    const localDef = localStorage.getItem('icdss_patients') || localStorage.getItem('hospital_patients') || localStorage.getItem('patients');
    let db = localPatients;
    if (localDef) {
      try { db = JSON.parse(localDef); } catch {}
    }

    const updated = db.map(p => {
      if (p.id === lab.patientId) {
        const currentLabs = (p as any).labs || (p as any).labResults || [];
        const updatedLabs = currentLabs.map((l: any) => l.id === lab.id ? { ...l, status: 'Reviewed' } : l);
        return { ...p, labs: updatedLabs, labResults: updatedLabs };
      }
      return p;
    });

    localStorage.setItem('icdss_patients', JSON.stringify(updated));
    localStorage.setItem('hospital_patients', JSON.stringify(updated));
    localStorage.setItem('patients', JSON.stringify(updated));
    setLocalPatients(updated);
    window.dispatchEvent(new Event('patients-updated'));
    setSelectedLabModal(prev => prev ? { ...prev, status: 'Reviewed' } : null);
  };

  const todayAppointments = useMemo(() => {
    const list: any[] = [];
    localPatients.forEach(p => {
      const apts = Array.isArray(p.appointments) ? p.appointments : [];
      apts.forEach(a => {
        list.push({
          id: a.id,
          patientId: p.id,
          patientName: p.name,
          patientMrn: p.mrn,
          time: a.time,
          type: a.type,
          status: a.status
        });
      });
    });

    const activeFallbacks = fallbackApts.filter(a => !deletedFallbackAptIds.includes(a.id));
    const specialties = [
      'Cardiology',
      'Pulmonology',
      'Endocrinology',
      'Gastroenterology',
      'Nephrology',
      'Neurology'
    ];

    const merged = [...list, ...activeFallbacks].map(item => {
      if (item.type === 'Follow-up' || item.type === 'Follow-up Consultation') {
        const identifier = item.patientName || item.id || '';
        let hash = 0;
        for (let i = 0; i < identifier.length; i++) {
          hash = identifier.charCodeAt(i) + ((hash << 5) - hash);
        }
        const index = Math.abs(hash) % specialties.length;
        return {
          ...item,
          type: `${specialties[index]} Follow-up`
        };
      }
      return item;
    });
    
    const seen = new Set();
    return merged.filter(item => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [localPatients, fallbackApts, deletedFallbackAptIds]);

  const handleToggleAppointment = (patientId: string, aptId: string, currentStatus: string) => {
    const norm = (currentStatus || '').toLowerCase();
    let nextStatus = 'scheduled';
    if (norm === 'scheduled' || norm === 'confirmed' || norm === 'pending' || norm === '') {
      nextStatus = 'in progress';
    } else if (norm === 'in progress' || norm.includes('progress')) {
      nextStatus = 'completed';
    } else {
      nextStatus = 'scheduled';
    }

    if (aptId.startsWith('apt-f')) {
      setFallbackApts(prev => prev.map(a => a.id === aptId ? { ...a, status: nextStatus } : a));
      return;
    }

    const localDef = localStorage.getItem('icdss_patients') || localStorage.getItem('hospital_patients') || localStorage.getItem('patients');
    let db = localPatients;
    if (localDef) {
       try { db = JSON.parse(localDef); } catch {}
    }

    const updated = db.map(p => {
      if (p.id === patientId && Array.isArray(p.appointments)) {
        const updatedApts = p.appointments.map(a => a.id === aptId ? { ...a, status: nextStatus } : a);
        return { ...p, appointments: updatedApts };
      }
      return p;
    });

    localStorage.setItem('icdss_patients', JSON.stringify(updated));
    localStorage.setItem('hospital_patients', JSON.stringify(updated));
    localStorage.setItem('patients', JSON.stringify(updated));
    setLocalPatients(updated);
    window.dispatchEvent(new Event('patients-updated'));
  };

  const handleDeleteAppointment = (patientId: string, aptId: string) => {
    if (aptId.startsWith('apt-f')) {
      setDeletedFallbackAptIds(prev => [...prev, aptId]);
      setToast('Item deleted successfully.');
      return;
    }

    const localDef = localStorage.getItem('icdss_patients') || localStorage.getItem('hospital_patients') || localStorage.getItem('patients');
    let db = localPatients;
    if (localDef) {
      try { db = JSON.parse(localDef); } catch {}
    }

    const updated = db.map(p => {
      if (p.id === patientId && Array.isArray(p.appointments)) {
        const updatedApts = p.appointments.filter(a => a.id !== aptId);
        return { ...p, appointments: updatedApts };
      }
      return p;
    });

    localStorage.setItem('icdss_patients', JSON.stringify(updated));
    localStorage.setItem('hospital_patients', JSON.stringify(updated));
    localStorage.setItem('patients', JSON.stringify(updated));
    setLocalPatients(updated);
    setToast('Item deleted successfully.');
    window.dispatchEvent(new Event('patients-updated'));
  };

  const sortedRecentPatients = useMemo(() => {
    return [...localPatients]
      .sort((a, b) => {
        const dateA = new Date(a.lastVisit || a.admissionDate || '1970-01-01').getTime();
        const dateB = new Date(b.lastVisit || b.admissionDate || '1970-01-01').getTime();
        return dateB - dateA;
      })
      .slice(0, 30);
  }, [localPatients]);

  return (
    <div id="icdss-dashboard-wrapper" className="flex flex-col min-h-[calc(100vh-64px)] overflow-x-hidden bg-[#f1f5f9] w-full max-w-full font-sans">
      <div id="icdss-dashboard-container" className="p-4 sm:p-6 space-y-6 max-w-[1366px] mx-auto w-full">
        
        {/* 1. WELCOME SECTION & DYNAMIC CLOCK */}
        <div id="icdss-header-bar" className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 id="welcome-title" className="text-[#1a6b6b] font-extrabold text-2xl sm:text-3xl tracking-tight leading-none text-left rtl:text-right">
              {t.welcomeBackTitle || "Welcome back, "}{t.drSarahAhmed || "Dr. Sarah Ahmed"}
            </h1>
            <p id="sub-welcome" className="text-sm font-medium text-slate-500 mt-2 text-left rtl:text-right">
              {t.decisionSupportHeadline || "Integrated Clinical Decision Support System | Internal Medicine Department"}
            </p>
          </div>
          <div id="header-clock" className="text-[#1a6b6b] bg-white px-5 py-3 rounded-2xl border border-teal-100 shadow-md shrink-0 flex items-center justify-center gap-4 font-mono">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <Calendar size={18} className="text-[#1a6b6b] shrink-0" />
              <span className="text-[#1a6b6b] font-extrabold text-sm sm:text-base">{formatDate(currentTime)}</span>
            </div>
            <span className="text-slate-300">|</span>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <Clock size={18} className="text-[#1a6b6b] shrink-0 animate-pulse" />
              <span className="text-[#1a6b6b] font-extrabold text-sm sm:text-base">{formatTime(currentTime)}</span>
            </div>
          </div>
        </div>

        {/* 2. TOP STATISTICS CARDS */}
        <div id="dashboard-row-1" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* STAT 1: Total Patients */}
          <motion.div 
            id="stat-card-patients"
            whileHover={{ scale: 1.02 }}
            onClick={() => onNavigate('/patients')}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60 flex items-center gap-5 transition-all duration-200 cursor-pointer text-left rtl:text-right"
          >
            <div className="w-14 h-14 bg-[#1a6b6b] text-white rounded-2xl p-3 flex items-center justify-center shrink-0 shadow-inner">
              <Users size={28} />
            </div>
            <div>
              <span className="text-2xl font-extrabold text-slate-900 leading-none">{localPatients.length}</span>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-2">{t.totalPatients || "Total Patients"}</p>
            </div>
          </motion.div>

          {/* STAT 2: Today's Consultations */}
          <motion.div 
            id="stat-card-consultations"
            whileHover={{ scale: 1.02 }}
            onClick={() => setShowAppointmentsModal(true)}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60 flex items-center gap-5 transition-all duration-200 cursor-pointer text-left rtl:text-right"
          >
            <div className="w-14 h-14 bg-[#1a6b6b] text-white rounded-2xl p-3 flex items-center justify-center shrink-0 shadow-inner">
              <Calendar size={28} />
            </div>
            <div>
              <span className="text-2xl font-extrabold text-slate-900 leading-none">28</span>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-2">{t.consultations || "Today's Consultations"}</p>
            </div>
          </motion.div>

          {/* STAT 3: Register New Patient */}
          <motion.div 
            id="stat-card-register"
            whileHover={{ scale: 1.02 }}
            onClick={() => onNavigate('/register')}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60 flex items-center gap-5 transition-all duration-200 cursor-pointer text-left rtl:text-right"
          >
            <div className="w-14 h-14 bg-[#1a6b6b] text-white rounded-2xl p-3 flex items-center justify-center shrink-0 shadow-inner">
              <UserPlus size={28} />
            </div>
            <div>
              <span className="text-lg sm:text-xl font-extrabold text-slate-900 block leading-tight">{t.admitNewPatient || "Admit New Patient"}</span>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-2">{t.clinicalFileRecord || "Clinical File Record"}</p>
            </div>
          </motion.div>
        </div>

        {/* MIDDLE SECTION FOR DIAGNOSIS CARD & CHARTS */}
        <div id="dashboard-row-2" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* 7. PATIENT RISK OVERVIEW */}
          <div id="card-risk-overview" className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm flex flex-col justify-between text-left rtl:text-right">
            <div className="border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-extrabold text-[#1a6b6b] text-base">{t.patientRiskOverview || "Patient Risk Overview"}</h3>
            </div>
            <div className="flex items-center justify-around gap-4 flex-1 py-1">
              <div className="relative w-28 h-28 rounded-full shrink-0 flex items-center justify-center shadow-inner" style={conicStyle}>
                <div className="absolute inset-2 bg-white rounded-full flex flex-col items-center justify-center shadow-sm">
                  <span className="text-xl font-bold text-slate-800 leading-none text-center">100%</span>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">{t.total || "Total"}</span>
                </div>
              </div>
              
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#dc2626]" />
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block">{t.highRisk || "High Risk"}</span>
                    <span className="text-xs font-bold text-slate-800">20%</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#d97706]" />
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block">{t.mediumRisk || "Medium Risk"}</span>
                    <span className="text-xs font-bold text-slate-800">35%</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#1a6b6b]" />
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block">{t.lowRisk || "Low Risk"}</span>
                    <span className="text-xs font-bold text-slate-800">45%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 8. DISEASE DISTRIBUTION IN SEQUENTIAL VISUAL HIERARCHY */}
          <div id="card-disease-dist" className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm flex flex-col justify-between text-left rtl:text-right">
            <div className="border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-extrabold text-[#1a6b6b] text-base">{t.diseaseDistribution || "Disease Distribution"}</h3>
            </div>
            <div className="space-y-3.5 flex-1 flex flex-col justify-center">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Hypertension</span>
                  <span className="font-bold text-slate-800">35%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/40">
                  <div className="bg-[#1a6b6b] h-full rounded-full transition-all duration-300" style={{ width: '35%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Hyperlipidemia</span>
                  <span className="font-bold text-slate-800">25%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/40">
                  <div className="bg-[#1a6b6b] h-full rounded-full transition-all duration-300" style={{ width: '25%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Diabetes Type 2</span>
                  <span className="font-bold text-slate-800">20%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/40">
                  <div className="bg-[#1a6b6b] h-full rounded-full transition-all duration-300" style={{ width: '20%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Asthma</span>
                  <span className="font-bold text-slate-800">10%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/40">
                  <div className="bg-[#1a6b6b] h-full rounded-full transition-all duration-300" style={{ width: '10%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{language === 'ar' ? 'آخر' : 'Other'}</span>
                  <span className="font-bold text-slate-800">10%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/40">
                  <div className="bg-[#1a6b6b] h-full rounded-full transition-all duration-300" style={{ width: '10%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* 5. PENDING LAB REVIEWS */}
          <div id="card-pending-labs" className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm flex flex-col justify-between text-left rtl:text-right">
            <div>
              <div className="border-b border-slate-100 pb-3 mb-3 flex items-center gap-2">
                <Flask className="text-[#1a6b6b]" size={18} />
                <h3 className="font-extrabold text-[#1a6b6b] text-base">{t.pendingLabReviews || "Pending Lab Reviews"}</h3>
              </div>
              <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                {pendingLabs.slice(0, 3).map((lab) => {
                  const statusNorm = lab.status.toLowerCase();
                  let statusBadge = 'bg-amber-100 text-amber-850 border border-amber-200';
                  let statusTextDisplay = lab.status;
                  
                  if (statusNorm === 'ordered') {
                    statusBadge = 'bg-teal-100 text-teal-850 border border-teal-200';
                    statusTextDisplay = language === 'ar' ? 'مطلوب' : 'Ordered';
                  } else if (statusNorm === 'reviewed' || statusNorm === 'completed') {
                    statusBadge = 'bg-emerald-100 text-emerald-850 border border-emerald-250';
                    statusTextDisplay = language === 'ar' ? 'تمت مراجعته' : 'Reviewed';
                  } else if (statusNorm === 'pending' || statusNorm === 'review required') {
                    statusTextDisplay = language === 'ar' ? 'معلق' : 'Pending';
                  }
                    
                  return (
                    <div 
                      key={lab.id}
                      onClick={() => setSelectedLabModal(lab)}
                      className="flex items-center justify-between p-2 hover:bg-teal-50/50 rounded-xl cursor-pointer transition-colors border border-transparent hover:border-teal-50 mt-1"
                    >
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-slate-800 truncate block max-w-[100px]">{lab.patientName}</span>
                          <span className="text-[9px] text-slate-400 font-mono">({lab.patientMrn})</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-slate-600 truncate block max-w-[110px]">{lab.name}</span>
                          <span className="text-[10px] text-slate-400 shrink-0 font-mono">{lab.date}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${statusBadge}`}>
                          {statusTextDisplay}
                        </span>
                        <button 
                           onClick={(e) => {
                             e.stopPropagation();
                             deletePendingLab(lab.patientId, lab.id);
                           }}
                           className="text-slate-300 hover:text-red-500 transition-colors p-1 border-0 bg-transparent cursor-pointer outline-none"
                           title={t.deleteLabReview || "Delete lab review"}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100/60 mt-2 text-right">
              <button 
                onClick={() => onNavigate('/messages')}
                className="text-xs font-extrabold text-teal-600 hover:text-teal-700 hover:underline cursor-pointer bg-transparent border-0 outline-none"
              >
                {t.viewAll || "View All"}
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: APPOINTMENTS & RECENT PATIENTS */}
        <div id="dashboard-row-3" className="grid grid-cols-1 lg:grid-cols-5 gap-6 pb-8">
          
          {/* 4. TODAY'S APPOINTMENTS & REFINED BADGES */}
          <div id="card-appointments" className="lg:col-span-3 bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm flex flex-col justify-between text-left rtl:text-right">
            <div>
              <div className="border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="text-[#1a6b6b]" size={18} />
                  <h3 className="font-extrabold text-[#1a6b6b] text-base">{t.todaysAppointments || "Today's Appointments"}</h3>
                </div>
                <button 
                  onClick={() => onNavigate('/patients')}
                  className="p-1.5 px-3 bg-teal-50 text-teal-800 hover:bg-teal-100 rounded-xl text-xs font-bold flex items-center gap-1 transition-all border-0 cursor-pointer outline-none"
                >
                  <Plus size={14} />
                  <span>{t.add || "Add"}</span>
                </button>
              </div>
              
              <div className="overflow-x-auto w-full">
                <table className="w-full text-xs min-w-[400px] border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#1a6b6b] text-left rtl:text-right text-[#1a6b6b] font-bold text-xs uppercase tracking-wider bg-slate-50/50">
                      <th className="py-3 px-4 text-[#1a6b6b] font-extrabold text-left rtl:text-right">{t.patientTableHead || "Patient"}</th>
                      <th className="py-3 px-4 text-[#1a6b6b] font-extrabold text-left rtl:text-right">{t.timeTableHead || "Time"}</th>
                      <th className="py-3 px-4 text-[#1a6b6b] font-extrabold text-left rtl:text-right">{t.typeTableHead || "Type"}</th>
                      <th className="py-3 px-4 text-[#1a6b6b] font-extrabold text-left rtl:text-right">{t.statusTableHead || "Status"}</th>
                      <th className="py-3 px-4 text-right rtl:text-left text-[#1a6b6b] font-extrabold">{t.actionTableHead || "Action"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {todayAppointments.slice(0, 8).map((apt) => {
                      const statusNorm = (apt.status || '').toLowerCase();
                      let statusBadgeCls = '';
                      let statusLabel = '';
                      
                      if (statusNorm === 'scheduled' || statusNorm === 'confirmed' || statusNorm === 'pending' || statusNorm === '') {
                        statusBadgeCls = 'bg-teal-50 text-teal-850 hover:bg-teal-100 border border-teal-200';
                        statusLabel = t.scheduled || 'Scheduled';
                      } else if (statusNorm.includes('progress')) {
                        statusBadgeCls = 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 whitespace-nowrap';
                        statusLabel = t.inProgress || 'In Progress';
                      } else if (statusNorm.includes('completed')) {
                        statusBadgeCls = 'bg-green-100 text-green-850 hover:bg-green-200 border border-green-200';
                        statusLabel = t.completed || 'Completed';
                      } else {
                        statusBadgeCls = 'bg-teal-50 text-teal-850 hover:bg-teal-100 border border-teal-200';
                        statusLabel = t.scheduled || 'Scheduled';
                      }

                      return (
                        <tr key={apt.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-800 text-left rtl:text-right">
                            <div className="flex flex-col">
                              <span>{apt.patientName}</span>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] text-slate-400 font-mono">{apt.patientMrn}</span>
                                <button
                                  onClick={() => onPatientClick(apt.patientId)}
                                  className="text-[10px] text-teal-600 hover:text-teal-700 hover:underline font-semibold bg-transparent border-0 p-0 cursor-pointer outline-none"
                                >
                                  {t.followUpProfile || "Follow-up Profile"}
                                </button>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-sm font-bold text-slate-950 whitespace-nowrap text-left rtl:text-right">
                            {apt.time}
                          </td>
                          <td className="py-3 px-4 text-slate-500 font-semibold text-left rtl:text-right">{apt.type}</td>
                          <td className="py-3 px-4 text-left rtl:text-right">
                            <button 
                              onClick={() => handleToggleAppointment(apt.patientId, apt.id, apt.status)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all duration-150 min-w-[90px] text-center cursor-pointer outline-none ${statusBadgeCls}`}
                              title="Click to cycle status"
                            >
                              {statusLabel}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right rtl:text-left">
                            <button 
                              onClick={() => handleDeleteAppointment(apt.patientId, apt.id)}
                              className="text-slate-300 hover:text-red-500 transition-colors p-1.5 border-0 bg-transparent cursor-pointer outline-none"
                              title={t.deleteAppointment || "Delete Appointment"}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 6. RECENT PATIENTS */}
          <div id="card-recent-patients" className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm flex flex-col justify-between text-left rtl:text-right">
            <div>
              <div className="border-b border-slate-100 pb-3 mb-4">
                <h3 className="font-extrabold text-[#1a6b6b] text-base">{t.recentPatients || "Recent Patients"}</h3>
              </div>
              
              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {sortedRecentPatients.map((p) => {
                  const lastVisitDate = p.lastVisit || p.admissionDate || '2026-06-01';
                  return (
                    <div 
                      key={p.id}
                      onClick={() => onPatientClick(p.id)}
                      className="flex items-center justify-between p-3 hover:bg-teal-50/50 rounded-xl cursor-pointer transition-colors border border-transparent hover:border-teal-100 mt-1"
                    >
                      <div className="flex-1 min-w-0 pr-2">
                        <span className="block font-semibold text-base text-slate-800 truncate">{p.name}</span>
                        <span className="block text-[10px] text-slate-400 font-mono tracking-wider mt-0.5">{p.mrn}</span>
                      </div>
                      <div className="text-right shrink-0 flex flex-col items-end pr-1 transition-all">
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">{t.lastVisitLabel || "Last Visit"}</span>
                        <span className="text-teal-500 text-xs font-semibold mt-0.5">{formatRecentVisitDate(lastVisitDate)}</span>
                      </div>
                      <ChevronRight size={16} className="text-teal-500/60 ml-1 shrink-0 rtl:rotate-180" />
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="pt-3 border-t border-slate-100 mt-4 text-right rtl:text-left">
              <button 
                onClick={() => onNavigate('/patients')}
                className="text-xs font-bold text-teal-600 hover:text-teal-700 hover:underline cursor-pointer bg-transparent border-0 outline-none"
              >
                {t.viewAll || "View All"}
              </button>
            </div>
          </div>

        </div>

      </div>

             {/* TODAY'S APPOINTMENTS LIST MODAL */}
      {showAppointmentsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[85vh] text-left rtl:text-right">
            <div className="p-6 border-b border-slate-150 flex justify-between items-center bg-teal-50/50">
              <div className="flex items-center gap-2 text-teal-700">
                <Calendar size={20} />
                <h2 className="font-bold text-lg">{t.todaysAppointments || "Today's Appointments"} ({todayAppointments.length})</h2>
              </div>
              <button 
                onClick={() => setShowAppointmentsModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg border-0 bg-transparent cursor-pointer outline-none"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              {todayAppointments.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">{t.noAppointmentsToday || "No appointments scheduled for today."}</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {todayAppointments.map((apt) => {
                    const statusNorm = (apt.status || '').toLowerCase();
                    let badgeStyle = 'bg-teal-50 text-teal-850 hover:bg-teal-100 border border-teal-200';
                    let badgeLabel = '';
                    
                    if (statusNorm.includes('progress') || statusNorm === 'pending') {
                      badgeStyle = 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 whitespace-nowrap';
                      badgeLabel = t.inProgress || 'In Progress';
                    } else if (statusNorm.includes('completed')) {
                      badgeStyle = 'bg-green-100 text-green-850 hover:bg-green-200 border border-green-200';
                      badgeLabel = t.completed || 'Completed';
                    } else {
                      badgeLabel = t.scheduled || 'Scheduled';
                    }

                    return (
                      <div key={apt.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                        <div className="min-w-0 flex-1 pr-4">
                          <p className="font-bold text-sm text-slate-855 text-left rtl:text-right">{apt.patientName}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 justify-start">
                            <span className="font-mono text-[11px] text-slate-400">{apt.patientMrn}</span>
                            <span>•</span>
                            <span>{apt.type}</span>
                            <span>•</span>
                            <button
                              onClick={() => {
                                onPatientClick(apt.patientId);
                                setShowAppointmentsModal(false);
                              }}
                              className="text-teal-600 hover:text-teal-700 font-semibold text-[11px] hover:underline cursor-pointer bg-transparent border-0 p-0 outline-none"
                            >
                              {t.followUpProfile || "Follow-up Profile"}
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono text-xs font-semibold text-slate-900 bg-slate-100 px-2 py-1 rounded-md border border-slate-200 whitespace-nowrap">{apt.time}</span>
                          <button 
                            onClick={() => handleToggleAppointment(apt.patientId, apt.id, apt.status)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer outline-none transition-all duration-150 text-center min-w-[90px] ${badgeStyle}`}
                            title="Click to cycle status"
                          >
                            {badgeLabel}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button 
                onClick={() => setShowAppointmentsModal(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold border-0 cursor-pointer outline-none transition-colors"
              >
                {language === 'ar' ? "إغلاق" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LAB REVIEW MODAL */}
      {selectedLabModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100 flex flex-col text-left rtl:text-right">
            <div className="p-6 border-b border-slate-150 flex justify-between items-center bg-teal-50/50">
              <div className="flex items-center gap-2 text-teal-700">
                <Flask size={20} />
                <h2 className="font-bold text-lg">{t.labResultsReview || "Lab Results Review"}</h2>
              </div>
              <button 
                onClick={() => setSelectedLabModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg border-0 bg-transparent cursor-pointer outline-none"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <span className="block text-xs font-semibold text-teal-600 uppercase tracking-widest">{language === 'ar' ? 'اسم المريض' : 'Patient Name'}</span>
                <span className="text-base font-semibold text-slate-800 block mt-1">{selectedLabModal.patientName}</span>
                <span className="text-xs text-slate-400 font-mono mt-0.5">MRN: {selectedLabModal.patientMrn}</span>
              </div>

              <div>
                <span className="block text-xs font-semibold text-teal-600 uppercase tracking-widest">{t.testOrdered || "Test Ordered"}</span>
                <span className="text-sm font-semibold text-slate-800 block mt-1">{selectedLabModal.name}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-teal-600 uppercase tracking-widest">{language === 'ar' ? 'التاريخ' : 'Date'}</span>
                  <span className="text-xs font-medium text-slate-800 block mt-1">{selectedLabModal.date}</span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-teal-600 uppercase tracking-widest">{language === 'ar' ? 'الحالة' : 'Status'}</span>
                  <div className="mt-1">
                    {(() => {
                      const s = selectedLabModal.status.toLowerCase();
                      let cls = 'bg-amber-100 text-amber-800 border border-amber-200';
                      let label = selectedLabModal.status;
                      if (s === 'ordered') {
                        cls = 'bg-blue-100 text-blue-800 border border-blue-200';
                        label = language === 'ar' ? 'مطلوب' : 'Ordered';
                      } else if (s === 'reviewed' || s === 'completed') {
                        cls = 'bg-emerald-100 text-emerald-800 border border-emerald-200';
                        label = language === 'ar' ? 'تمت مراجعته' : 'Reviewed';
                      } else if (s === 'pending' || s === 'review required') {
                        label = language === 'ar' ? 'معلق' : 'Pending';
                      }
                      return (
                        <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${cls}`}>
                          {label}
                        </span>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-2 justify-end">
              <button 
                onClick={() => {
                  onPatientClick(selectedLabModal.patientId);
                  setSelectedLabModal(null);
                }}
                className="px-4 py-2 bg-teal-50 hover:bg-teal-100 text-teal-600 hover:text-teal-700 font-bold rounded-xl text-sm border border-teal-250 cursor-pointer outline-none transition-colors"
              >
                {t.viewPatientFile || "View Patient File"}
              </button>

              {selectedLabModal.status.toLowerCase() !== 'reviewed' && (
                <button 
                  onClick={() => handleMarkLabAsReviewed(selectedLabModal)}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-bold border-0 cursor-pointer outline-none transition-colors"
                >
                  {t.markAsReviewed || "Mark as Reviewed"}
                </button>
              )}

              <button 
                onClick={() => setSelectedLabModal(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold border-0 cursor-pointer outline-none transition-colors"
              >
                {language === 'ar' ? "إغلاق" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div id="toast-message" className="fixed bottom-6 right-6 z-55 bg-slate-900 border border-slate-850 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-sans text-sm animate-bounce">
          <CheckCircle className="text-emerald-500 shrink-0" size={18} />
          <span className="font-extrabold">{toast}</span>
        </div>
      )}

    </div>
  );
}
