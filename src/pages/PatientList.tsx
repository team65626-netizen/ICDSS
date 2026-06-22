import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Search, 
  Filter, 
  ChevronRight, 
  Plus, 
  Download, 
  MoreVertical,
  Activity,
  UserCheck,
  X,
  List,
  LayoutGrid,
  ChevronLeft,
  Calendar,
  Pill,
  Check,
  Trash2,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { PatientStatus, Patient } from '../types';

interface PatientListProps {
  patients: Patient[];
  onPatientClick: (id: string) => void;
  onRegister: () => void;
  t: any;
}

const ICD10_OPTIONS = [
  { name: 'Diabetes Type 2', code: 'E11' },
  { name: 'Hypertension', code: 'I10' },
  { name: 'Asthma', code: 'J45' },
  { name: 'Chronic Kidney Disease', code: 'N18' },
  { name: 'Gout', code: 'M10' },
  { name: 'Iron Deficiency Anemia', code: 'D50' },
  { name: 'Heart Failure', code: 'I50' },
  { name: 'Rheumatoid Arthritis', code: 'M06' },
  { name: 'Hepatitis C', code: 'B18' },
  { name: 'Cirrhosis', code: 'K74' },
  { name: 'Migraine', code: 'G43' },
  { name: 'IBS', code: 'K58' },
  { name: 'Hypothyroidism', code: 'E03' },
  { name: 'Hyperlipidemia', code: 'E78' },
  { name: 'GERD', code: 'K21' },
  { name: 'COPD', code: 'J44' },
  { name: 'Ischemic Heart Disease', code: 'I25' },
  { name: 'Atrial Fibrillation', code: 'I48' },
];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const STATUS_OPTIONS = [
  { label: 'Active', value: PatientStatus.ACTIVE, color: 'bg-emerald-500' },
  { label: 'Review', value: PatientStatus.REVIEW, color: 'bg-amber-500' },
  { label: 'Critical', value: PatientStatus.CRITICAL, color: 'bg-red-500' },
  { label: 'Stable', value: PatientStatus.STABLE, color: 'bg-medical-primary' },
];

export function PatientList({ patients, onPatientClick, onRegister, t }: PatientListProps) {
  const [view, setView] = useState<'list' | 'board'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{show: boolean, id: string, name: string, mrn: string}>({
    show: false,
    id: '',
    name: '',
    mrn: ''
  });
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  const [filters, setFilters] = useState({
    diagnosis: [] as string[],
    status: [] as PatientStatus[],
    bloodGroup: [] as string[],
    ageFrom: '',
    ageTo: '',
    medCount: 'All' as 'All' | '0-2' | '3-4' | '5+'
  });

  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    if (!searchTerm) return [];
    
    const term = searchTerm.toLowerCase();
    const results: any[] = [];

    // Patient matches
    const patientMatches = patients.filter(p => 
      p.name.toLowerCase().includes(term) || 
      p.mrn.toLowerCase().includes(term) ||
      p.diagnosis.some(d => d.name.toLowerCase().includes(term) || d.code.toLowerCase().includes(term))
    ).slice(0, 5).map(p => ({
      type: 'patient',
      id: p.id,
      name: p.name,
      mrn: p.mrn,
      diagnosis: p.diagnosis[0].name,
      code: p.diagnosis[0].code
    }));

    // ICD-10 matches
    const icdMatches = ICD10_OPTIONS.filter(d => 
      d.name.toLowerCase().includes(term) || 
      d.code.toLowerCase().includes(term)
    ).slice(0, 3).map(d => ({
      type: 'icd',
      name: d.name,
      code: d.code
    }));

    return [...patientMatches, ...icdMatches].slice(0, 5);
  }, [searchTerm, patients]);

  const filteredPatients = useMemo(() => {
    return patients.filter(p => {
      // Search term
      const matchesSearch = !searchTerm || 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.mrn.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.diagnosis.some(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()) || d.code.toLowerCase().includes(searchTerm.toLowerCase()));

      if (!matchesSearch) return false;

      // Diagnosis filter
      if (filters.diagnosis.length > 0) {
        const pDiags = p.diagnosis.map(d => d.name);
        if (!filters.diagnosis.some(d => pDiags.includes(d))) return false;
      }

      // Status filter
      if (filters.status.length > 0 && !filters.status.includes(p.status)) return false;

      // Blood filter
      if (filters.bloodGroup.length > 0 && !filters.bloodGroup.includes(p.bloodType)) return false;

      // Age filter
      if (filters.ageFrom && p.age < parseInt(filters.ageFrom)) return false;
      if (filters.ageTo && p.age > parseInt(filters.ageTo)) return false;

      // Med Count filter
      const medCount = p.medications.length;
      if (filters.medCount === '0-2' && medCount > 2) return false;
      if (filters.medCount === '3-4' && (medCount < 3 || medCount > 4)) return false;
      if (filters.medCount === '5+' && medCount < 5) return false;

      return true;
    });
  }, [patients, searchTerm, filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.diagnosis.length > 0) count++;
    if (filters.status.length > 0) count++;
    if (filters.bloodGroup.length > 0) count++;
    if (filters.ageFrom || filters.ageTo) count++;
    if (filters.medCount !== 'All') count++;
    return count;
  }, [filters]);

  const getStatusBadge = (status: PatientStatus) => {
    switch (status) {
      case PatientStatus.ACTIVE: return { color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' };
      case PatientStatus.REVIEW: return { color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' };
      case PatientStatus.CRITICAL: return { color: 'bg-red-100 text-red-700', dot: 'bg-red-500' };
      case PatientStatus.STABLE: return { color: 'bg-medical-light/10 text-medical-primary', dot: 'bg-[#1a6b6b]' };
      default: return { color: 'bg-slate-100 text-slate-700', dot: 'bg-slate-400' };
    }
  };

  const highlightText = (text: string, term: string) => {
    if (!term) return text;
    const parts = text.split(new RegExp(`(${term})`, 'gi'));
    return parts.map((part, i) => 
      part.toLowerCase() === term.toLowerCase() 
        ? <span key={i} className="text-medical-primary font-black">{part}</span> 
        : part
    );
  };

  const clearFilters = () => {
    setFilters({
      diagnosis: [],
      status: [],
      bloodGroup: [],
      ageFrom: '',
      ageTo: '',
      medCount: 'All'
    });
  };

  const handleDeletePatient = () => {
    console.log('DELETE BUTTON CLICKED - PATIENT ID:', deleteConfirmation.id);
    console.log('DELETE ACTION TRIGGERED');
    const demoPatients = ['1', '2', '3', '4', '5']; // Demo IDs
    if (demoPatients.includes(deleteConfirmation.id)) {
      setToast({ message: 'Demo patients cannot be deleted', type: 'error' });
      setDeleteConfirmation({ ...deleteConfirmation, show: false });
      return;
    }

    const local = localStorage.getItem('hospital_patients') || localStorage.getItem('patients') || localStorage.getItem('icdss_patients');
    const localPatients = local ? JSON.parse(local) : [];
    const updated = localPatients.filter((p: any) => p.id !== deleteConfirmation.id);
    
    // Save to all three keys
    const updatedStr = JSON.stringify(updated);
    localStorage.setItem('hospital_patients', updatedStr);
    localStorage.setItem('patients', updatedStr);
    localStorage.setItem('icdss_patients', updatedStr);
    
    setToast({ message: `Patient ${deleteConfirmation.name} deleted`, type: 'success' });
    setDeleteConfirmation({ ...deleteConfirmation, show: false });
    
    // Trigger update in parent
    window.dispatchEvent(new CustomEvent('patients-updated'));
  };

  return (
    <div className="p-4 sm:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3 tracking-tight">
            <Users className="text-medical-primary" size={32} />
            {t.recordsHistory}
          </h2>
          <p className="text-slate-600 text-sm font-medium mt-1">
            {t.totalRegistered || "Total Patients:"} {patients.length}
            {activeFilterCount > 0 && <span className="mx-2 text-slate-400 text-xs italic">{t.listView === "عرض القائمة" ? "(تمت تصفيتها)" : "(filtered)"}</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={onRegister}
            className="flex items-center gap-2 px-6 py-3 bg-medical-primary hover:bg-medical-hover text-white rounded-xl text-sm font-black uppercase tracking-widest transition-all shadow-lg shadow-medical-primary/20 active:scale-95"
          >
            <Plus size={18} />
            {t.registerNew}
          </button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative" ref={searchRef}>
            <div className="relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-medical-primary transition-colors" size={20} />
              <input 
                type="text" 
                placeholder={t.searchPlaceholder || t.searchByPlaceholder || "Search by MRN, Patient Name..."}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                className="w-full pl-14 pr-12 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold shadow-sm focus:outline-none focus:ring-4 focus:ring-medical-accent/10 focus:border-medical-accent transition-all dark:text-slate-100 placeholder:text-slate-400"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <AnimatePresence>
              {showSuggestions && (searchTerm.length > 0) && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute z-50 left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[400px] overflow-y-auto"
                >
                  <div className="p-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">
                      {t.listView === "عرض القائمة" ? `نتائج البحث عن "${searchTerm}"` : `Search Results for "${searchTerm}"`}
                    </p>
                  </div>
                  
                  {suggestions.length > 0 ? (
                    suggestions.map((item, idx) => (
                      <button 
                        key={idx}
                        onClick={() => {
                          if (item.type === 'patient') {
                            onPatientClick(item.id);
                          } else {
                            setFilters({...filters, diagnosis: [item.name]});
                            setSearchTerm('');
                          }
                          setShowSuggestions(false);
                        }}
                        className="w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-4 border-b border-slate-50 dark:border-slate-700/50 last:border-0 transition-colors"
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold uppercase transition-all ${item.type === 'patient' ? 'bg-medical-light/30 text-medical-primary' : 'bg-slate-100 text-slate-600'}`}>
                          {item.type === 'patient' ? <UserCheck size={18} /> : <FileText size={18} />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-black text-slate-800 dark:text-slate-100 truncate">
                            {highlightText(item.name, searchTerm)}
                          </p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mt-1">
                            {item.type === 'patient' 
                              ? `MRN: ${highlightText(item.mrn, searchTerm)} • ${highlightText(item.diagnosis, searchTerm)} (${highlightText(item.code, searchTerm)})`
                              : `${t.listView === "عرض القائمة" ? "رمز" : "ICD-10 Code"} — ${highlightText(item.code, searchTerm)}`
                            }
                          </p>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-8 text-center bg-white dark:bg-slate-800">
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-2">{t.listView === "عرض القائمة" ? `لم يتم العثور على نتائج لـ "${searchTerm}"` : `No results found for "${searchTerm}"`}</p>
                      <p className="text-xs font-bold text-slate-400">{t.listView === "عرض القائمة" ? "حاول البحث بالاسم أو رقم الملف أو التشخيص" : "Try searching by name, MRN, or diagnosis"}</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl border text-sm font-black uppercase tracking-widest transition-all shadow-sm ${
                  showFilters || activeFilterCount > 0
                    ? 'bg-medical-light/10 border-medical-accent/30 text-medical-primary ring-2 ring-medical-accent/10'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Filter size={18} />
                {t.filters} {activeFilterCount > 0 && `(${activeFilterCount})`}
              </button>
              
              {/* Active filter indicators (Dots) */}
              {activeFilterCount > 0 && (
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 flex gap-1">
                  {Array.from({ length: Math.min(activeFilterCount, 5) }).map((_, i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-medical-accent shadow-sm shadow-medical-accent/50"></div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex bg-slate-100 dark:bg-slate-700 p-1.5 rounded-xl border border-slate-200 dark:border-slate-600">
              <button 
                onClick={() => setView('list')}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                  view === 'list' 
                    ? 'bg-medical-primary text-white shadow-lg' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <List size={16} />
                {t.listView}
              </button>
              <button 
                onClick={() => setView('board')}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                  view === 'board' 
                    ? 'bg-medical-primary text-white shadow-lg' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <LayoutGrid size={16} />
                {t.boardView}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 shadow-xl space-y-8">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-[0.2em]">{t.filterPatientsHead || "Filter Patients"}</h4>
                  <button onClick={() => setShowFilters(false)} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-400"><X size={16}/></button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                       {t.diagnosis || "Diagnosis"}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button 
                        onClick={() => setFilters({...filters, diagnosis: []})}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                          filters.diagnosis.length === 0 ? 'bg-medical-primary border-medical-primary text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-medical-accent/30'
                        }`}
                      >
                        {t.listView === "عرض القائمة" ? "الكل" : "All"}
                      </button>
                      {ICD10_OPTIONS.map((d, idx) => (
                        <button 
                          key={`${d.code}-${idx}`}
                          onClick={() => {
                            const active = filters.diagnosis.includes(d.name);
                            setFilters({
                              ...filters, 
                              diagnosis: active ? filters.diagnosis.filter(x => x !== d.name) : [...filters.diagnosis, d.name]
                            });
                          }}
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                            filters.diagnosis.includes(d.name) ? 'bg-medical-primary border-medical-primary text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-medical-accent/30'
                          }`}
                        >
                          {d.name.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      {t.status || "Status"}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button 
                        onClick={() => setFilters({...filters, status: []})}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                          filters.status.length === 0 ? 'bg-medical-primary border-medical-primary text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-medical-accent/30'
                        }`}
                      >
                        {t.listView === "عرض القائمة" ? "الكل" : "All"}
                      </button>
                      {STATUS_OPTIONS.map(s => {
                        let labelTranslated = s.label;
                        if (s.value === PatientStatus.ACTIVE) labelTranslated = t.active || "Active";
                        else if (s.value === PatientStatus.REVIEW) labelTranslated = t.review || "Review";
                        else if (s.value === PatientStatus.CRITICAL) labelTranslated = t.critical || "Critical";
                        else if (s.value === PatientStatus.STABLE) labelTranslated = t.stable || "Stable";
                        
                        return (
                          <button 
                            key={s.value}
                            onClick={() => {
                              const active = filters.status.includes(s.value);
                              setFilters({
                                ...filters, 
                                status: active ? filters.status.filter(x => x !== s.value) : [...filters.status, s.value]
                              });
                            }}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 border ${
                              filters.status.includes(s.value) ? 'bg-medical-primary border-medical-primary text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-medical-accent/30'
                            }`}
                          >
                            {!filters.status.includes(s.value) && <span className={`w-2 h-2 rounded-full ${s.color}`}></span>}
                            {labelTranslated}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      {t.bloodType || "Blood Type"}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button 
                        onClick={() => setFilters({...filters, bloodGroup: []})}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                          filters.bloodGroup.length === 0 ? 'bg-medical-primary border-medical-primary text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-medical-accent/30'
                        }`}
                      >
                        {t.listView === "عرض القائمة" ? "الكل" : "All"}
                      </button>
                      {BLOOD_GROUPS.map(bg => (
                        <button 
                          key={bg}
                          onClick={() => {
                            const active = filters.bloodGroup.includes(bg);
                            setFilters({
                              ...filters, 
                              bloodGroup: active ? filters.bloodGroup.filter(x => x !== bg) : [...filters.bloodGroup, bg]
                            });
                          }}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center text-[10px] font-black uppercase tracking-widest transition-all border ${
                            filters.bloodGroup.includes(bg) ? 'bg-medical-primary border-medical-primary text-white shadow-md' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-medical-accent/30'
                          }`}
                        >
                          {bg}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      {t.listView === "عرض القائمة" ? "الفئة العمرية" : "Age Range"}
                    </label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="number" 
                        value={filters.ageFrom}
                        onChange={e => setFilters({...filters, ageFrom: e.target.value})}
                        placeholder={t.listView === "عرض القائمة" ? "من" : "From"}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-black shadow-inner focus:ring-2 focus:ring-medical-accent outline-none"
                      />
                      <input 
                        type="number" 
                        value={filters.ageTo}
                        onChange={e => setFilters({...filters, ageTo: e.target.value})}
                        placeholder={t.listView === "عرض القائمة" ? "إلى" : "To"}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-black shadow-inner focus:ring-2 focus:ring-medical-accent outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      {t.currentMedications || "Medications"}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {['All', '0-2', '3-4', '5+'].map(m => {
                        let labelVal = m;
                        if (m === 'All') labelVal = t.listView === "عرض القائمة" ? "الكل" : "All";
                        return (
                          <button 
                            key={m}
                            onClick={() => setFilters({...filters, medCount: m as any})}
                            className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                              filters.medCount === m ? 'bg-medical-primary border-medical-primary text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-medical-accent'
                            }`}
                          >
                            {labelVal}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-50 dark:border-slate-700">
                  <button 
                    onClick={clearFilters}
                    className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-red-500 transition-colors"
                  >
                    {t.clearAll || "Clear All"}
                  </button>
                  <button 
                    onClick={() => setShowFilters(false)}
                    className="px-8 py-3 bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all"
                  >
                    {t.applyFilters || "Apply Filters"}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        {view === 'list' ? (
          <motion.div 
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left rtl:text-right border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700">
                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left rtl:text-right">{t.listView === "عرض القائمة" ? "الصورة" : "Avatar"}</th>
                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left rtl:text-right">{t.fullname || "Name"}</th>
                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left rtl:text-right">{t.mrn || "MRN"}</th>
                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{t.ageGender || "Age/G"}</th>
                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{t.bloodType || "Blood"}</th>
                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left rtl:text-right">{t.diagnosis || "Diagnosis"}</th>
                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{t.listView === "عرض القائمة" ? "الأدوية" : "Meds"}</th>
                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left rtl:text-right">{t.status || "Status"}</th>
                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{t.lastVisit || "Last Visit"}</th>
                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right rtl:text-left">{t.listView === "عرض القائمة" ? "الإجراءات" : "Actions"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
                  {filteredPatients.length > 0 ? (
                    filteredPatients.map(patient => {
                      const badge = getStatusBadge(patient.status);
                      let statusLabel = patient.status;
                      if (patient.status === PatientStatus.ACTIVE) statusLabel = t.active || "Active";
                      else if (patient.status === PatientStatus.REVIEW) statusLabel = t.review || "Review";
                      else if (patient.status === PatientStatus.CRITICAL) statusLabel = t.critical || "Critical";
                      else if (patient.status === PatientStatus.STABLE) statusLabel = t.stable || "Stable";

                      return (
                        <tr 
                          key={patient.id} 
                          onClick={() => onPatientClick(patient.id)}
                          className="hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors group"
                        >
                          <td className="p-6">
                            <div className="w-10 h-10 rounded-xl bg-medical-light/20 text-medical-primary flex items-center justify-center font-black text-xs border border-medical-light">
                              {patient.name.split(' ').map(n => n[0]).join('')}
                            </div>
                          </td>
                          <td className="p-6 font-black text-slate-800 dark:text-slate-100 text-sm group-hover:text-medical-primary transition-colors truncate max-w-[150px] text-left rtl:text-right">{patient.name}</td>
                          <td className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left rtl:text-right">{patient.mrn}</td>
                          <td className="p-6 text-xs font-bold text-slate-600 dark:text-slate-300 text-center">{patient.age}/{patient.gender === 'M' ? (t.male || 'M') : (t.female || 'F')}</td>
                          <td className="p-6 text-center">
                            <span className="text-[10px] font-black text-slate-400 bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded border border-slate-100 dark:border-slate-700">{patient.bloodType}</span>
                          </td>
                          <td className="p-6 text-left rtl:text-right">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate max-w-[150px]">{patient.diagnosis[0].name}</span>
                              <span className="text-[9px] font-black text-medical-primary uppercase tracking-widest">({patient.diagnosis[0].code})</span>
                            </div>
                          </td>
                          <td className="p-6 text-center">
                            <div className="flex items-center justify-center gap-1.5 text-slate-500">
                              <Pill size={12}/>
                              <span className={`text-xs font-black ${patient.medications.length >= 5 ? 'text-red-500' : ''}`}>{patient.medications.length}</span>
                            </div>
                          </td>
                          <td className="p-6 text-left rtl:text-right">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${badge.color}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                              {statusLabel}
                            </span>
                          </td>
                          <td className="p-6 text-xs font-bold text-slate-500 text-center">10/05/26</td>
                          <td className="p-6 text-right rtl:text-left">
                            <div className="flex items-center justify-end gap-3 rtl:justify-start">
                              <button 
                                onClick={(e) => { e.stopPropagation(); setDeleteConfirmation({ show: true, id: patient.id, name: patient.name, mrn: patient.mrn }); }}
                                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors cursor-pointer"
                                title="Delete Record"
                              >
                                <Trash2 size={16} />
                              </button>
                              <button className="text-medical-primary text-[10px] font-black uppercase tracking-widest hover:underline flex items-center gap-1">
                                {t.listView === "عرض القائمة" ? "عرض" : "View"} <ChevronRight size={14} className="rtl:rotate-180" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={10} className="p-20 text-center">
                        <div className="space-y-3">
                          <Users size={48} className="mx-auto text-slate-200" />
                          <p className="text-sm font-black text-slate-400 uppercase tracking-widest">{t.listView === "عرض القائمة" ? "لم يتم العثور على مرضى يطابقون تصنيفاتك" : "No patients found matching your filters"}</p>
                          <button onClick={clearFilters} className="text-medical-primary font-bold text-xs hover:underline uppercase tracking-widest">{t.listView === "عرض القائمة" ? "مسح كل التصنيفات" : "Clear all filters"}</button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="board"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            {filteredPatients.length > 0 ? (
              filteredPatients.map(patient => {
                const badge = getStatusBadge(patient.status);
                let statusLabel = patient.status;
                if (patient.status === PatientStatus.ACTIVE) statusLabel = t.active || "Active";
                else if (patient.status === PatientStatus.REVIEW) statusLabel = t.review || "Review";
                else if (patient.status === PatientStatus.CRITICAL) statusLabel = t.critical || "Critical";
                else if (patient.status === PatientStatus.STABLE) statusLabel = t.stable || "Stable";

                return (
                    <motion.div
                      key={patient.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onClick={() => onPatientClick(patient.id)}
                      className="group bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 hover:border-medical-accent/30 transition-all cursor-pointer relative overflow-hidden text-left rtl:text-right"
                    >
                      <button 
                         onClick={(e) => { e.stopPropagation(); setDeleteConfirmation({ show: true, id: patient.id, name: patient.name, mrn: patient.mrn }); }}
                         className="absolute top-4 right-4 p-2 text-red-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all opacity-0 group-hover:opacity-100 cursor-pointer z-10"
                         title="Delete Patient"
                      >
                        <Trash2 size={16} />
                      </button>
                      <div className="flex items-start gap-4 mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-medical-light/10 text-medical-primary flex items-center justify-center font-black text-2xl border border-medical-light group-hover:bg-medical-primary group-hover:text-white transition-all duration-300">
                        {patient.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 truncate tracking-tight group-hover:text-medical-primary transition-colors uppercase text-left rtl:text-right">{patient.name}</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 text-left rtl:text-right">{t.mrn || "MRN"}: {patient.mrn}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-xs font-bold text-slate-500 bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-700 justify-start">
                         <span className="w-2 h-2 rounded-full bg-medical-accent"></span>
                         {patient.age}{t.listView === "عرض القائمة" ? " سنة" : "Y"} • {patient.gender === 'M' ? (t.male || 'Male') : (t.female || 'Female')} • {patient.bloodType}
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="px-3 py-1.5 bg-medical-light/10 text-medical-primary rounded-xl text-[10px] font-black uppercase tracking-widest truncate max-w-[200px]">
                            {patient.diagnosis[0].name} ({patient.diagnosis[0].code})
                          </span>
                        </div>
                        <div className="flex items-center justify-between px-1">
                          <div className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest ${patient.medications.length >= 5 ? 'text-red-500' : 'text-slate-400'}`}>
                            <Pill size={14}/>
                            {patient.medications.length} {t.listView === "عرض القائمة" ? "أدوية" : "Medications"}
                          </div>
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${badge.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span> {statusLabel}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-50 dark:border-slate-700 flex items-center justify-between">
                      <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest italic">{t.listView === "عرض القائمة" ? "الأخير: 10/05/2026" : "Last: 10/05/2026"}</span>
                      <button className="flex items-center gap-1 text-[10px] font-black text-medical-primary uppercase tracking-widest group-hover:translate-x-1 transition-transform">
                        {t.openProfile || "View Profile"} <ChevronRight size={14} className="rtl:rotate-180" />
                      </button>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="col-span-full p-20 text-center">
                 <Users size={48} className="mx-auto text-slate-200 mb-4" />
                 <p className="text-sm font-black text-slate-400 uppercase tracking-widest">{t.listView === "عرض القائمة" ? "لم يتم العثور على مرضى يطابقون تصنيفاتك" : "No patients found matching your filters"}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row items-center justify-between bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm gap-4">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {t.listView === "عرض القائمة" ? (
            <span>عرض <span className="text-slate-800 dark:text-slate-100">1-{Math.min(filteredPatients.length, 10)}</span> من <span className="text-slate-800 dark:text-slate-100">{filteredPatients.length}</span> من المرضى</span>
          ) : (
            <span>Showing <span className="text-slate-800 dark:text-slate-100">1-{Math.min(filteredPatients.length, 10)}</span> of <span className="text-slate-800 dark:text-slate-100">{filteredPatients.length}</span> patients</span>
          )}
        </p>
        <div className="flex items-center gap-2">
          <button className="p-2 text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl disabled:opacity-30" disabled>
            <ChevronLeft size={20} className="rtl:rotate-180" />
          </button>
          <div className="flex items-center bg-slate-50 dark:bg-slate-900 rounded-xl p-1">
            <button className="w-8 h-8 flex items-center justify-center text-xs font-black text-white bg-medical-primary rounded-xl shadow-lg">1</button>
          </div>
          <button className="p-2 text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl disabled:opacity-30" disabled>
            <ChevronRight size={20} className="rtl:rotate-180" />
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmation.show && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-8 text-left rtl:text-right"
            >
              <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-4">{t.deletePatientRecord || "Delete Patient Record"}</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-8">
                {t.listView === "عرض القائمة" ? (
                  <span>هل أنت متأكد من رغبتك في حذف سجل المريض <span className="font-bold text-slate-800 dark:text-slate-100">{deleteConfirmation.name}</span> (رقم الملف: {deleteConfirmation.mrn})؟ لا يمكن التراجع عن هذا الإجراء وسيتم مسح جميع السجلات الطبية والأدوية والبيانات بصفة دائمة.</span>
                ) : (
                  <span>Are you sure you want to delete <span className="font-bold text-slate-800 dark:text-slate-100">{deleteConfirmation.name}</span> (MRN: {deleteConfirmation.mrn})? This action cannot be undone. All medical records, history, medications, and clinical data will be permanently removed.</span>
                )}
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={handleDeletePatient}
                  className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-red-600/20"
                >
                  {t.deletePatientBtn || "DELETE PATIENT"}
                </button>
                <button 
                  onClick={() => {
                    console.log('DELETE PATIENT CANCEL CLICKED');
                    setDeleteConfirmation({ ...deleteConfirmation, show: false });
                  }}
                  className="flex-1 px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-600 transition-all"
                >
                  {t.cancelBtn || "CANCEL"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[110] px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 border ${
              toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <span className="text-sm font-black uppercase tracking-widest">{toast.message}</span>
            <button onClick={() => setToast(null)} className="p-1 hover:bg-black/5 rounded-lg transition-colors">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
