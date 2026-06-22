import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Key, 
  Sparkles, 
  User, 
  Activity, 
  Trash2, 
  Copy, 
  ChevronDown, 
  Settings, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Cpu, 
  Maximize2, 
  AlertCircle,
  Stethoscope,
  Bot,
  Info,
  Check,
  Eye,
  EyeOff,
  Plus,
  MessageSquare,
  Edit2,
  Menu
} from 'lucide-react';
import { Patient } from '../types';

interface ExplanationProps {
  t: any;
  language: 'en' | 'ar';
  selectedPatientId?: string | null;
  patients: Patient[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

const LOCAL_STRINGS: Record<'en' | 'ar', Record<string, string>> = {
  en: {
    activateTitle: "Activate Clinical Assistant",
    activateSubtitle: "Enter your API Key to activate the Clinical Explanation Assistant and unlock instant medical reasoning, differential diagnosis guidance, and drug mechanism lookup.",
    apiKeyLabel: "Clinical Assistant API Key",
    apiKeyPlaceholder: "Paste your API key (e.g., AIzaSy...)",
    saveBtn: "Activate Module",
    editApiKey: "Update API Key",
    apiKeySavedToast: "API Key saved successfully!",
    apiKeyClearedToast: "API Key cleared. Feature deactivated.",
    contextTitle: "Active Patient Profile Selector",
    noPatientContext: "(No patient selected — providing general answers)",
    selectPatientLabel: "Grounded Patient File",
    clearContext: "Clear File",
    chatPromptPlaceholder: "Ask a medical explanation question...",
    clearConversation: "Clear Chat History",
    copySuccess: "Copied explanation to clipboard!",
    thinking: "ICDSS Assistant is analyzing...",
    invalidKeyError: "Invalid API Key. Please verify your API key and try again.",
    rateLimitError: "Rate limit reached or quota exceeded. Please wait a moment and try again.",
    generalError: "Could not connect to the Clinical Reasoning Service. Please check your network context or key permissions.",
    suggestedPrompts: "Clinical Quick Actions",
    whyDiagnosis: "Explain why this diagnosis was suggested",
    explainMed: "Explain this medication recommendation",
    saferAlternatives: "What are safer medication alternatives?",
    explainInteraction: "Explain potential drug interactions",
    monitoringRequired: "What clinical monitoring is required?",
    risksToConsider: "What risks should be considered?",
    explainIcd10: "Explain this ICD-10 diagnosis",
    assistantSubtitle: "Intelligent decision support for internal medicine physicians",
    assistantGreeting: "Hello Dr. Ahmed. I am your ICDSS Clinical Explanation Assistant, powered by clinical reasoning models. You can ask me diagnostic questions, evaluate medication alternatives, explain complex clinical interactions, or interpret labs. How can I assist you today?",
    assistantGreetingWithPatient: "Hello Dr. Ahmed. I have loaded patient **{patientName}** (MRN: **{mrn}**). You can select any clinical quick action below or ask me customized clinical questions. I will automatically ground my differential diagnostics and treatment rationales in this patient's clinical file.",
    icd10Symbol: "ICD-10",
    medHistoryHeading: "Longitudinal History",
    labResultsHeading: "Labs & Bio-Markers",
    clinicalReasoningTitle: "Diagnostic Grounding Model",
    promptContextInjected: "Patient clinical case file is active and grounding all responses.",
    patientCaseStats: "Vitals: {temp}°C • BP {bp} • HR {hr} bpm • O2 {o2}%",
    apiStatusTitle: "Assistant Live API Status",
    activeStatus: "Operational",
    inactiveStatus: "Key Required",
    changeKeyBtn: "Manage Key",
    noPatientSelectedText: "No specific patient case is active. Answers will remain general to medical standards.",
    clearActivePatient: "Select None (General Scope)",
    activePatientLabelShort: "Patient:",
    headerHeading: "Clinical Reasoning Assistant",
    newChatBtn: "New Reasoning Chat",
    conversationsTitle: "Clinical History",
    renameChatPrompt: "Rename chat title:",
    deleteChatTooltip: "Delete chat",
    noHistory: "No saved chats"
  },
  ar: {
    activateTitle: "تنشيط المساعد السريري",
    activateSubtitle: "أدخل مفتاح التفعيل (API Key) لتنشيط مساعد الشرح السريري وفك آليات التفكير الطبي التشخيصي، والتشخيص التفريقي، والمراجعات الدوائية الفورية.",
    apiKeyLabel: "مفتاح التفسير السريري (API Key)",
    apiKeyPlaceholder: "أدخل مفتاح الربط السري الخاص بك (مثل AIzaSy...)",
    saveBtn: "تنشيط الوحدة",
    editApiKey: "تحديث مفتاح API",
    apiKeySavedToast: "تم حفظ مفتاح API بنجاح!",
    apiKeyClearedToast: "تم مسح مفتاح السري للواجهة. تم تعطيل الميزة.",
    contextTitle: "محدد ملف المريض النشط",
    noPatientContext: "(لم يتم تحديد مريض — تقديم إجابات طبية عامة)",
    selectPatientLabel: "ملف المريض المرجعي",
    clearContext: "إلغاء الملف",
    chatPromptPlaceholder: "اطرح سؤالاً تفسيرياً سريرياً...",
    clearConversation: "مسح سجل الدردشة",
    copySuccess: "تم نسخ الشرح السريري إلى الحافظة!",
    thinking: "يقوم مساعد ICDSS بتحليل البيانات للتشخيص...",
    invalidKeyError: "مفتاح الربط غير صالح. يرجى التحقق من مفتاح التفعيل والمحاولة مجدداً.",
    rateLimitError: "تم تجاوز حد الحصة أو النطاق في ثوانٍ. يرجى الانتظار ثم المحاولة ثانية.",
    generalError: "تعذر الاتصال بخدمة التفسير السريري المتقدمة. يرجى التحقق من اتصال الشبكة أو صلاحيات المفتاح.",
    suggestedPrompts: "إجراءات سريرية سريعة",
    whyDiagnosis: "اشرح سبب اقتراح هذا التشخيص وتفصيله",
    explainMed: "اشرح دواعي هذه التوصية الطبية الحالية",
    saferAlternatives: "ما هي البدائل الدوائية المتاحة الأكثر أماناً؟",
    explainInteraction: "اشرح تفاعلات الأدوية المحتملة ومخاطرها",
    monitoringRequired: "ما هي المراقبة السريرية والمتابعة المطلوبة؟",
    risksToConsider: "ما هي المخاطر والاعتبارات الطبية التي يجب مراعاتها؟",
    explainIcd10: "اشرح تفاصيل هذا الرمز التشخيصي لـ ICD-10",
    assistantSubtitle: "دعم القرارات الذكية لأطباء الطب الباطني",
    assistantGreeting: "مرحباً دكتورة سارة. أنا مساعد التوضيح السريري السريع في ICDSS، أعمل بواسطة أنظمة التوجيه السريري. يمكنك طرح أسئلة تشخيصية، أو تقييم سلامة وتفاعلات الأدوية، أو تحليل مستويات التحاليل السريرية. كيف يمكنني مساعدتك السريرية اليوم؟",
    assistantGreetingWithPatient: "مرحباً دكتورة سارة. لقد قمت بتحميل ملف المريض **{patientName}** (رقم الملف الطبي: **{mrn}**). يمكنك اختيار أي إجراء سريري سريع أدناه أو كتابة استفساره. سأقوم تلقائياً بتوجيه كل اقتراحاتي السريرية بناءً على تاريخ وحالة المريض.",
    icd10Symbol: "التصنيف الدولي للجهات",
    medHistoryHeading: "القصة المرضية الطولية",
    labResultsHeading: "التحاليل والواسمات الحيوية",
    clinicalReasoningTitle: "تحميل نموذج التأصيل السريري",
    promptContextInjected: "ملف حالة المريض السريرية نشط ويتم توجيه جميع التحليلات والتشخيصات بناءً عليه.",
    patientCaseStats: "العلامات الحيوية: حرارة {temp}°م • ضغط {bp} • نبض {hr} • أكسجة {o2}%",
    apiStatusTitle: "حالة اتصال المساعد بـ API",
    activeStatus: "يعمل بنجاح",
    inactiveStatus: "مطلوب إدخال مفتاح",
    changeKeyBtn: "إدارة المفتاح",
    noPatientSelectedText: "لم يتم اختيار مريض نشط حالياً. ستتحرك التفسيرات الطبية وفقاً للإجراءات العامة المعتمدة.",
    clearActivePatient: "عدم تحديد مريض (تشخيص عام)",
    activePatientLabelShort: "المريض:",
    headerHeading: "مساعد التفكير السريري",
    newChatBtn: "محادثة سريرية جديدة",
    conversationsTitle: "مسودة التشخيصات السابقة",
    renameChatPrompt: "تعديل عنوان المحادثة:",
    deleteChatTooltip: "حذف المحادثة",
    noHistory: "لا توجد مسودات"
  }
};

export default function Explanation({ t: appTranslations, language, selectedPatientId, patients }: ExplanationProps) {
  const isRTL = language === 'ar';
  const strings = LOCAL_STRINGS[language] || LOCAL_STRINGS['en'];

  // Local Storage Key Management
  const [apiKey, setApiKey] = useState<string>(() => {
    const saved = localStorage.getItem('icdss_gemini_key');
    if (saved && saved.trim() && saved.trim() !== 'MY_GEMINI_API_KEY') {
      return saved.trim();
    }
    const envKey = typeof process !== 'undefined' && process.env ? (process.env.GEMINI_API_KEY || '') : '';
    if (envKey && envKey.trim() && envKey !== 'MY_GEMINI_API_KEY') {
      return envKey.trim();
    }
    return '';
  });
  const [showKeyInput, setShowKeyInput] = useState<boolean>(() => {
    const saved = localStorage.getItem('icdss_gemini_key');
    if (saved && saved.trim() && saved.trim() !== 'MY_GEMINI_API_KEY') {
      return false;
    }
    const envKey = typeof process !== 'undefined' && process.env ? (process.env.GEMINI_API_KEY || '') : '';
    if (envKey && envKey.trim() && envKey !== 'MY_GEMINI_API_KEY') {
      return false;
    }
    return true;
  });
  const [tempKey, setTempKey] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Patient Selection Context
  const [activePatientId, setActivePatientId] = useState<string>(() => {
    try {
      const local = localStorage.getItem('icdss_explanation_selected_patient_id');
      if (local && Array.isArray(patients) && patients.some(p => p && p.id === local)) return local;
      if (selectedPatientId && Array.isArray(patients) && patients.some(p => p && p.id === selectedPatientId)) return selectedPatientId;
    } catch (e) {
      console.error("Defensive error in static activePatientId hook:", e);
    }
    return '';
  });

  const activePatient = useMemo(() => {
    if (!Array.isArray(patients)) return null;
    return patients.find(p => p && p.id === activePatientId) || null;
  }, [activePatientId, patients]);

  // Sync state & Local Storage on selection change
  useEffect(() => {
    try {
      if (activePatientId) {
        localStorage.setItem('icdss_explanation_selected_patient_id', activePatientId);
      } else {
        localStorage.removeItem('icdss_explanation_selected_patient_id');
      }
    } catch (e) {
      console.error("Failed to sync selection to localStorage:", e);
    }
  }, [activePatientId]);

  // Sync with prop from standard header/sidebar context selection
  useEffect(() => {
    try {
      if (selectedPatientId && Array.isArray(patients) && patients.some(p => p && p.id === selectedPatientId)) {
        setActivePatientId(selectedPatientId);
      }
    } catch (e) {
      console.error("Failed to sync selectedPatientId prop:", e);
    }
  }, [selectedPatientId, patients]);

  // Handle active patient warnings defensively
  useEffect(() => {
    try {
      if (!activePatient) {
        setPatientWarning(null);
        return;
      }
      const missingFields: string[] = [];
      if (!activePatient.name) missingFields.push("Name");
      if (!activePatient.mrn) missingFields.push("MRN");
      if (activePatient.age === undefined || activePatient.age === null) missingFields.push("Age");
      if (!activePatient.gender) missingFields.push("Gender");
      if (!Array.isArray(activePatient.diagnosis) || activePatient.diagnosis.length === 0) missingFields.push("Diagnoses");
      if (!Array.isArray(activePatient.medications) || activePatient.medications.length === 0) missingFields.push("Medications");
      if (!Array.isArray(activePatient.allergies) || activePatient.allergies.length === 0) missingFields.push("Allergies");
      if (!Array.isArray(activePatient.vitals) || activePatient.vitals.length === 0) missingFields.push("Vitals");

      if (missingFields.length > 0) {
        setPatientWarning(`Warning: Patient profile data is partially incomplete (missing: ${missingFields.join(', ')}). Safe fallbacks are active.`);
      } else {
        setPatientWarning(null);
      }
    } catch (e) {
      console.error("Defensive check failed inside activePatient warning hook:", e);
      setPatientWarning("Warning: Patient profile data could not be validated safely.");
    }
  }, [activePatient]);

  // Chat Configuration & History Management
  interface Conversation {
    id: string;
    title: string;
    timestamp: string;
    messages: ChatMessage[];
  }

  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const cached = localStorage.getItem('icdss_explanation_conversations');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error("Failed to parse conversations:", e);
    }

    // Fallback migration: migrate existing message log
    try {
      const existingChat = localStorage.getItem('icdss_explanation_chat');
      const oldMessages = existingChat ? JSON.parse(existingChat) : [];
      if (Array.isArray(oldMessages) && oldMessages.length > 0) {
        return [{
          id: 'conv-default',
          title: language === 'ar' ? 'المحادثة المؤرشفة' : 'Archived Conversation',
          timestamp: new Date().toISOString(),
          messages: oldMessages
        }];
      }
    } catch (e) {
      console.error("Migration fallback failed:", e);
    }

    return [{
      id: `conv-${Date.now()}`,
      title: language === 'ar' ? 'محادثة جديدة' : 'New Conversation',
      timestamp: new Date().toISOString(),
      messages: []
    }];
  });

  const [activeConversationId, setActiveConversationId] = useState<string>(() => {
    try {
      const lastActive = localStorage.getItem('icdss_active_conversation_id');
      if (lastActive && conversations.some(c => c.id === lastActive)) return lastActive;
    } catch (e) {}
    return conversations[0]?.id || '';
  });

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  const [editingConvId, setEditingConvId] = useState<string | null>(null);
  const [editingTitleVal, setEditingTitleVal] = useState<string>('');
  const [showSidebar, setShowSidebar] = useState<boolean>(true);

  // Load messages whenever activeConversationId changes
  useEffect(() => {
    const active = conversations.find(c => c.id === activeConversationId);
    if (active) {
      setMessages(active.messages || []);
    } else if (conversations.length > 0) {
      setActiveConversationId(conversations[0].id);
    }
  }, [activeConversationId]);

  // Synchronize 'messages' updates back to conversations list
  useEffect(() => {
    if (!activeConversationId) return;
    
    setConversations(prev => {
      const updated = prev.map(c => {
        if (c.id === activeConversationId) {
          let newTitle = c.title;
          const isDefault = c.title === 'New Conversation' || c.title === 'محادثة جديدة' || c.title === 'Archived Conversation' || c.title === 'المحادثة المؤرشفة';
          if (isDefault) {
            const firstUserMsg = messages.find(m => m.sender === 'user');
            if (firstUserMsg) {
              newTitle = firstUserMsg.text.slice(0, 25) + (firstUserMsg.text.length > 25 ? '...' : '');
            }
          }
          return {
            ...c,
            title: newTitle,
            messages: messages,
            timestamp: new Date().toISOString()
          };
        }
        return c;
      });

      // Save to localStorage
      try {
        localStorage.setItem('icdss_explanation_conversations', JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to save conversations to local storage:", e);
      }
      return updated;
    });

    // Mirror current active messages to original fallback key to keep standard components synced
    try {
      localStorage.setItem('icdss_explanation_chat', JSON.stringify(messages));
      localStorage.setItem('icdss_active_conversation_id', activeConversationId);
    } catch (e) {
      console.error("Failed to save mirrored keys:", e);
    }

    scrollToBottom();
  }, [messages, activeConversationId]);

  const [userInput, setUserInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [patientWarning, setPatientWarning] = useState<string | null>(null);
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  };

  // Helper to construct a grounding patient transcript
  const getPatientContextText = (patient: Patient | null) => {
    try {
      if (!patient) return '';
      
      const labs = Array.isArray(patient.medicalHistory) ? patient.medicalHistory : []; // Check clinical codes or custom diagnostic maps
      
      const vitalsArray = Array.isArray(patient.vitals) ? patient.vitals : [];
      const labsText = vitalsArray.map(v => {
        if (!v) return 'No vitals';
        const label = v.label || 'Vitals';
        const val = v.value !== undefined && v.value !== null ? v.value : '';
        const unit = v.unit !== undefined && v.unit !== null ? v.unit : '';
        const status = v.status || '';
        return `${label}: ${val}${unit}${status ? ` (${status})` : ''}`;
      }).join(', ') || 'No documented vitals';
      
      const allergiesArray = Array.isArray(patient.allergies) ? patient.allergies : [];
      const allergies = allergiesArray.map(a => a ? String(a) : '').filter(Boolean).join(', ') || 'No known allergies';
      
      const medsArray = Array.isArray(patient.medications) ? patient.medications : [];
      const meds = medsArray.map(m => {
        if (!m) return 'Unknown Medication';
        const mName = m.name || 'Not available';
        const mDosage = m.dosage || 'Not available';
        const mFreq = m.frequency || 'Not available';
        return `${mName} (${mDosage} - ${mFreq})`;
      }).join(', ') || 'No active medications';
      
      const diagnosesArray = Array.isArray(patient.diagnosis) ? patient.diagnosis : [];
      const diagnoses = diagnosesArray.map(d => {
        if (!d) return 'Not available';
        if (typeof d === 'string') return d;
        const code = d.code || '';
        const name = d.name || d.label || 'Not available';
        return `${code ? `[${code}] ` : ''}${name}`;
      }).join(', ') || 'No recorded active diagnoses';

      const historyArray = Array.isArray(patient.history) ? patient.history : [];
      const history = historyArray.map(h => {
        if (!h) return 'Not available';
        const date = h.date || 'Not available';
        const diagnosis = h.diagnosis || 'Not available';
        const icd10 = h.icd10 || 'Not available';
        const sxArr = Array.isArray(h.symptoms) ? h.symptoms : [];
        const symptoms = sxArr.filter(Boolean).join('/') || 'Not available';
        const notes = h.notes || 'Not available';
        return `Date: ${date}, Diagnosed: ${diagnosis} [${icd10}], Symptoms: ${symptoms}, Notes: ${notes}`;
      }).join('; ') || 'No documented dynamic histories';

      const patientName = patient.name || 'Not available';
      const patientAge = patient.age !== undefined && patient.age !== null ? `${patient.age} years old` : 'Not available';
      let patientGender = 'Other';
      if (patient.gender === 'M' || (patient.gender as any) === 'Male') {
        patientGender = 'Male';
      } else if (patient.gender === 'F' || (patient.gender as any) === 'Female') {
        patientGender = 'Female';
      } else if (patient.gender) {
        patientGender = String(patient.gender);
      }
      const bloodType = patient.bloodType || 'Unavailable';

      return `
[PATIENT CLINICAL FILE CONTEXT]
- Patient NAME: ${patientName}
- Age: ${patientAge}
- Sex Assigned At Birth: ${patientGender}
- Blood Group: ${bloodType}
- Vital Readings: ${labsText}
- Primary & Active Diagnoses: ${diagnoses}
- Longitudinal Active Allergies: ${allergies}
- Active Medication List: ${meds}
- Historic Case Log: ${history}
`;
    } catch (e) {
      console.error("Defensive exception caught generating patient context transcription:", e);
      return '';
    }
  };

  // Initialize Greeting dynamically
  const initialGreeting = useMemo(() => {
    let rawText = '';
    try {
      if (activePatient) {
        rawText = (strings.assistantGreetingWithPatient || '')
          .replace('{patientName}', activePatient.name || 'Not available')
          .replace('{mrn}', activePatient.mrn || 'Not available');
      } else {
        rawText = strings.assistantGreeting || 'Hello. How can I assist you today?';
      }
    } catch (e) {
      console.error("Failed to construct greeting:", e);
      rawText = strings.assistantGreeting || 'Hello. How can I assist you today?';
    }

    return {
      id: 'welcome-message',
      sender: 'assistant' as const,
      text: rawText,
      timestamp: new Date().toISOString()
    };
  }, [activePatient, language]);

  // Actual list of messages rendered, incorporating initial welcome if empty
  const activeDialog = useMemo(() => {
    if (messages.length === 0) {
      return [initialGreeting];
    }
    return messages;
  }, [messages, initialGreeting]);

  // Conversation list controls
  const handleNewChat = () => {
    const newId = `conv-${Date.now()}`;
    const newConv: Conversation = {
      id: newId,
      title: language === 'ar' ? 'محادثة جديدة' : 'New Conversation',
      timestamp: new Date().toISOString(),
      messages: []
    };
    setConversations(prev => [newConv, ...prev]);
    setActiveConversationId(newId);
    setErrorBanner(null);
  };

  const handleDeleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (conversations.length <= 1) {
      // Keep at least one conversation
      const freshId = `conv-${Date.now()}`;
      const freshConv: Conversation = {
        id: freshId,
        title: language === 'ar' ? 'محادثة جديدة' : 'New Conversation',
        timestamp: new Date().toISOString(),
        messages: []
      };
      setConversations([freshConv]);
      setActiveConversationId(freshId);
      return;
    }

    const filtered = conversations.filter(c => c.id !== id);
    setConversations(filtered);
    if (activeConversationId === id) {
      setActiveConversationId(filtered[0]?.id || '');
    }
  };

  const startEditing = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingConvId(id);
    setEditingTitleVal(currentTitle);
  };

  const saveEditing = (id: string) => {
    if (!editingTitleVal.trim()) {
      setEditingConvId(null);
      return;
    }
    setConversations(prev => prev.map(c => c.id === id ? { ...c, title: editingTitleVal.trim() } : c));
    setEditingConvId(null);
  };

  // Handle Save API key
  const handleSaveAPIKey = () => {
    const cleaned = tempKey.trim();
    if (!cleaned) return;
    localStorage.setItem('icdss_gemini_key', cleaned);
    setApiKey(cleaned);
    setShowKeyInput(false);
    setTempKey('');
    setErrorBanner(null);
  };

  // Clear API key
  const handleClearAPIKey = () => {
    localStorage.removeItem('icdss_gemini_key');
    setApiKey('');
    setShowKeyInput(true);
    setErrorBanner(null);
  };

  // Send a message to Gemini API
  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = (customPrompt || userInput).trim();
    if (!textToSend || isLoading) return;

    if (!apiKey) {
      setErrorBanner(strings.invalidKeyError);
      return;
    }

    const newUserMessage: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newUserMessage]);
    if (!customPrompt) {
      setUserInput('');
    }
    setIsLoading(true);
    setErrorBanner(null);

    try {
      // 1. VERIFY REQUEST FORMAT & API KEY PRESENCE
      console.log("DEBUG: Verifying API key presence...");
      if (!apiKey) {
        throw new Error("API Key is missing or empty.");
      }
      console.log("DEBUG: API key is present (length: " + apiKey.length + ")");

      const endpointUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-latest:generateContent?key=${apiKey}`;
      const requestHeaders = {
        'Content-Type': 'application/json'
      };

      // 3. ACTUAL REQUEST FOR USER COMPILATION
      let patientDataText = '';
      if (activePatient) {
        patientDataText = getPatientContextText(activePatient);
      }

      const systemPrompt = `You are ICDSS Clinical Explanation Assistant.
You support Internal Medicine physicians.

Provide:
- Diagnostic explanations
- Clinical reasoning
- Differential diagnosis guidance
- Medication explanations
- Drug interaction explanations
- Patient-specific recommendations

Always explain WHY.
Use professional clinical language.
Do not provide unrelated non-medical content.
If patient data is available, incorporate it into your reasoning.

${patientDataText ? `Below is the active grounded files of the patient we are examining together. Use it as primary medical truth for reasoning about patient-specific queries.\n${patientDataText}` : "No specific patient case is active. Provide standard guidelines context."}
`;

      const historyToFormat = messages.filter(m => m.id !== 'welcome-message');
      let conversationContext = '';
      if (historyToFormat.length > 0) {
        conversationContext = "\n\nHere is the history of our conversation:\n" + historyToFormat.map(msg => {
          return `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.text}`;
        }).join('\n') + "\n";
      }

      const userMessageText = textToSend;
      const combinedPrompt = systemPrompt + conversationContext + "\n\nUser: " + userMessageText;

      const mainRequestBody = {
        contents: [
          {
            parts: [
              {
                text: combinedPrompt
              }
            ]
          }
        ]
      };

      console.log("DEBUG: Verifying main request format...");
      console.log("DEBUG: Endpoint URL:", endpointUrl);
      console.log("DEBUG: Headers:", JSON.stringify(requestHeaders));
      console.log("DEBUG: Body length:", JSON.stringify(mainRequestBody).length);

      const res = await fetch(endpointUrl, {
        method: 'POST',
        headers: requestHeaders,
        body: JSON.stringify(mainRequestBody)
      });

      console.log("DEBUG: Main response status:", res.status, res.statusText);

      if (!res.ok) {
        let errorDetail = `HTTP ${res.status}`;
        try {
          const rawPayload = await res.text();
          console.error("DEBUG: Main non-ok Raw Payload:", rawPayload);
          try {
            const parsedPayload = JSON.parse(rawPayload);
            errorDetail = parsedPayload?.error?.message || parsedPayload?.message || rawPayload;
          } catch {
            errorDetail = rawPayload;
          }
        } catch (readErr) {
          console.error("DEBUG: Failed to read raw main response payload:", readErr);
        }
        throw new Error(errorDetail);
      }

      const rawPayloadText = await res.text();
      console.log("DEBUG: Main raw successful payload:", rawPayloadText);

      let rawData;
      try {
        rawData = JSON.parse(rawPayloadText);
      } catch (parseErr) {
        throw new Error("Failed to parse response as JSON: " + rawPayloadText);
      }

      console.log("DEBUG: Verifying response structure...");
      const answerText = rawData.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!answerText) {
        console.error("DEBUG: Invalid or empty response structure:", JSON.stringify(rawData));
        throw new Error('API returned an empty response or unexpected structure. Please verify key rules.');
      }

      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}-assistant`,
        sender: 'assistant',
        text: answerText,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);

    } catch (err: any) {
      console.error('Explanation Assistant connection error:', err);
      setErrorBanner(err.message || strings.generalError);
    } finally {
      setIsLoading(false);
      setTimeout(scrollToBottom, 50);
    }
  };

  // Keyboard layout trigger
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setErrorBanner(null);
  };

  const copyToClipboard = (messageId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(messageId);
    setTimeout(() => setCopiedMessageId(null), 2500);
  };

  // Parse custom styled text inside assistant bubble
  const parseClinicalMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split('\n');
    
    return lines.map((line, idx) => {
      let content = line;
      
      // Secondary header tags
      if (content.startsWith('### ')) {
        return (
          <h4 key={idx} className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-3 mb-1 font-sans">
            {renderInlineMarkdown(content.slice(4))}
          </h4>
        );
      }
      if (content.startsWith('## ')) {
        return (
          <h3 key={idx} className="text-base font-black text-[#1a6b6b] dark:text-teal-400 mt-4 mb-2 font-sans border-b border-teal-50/50 pb-0.5">
            {renderInlineMarkdown(content.slice(3))}
          </h3>
        );
      }
      if (content.startsWith('# ')) {
        return (
          <h2 key={idx} className="text-lg font-black text-slate-900 dark:text-white mt-5 mb-3 font-sans">
            {renderInlineMarkdown(content.slice(2))}
          </h2>
        );
      }
      
      // Inline blockquote
      if (content.startsWith('> ')) {
        return (
          <blockquote key={idx} className="border-l-4 border-teal-500 pl-3 py-1 my-2 text-slate-600 dark:text-slate-350 bg-slate-50 dark:bg-slate-900 rounded-r-lg italic text-sm">
            {renderInlineMarkdown(content.slice(2))}
          </blockquote>
        );
      }

      // Check bullet list indicators
      if (content.trim().startsWith('- ') || content.trim().startsWith('* ')) {
        const sliced = content.trim().startsWith('- ') ? content.trim().slice(2) : content.trim().slice(2);
        return (
          <div key={idx} className="flex items-start gap-2 ml-4 my-1 text-sm leading-relaxed text-slate-755 dark:text-slate-300">
            <span className="text-teal-500 mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-teal-500" />
            <span className="flex-1 font-sans">{renderInlineMarkdown(sliced)}</span>
          </div>
        );
      }
      
      // Space separation
      if (content.trim() === '') {
        return <div key={idx} className="h-1.5" />;
      }
      
      return (
        <p key={idx} className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 my-1 font-sans">
          {renderInlineMarkdown(content)}
        </p>
      );
    });
  };

  const renderInlineMarkdown = (text: string) => {
    const parts = [];
    let currentWord = '';
    let i = 0;
    
    while (i < text.length) {
      if (text.startsWith('**', i)) {
        if (currentWord) {
          parts.push(<span key={i + '_txt'}>{currentWord}</span>);
          currentWord = '';
        }
        const closingIndex = text.indexOf('**', i + 2);
        if (closingIndex !== -1) {
          const boldText = text.slice(i + 2, closingIndex);
          parts.push(<strong key={i + '_bold'} className="font-bold text-slate-900 dark:text-white">{boldText}</strong>);
          i = closingIndex + 2;
        } else {
          currentWord += '**';
          i += 2;
        }
      } else if (text[i] === '`') {
        if (currentWord) {
          parts.push(<span key={i + '_txt'}>{currentWord}</span>);
          currentWord = '';
        }
        const closingIndex = text.indexOf('`', i + 1);
        if (closingIndex !== -1) {
          const codeText = text.slice(i + 1, closingIndex);
          parts.push(
            <code key={i + '_code'} className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-teal-600 dark:text-teal-400 font-mono text-xs rounded border border-slate-200 dark:border-slate-700">
              {codeText}
            </code>
          );
          i = closingIndex + 1;
        } else {
          currentWord += '`';
          i += 1;
        }
      } else {
        currentWord += text[i];
        i++;
      }
    }
    
    if (currentWord) {
      parts.push(<span key="end">{currentWord}</span>);
    }
    
    return parts.length > 0 ? parts : text;
  };

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
      
      {/* 1. TOP HEADER SUMMARY ROW */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm transition-all font-sans">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-teal-50 dark:bg-teal-900/30 rounded-xl flex items-center justify-center shrink-0">
            <Bot className="w-7 h-7 text-teal-600 animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              {strings.headerHeading}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 max-w-lg md:max-w-xl">
              {strings.assistantSubtitle}
            </p>
          </div>
        </div>

        {/* Status indicator context */}
        <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-900/50 px-3.5 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 shrink-0 self-stretch sm:self-auto justify-between">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${apiKey ? 'bg-teal-500' : 'bg-red-500'}`} />
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">{strings.apiStatusTitle}</p>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-300">
                {apiKey ? strings.activeStatus : strings.inactiveStatus}
              </p>
            </div>
          </div>
          {apiKey && (
            <button
              onClick={handleClearAPIKey}
              className="text-xs font-bold text-red-500 hover:text-red-650 flex items-center gap-1 hover:underline ltr:ml-4 rtl:mr-4 transition-all"
            >
              <RotateCcwIcon size={12} />
              <span>{strings.changeKeyBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. ACTIVATE CARD FOR FIRST VISIT */}
      <AnimatePresence mode="wait">
        {showKeyInput && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white dark:bg-slate-800 p-6 lg:p-8 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-md max-w-2xl mx-auto space-y-6"
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-14 h-14 bg-teal-50 dark:bg-teal-900/30 rounded-2xl flex items-center justify-center text-[#1a6b6b] dark:text-teal-400 shadow-sm border border-teal-100 dark:border-teal-900">
                <Key size={26} />
              </div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {strings.activateTitle}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
                {strings.activateSubtitle}
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-650 dark:text-slate-300 block uppercase tracking-wider">
                  {strings.apiKeyLabel}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                    placeholder={strings.apiKeyPlaceholder}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveAPIKey()}
                    className="w-full pl-3.5 pr-10 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-705 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-250 transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                onClick={handleSaveAPIKey}
                disabled={!tempKey.trim()}
                className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
                  tempKey.trim() 
                    ? 'bg-[#1a6b6b] hover:bg-[#155555] text-white' 
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 size={16} />
                <span>{strings.saveBtn}</span>
              </button>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900 rounded-xl flex items-start gap-2.5">
                <Info size={14} className="text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                <p className="text-[11px] text-amber-850 dark:text-amber-300 leading-relaxed font-sans">
                  Your API Key is kept entirely inside your own browser local storage (<code>clinical_explanation_key</code>). It matches user-level compliance protocols and is never saved, proxied, or telemetry-logged to any external server.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. WORKING PANEL (Side by Side Patient Select & Chat Area) */}
      {!showKeyInput && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* L: ACTIVE PATIENT DOSSIER CARD */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-5 transition-all">
              <div className="flex items-center gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="text-teal-600" size={18} />
                  <h2 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">{strings.contextTitle}</h2>
                </div>
                {activePatientId && (
                  <button
                    onClick={() => setActivePatientId('')}
                    className="text-[10px] font-bold text-red-500 hover:text-red-700 bg-red-50 dark:bg-red-950/30 px-2 py-1 rounded transition-colors"
                  >
                    {strings.clearContext}
                  </button>
                )}
              </div>

              {/* Patient Selector Dropdown */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">{strings.selectPatientLabel}</label>
                <div className="relative">
                  <select
                    value={activePatientId}
                    onChange={(e) => setActivePatientId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-705 text-xs rounded-xl px-3 py-2.5 pr-8 focus:outline-none focus:ring-1 focus:ring-teal-500 dark:focus:ring-teal-400 cursor-pointer appearance-none font-medium text-slate-800 dark:text-slate-250 truncate"
                  >
                    <option value="">{strings.clearActivePatient}</option>
                    {Array.isArray(patients) && patients.map(p => {
                      if (!p) return null;
                      return (
                        <option key={p.id || 'unknown'} value={p.id || ''}>
                          {p.name || 'Not available'} (MRN: {p.mrn || 'Not available'})
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* Grounded patient preview card inside dossier */}
              <AnimatePresence mode="wait">
                {activePatient ? (
                  <motion.div
                    key={activePatient.id || 'unknown'}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800 space-y-4 text-xs"
                  >
                    {patientWarning && (
                      <div className="p-2.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-xl flex items-start gap-2 text-[10px] text-amber-800 dark:text-amber-300">
                        <AlertCircle size={12} className="shrink-0 mt-0.5" />
                        <p className="font-sans leading-normal">{patientWarning}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <div>
                        <p className="font-bold text-slate-850 dark:text-slate-200 text-sm">{activePatient.name || 'Not available'}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                          MRN: {activePatient.mrn || 'Not available'} • Age: {activePatient.age !== undefined && activePatient.age !== null ? `${activePatient.age}Y` : 'Not available'} • {activePatient.gender || 'Not available'}
                        </p>
                      </div>
                      <span className="bg-teal-500/10 text-teal-600 dark:text-teal-400 font-bold px-2 py-0.5 rounded-lg text-[10px]">
                        {activePatient.bloodType || 'Not available'}
                      </span>
                    </div>

                    {/* Vitals */}
                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600 dark:text-slate-400">
                      {Array.isArray(activePatient.vitals) && activePatient.vitals.slice(0, 4).map((v, i) => {
                        if (!v) return null;
                        return (
                          <div key={i} className="flex flex-col bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                            <span className="text-slate-450 uppercase font-bold tracking-wider">{v.label || 'Vitals'}</span>
                            <span className="text-xs font-black text-slate-800 dark:text-slate-200 mt-0.5">
                              {v.value !== undefined && v.value !== null ? v.value : 'Not available'} {v.unit !== undefined && v.unit !== null ? v.unit : ''}
                            </span>
                          </div>
                        );
                      })}
                      {(!Array.isArray(activePatient.vitals) || activePatient.vitals.length === 0) && (
                        <div className="col-span-2 text-slate-400 italic text-center py-1">No vitals available</div>
                      )}
                    </div>

                    {/* Active ICD-10 */}
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{strings.icd10Symbol}</p>
                      <div className="space-y-1">
                        {Array.isArray(activePatient.diagnosis) && activePatient.diagnosis.length > 0 ? (
                          activePatient.diagnosis.map((d, i) => {
                            if (!d) return null;
                            const name = typeof d === 'string' ? d : d.name || d.label || 'Not available';
                            const code = typeof d === 'string' ? '' : d.code;
                            return (
                              <div key={i} className="bg-white dark:bg-slate-900 px-2 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800 font-medium text-slate-750 flex items-center gap-1.5 dark:text-slate-300">
                                {code && <span className="text-teal-600 dark:text-teal-400 font-extrabold font-mono text-[10px] tracking-wider bg-teal-50 dark:bg-teal-950 px-1 py-0.5 rounded">{code}</span>}
                                <span className="truncate">{name}</span>
                              </div>
                            );
                          })
                        ) : (
                          <p className="text-slate-400 italic">No primary diagnoses recorded</p>
                        )}
                      </div>
                    </div>

                    {/* Active Allergies */}
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Allergies</p>
                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(activePatient.allergies) && activePatient.allergies.length > 0 ? (
                          activePatient.allergies.map((a, i) => {
                            if (a === undefined || a === null) return null;
                            return (
                              <span key={i} className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-lg text-[10px] font-bold border border-red-100 dark:border-red-900/30">
                                {String(a)}
                              </span>
                            );
                          })
                        ) : (
                          <span className="text-slate-400 italic">No recorded allergies</span>
                        )}
                      </div>
                    </div>

                    {/* Connected Medications */}
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Medications</p>
                      <div className="space-y-1">
                        {Array.isArray(activePatient.medications) && activePatient.medications.length > 0 ? (
                          activePatient.medications.map((m, i) => {
                            if (!m) return null;
                            return (
                              <div key={i} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-2 rounded-lg leading-tight">
                                <p className="font-bold text-slate-800 dark:text-slate-300">{m.name || 'Not available'}</p>
                                <p className="text-[10px] text-slate-400 mt-0.5">{m.dosage || 'Not available'} — {m.frequency || 'Not available'}</p>
                              </div>
                            );
                          })
                        ) : (
                          <p className="text-slate-400 italic">No active medications loaded</p>
                        )}
                      </div>
                    </div>

                  </motion.div>
                ) : (
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/20 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl text-center space-y-2">
                    <Activity size={18} className="mx-auto text-slate-350" />
                    <p className="text-[11px] text-slate-450 dark:text-slate-400 leading-normal font-sans">
                      {strings.noPatientSelectedText}
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* GROUNDING HIGHLIGHT MODEL CARD */}
            <div className="bg-teal-50/50 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-950 p-4 rounded-2xl flex items-start gap-3">
              <Cpu size={18} className="text-[#1a6b6b] dark:text-teal-400 mt-0.5 shrink-0" />
              <div className="space-y-1 text-xs">
                <p className="font-bold text-slate-800 dark:text-teal-300">{strings.clinicalReasoningTitle}</p>
                <p className="text-slate-500 dark:text-slate-400 leading-normal font-sans">
                  {activePatient ? strings.promptContextInjected : strings.noPatientSelectedText}
                </p>
              </div>
            </div>
          </div>

          {/* R: SCROLLABLE CHAT ENGINE CONTAINER */}
          <div className="lg:col-span-8 flex flex-col h-[680px] bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden transition-all">
            
            {/* Top Toolbar */}
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-slate-900/30 font-sans">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSidebar(!showSidebar)}
                  className="p-1 px-1.5 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all mr-1 flex items-center gap-1 text-[11px] font-bold"
                  title="Toggle history panel"
                >
                  <Menu size={15} />
                </button>
                <Sparkles size={15} className="text-teal-500 animate-pulse" />
                <span className="text-xs font-bold text-slate-750 dark:text-slate-300">
                  {activePatient 
                    ? `${strings.activePatientLabelShort} ${activePatient.name}` 
                    : strings.noPatientContext
                  }
                </span>
              </div>
              
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  className="text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center gap-1 text-[11px] font-bold"
                  title="Clear conversation"
                >
                  <Trash2 size={13} />
                  <span>{strings.clearConversation}</span>
                </button>
              )}
            </div>

            {/* Split layout: Sidebar left + Chat area right */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
              
              {/* History Sidebar */}
              <div className={`${showSidebar ? 'flex' : 'hidden'} md:flex w-full md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-900/15 flex-col h-48 md:h-full font-sans`}>
                {/* New Chat Button */}
                <div className="p-3 border-b border-slate-100 dark:border-slate-700/50 shrink-0">
                  <button
                    onClick={handleNewChat}
                    className="w-full py-2 px-3 bg-[#1a6b6b] hover:bg-[#155555] active:bg-[#0f3d3d] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>{strings.newChatBtn}</span>
                  </button>
                </div>

                {/* Scrollable list of chats */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2.5 py-1 block select-none">
                    {strings.conversationsTitle}
                  </span>

                  {conversations.length === 0 ? (
                    <div className="text-[11px] text-slate-400 italic text-center py-4 select-none">
                      {strings.noHistory}
                    </div>
                  ) : (
                    conversations.map(conv => {
                      const isActive = conv.id === activeConversationId;
                      const isEditing = editingConvId === conv.id;

                      return (
                        <div
                          key={conv.id}
                          onClick={() => {
                            if (!isEditing) {
                              setActiveConversationId(conv.id);
                              setErrorBanner(null);
                            }
                          }}
                          className={`group flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all border ${
                            isActive
                              ? 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20 dark:border-teal-500/10'
                              : 'text-slate-600 dark:text-slate-400 border-transparent hover:bg-slate-100/70 dark:hover:bg-slate-800/40 hover:text-slate-800 dark:hover:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0 flex-1">
                            <MessageSquare size={13} className={isActive ? "text-teal-600 dark:text-teal-400 shrink-0" : "text-slate-400 shrink-0"} />
                            {isEditing ? (
                              <input
                                type="text"
                                value={editingTitleVal}
                                onChange={(e) => setEditingTitleVal(e.target.value)}
                                onBlur={() => saveEditing(conv.id)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveEditing(conv.id);
                                  if (e.key === 'Escape') setEditingConvId(null);
                                }}
                                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] rounded px-1 py-0.5 w-full focus:outline-teal-500 text-slate-800 dark:text-slate-200 font-sans"
                                autoFocus
                                onClick={(e) => e.stopPropagation()}
                              />
                            ) : (
                              <span className="truncate pr-1 leading-normal select-none" title={conv.title}>
                                {conv.title}
                              </span>
                            )}
                          </div>

                          {/* Action Buttons: Rename & Delete */}
                          {!isEditing && (
                            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 shrink-0 transition-opacity">
                              <button
                                type="button"
                                onClick={(e) => startEditing(conv.id, conv.title, e)}
                                className="p-0.5 text-slate-400 hover:text-teal-600 rounded hover:bg-white dark:hover:bg-slate-800 transition-colors"
                                title={strings.renameChatPrompt}
                              >
                                <Edit2 size={10} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleDeleteConversation(conv.id, e)}
                                className="p-0.5 text-slate-400 hover:text-red-500 rounded hover:bg-white dark:hover:bg-slate-800 transition-colors"
                                title={strings.deleteChatTooltip}
                              >
                                <Trash2 size={10} />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Chat Content Panel */}
              <div className="flex-1 flex flex-col h-full overflow-hidden">

            {/* Central Conversation Screen */}
            <div 
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-4"
            >
              {activeDialog.map((msg, index) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id || index}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'} w-full`}
                  >
                    <div className={`flex gap-2.5 max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        isUser 
                          ? 'bg-slate-150 dark:bg-slate-700 text-slate-700 dark:text-slate-300' 
                          : 'bg-teal-50 dark:bg-teal-950 text-[#1a6b6b] dark:text-teal-400'
                      }`}>
                        {isUser ? <User size={14} /> : <Cpu size={14} />}
                      </div>

                      {/* Message Content Bubble */}
                      <div className="space-y-1">
                        <div className={`p-3.5 rounded-2xl relative group ${
                          isUser
                            ? 'bg-[#1a6b6b] text-white rounded-tr-none'
                            : 'bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-noneShadow shadow-sm'
                        }`}>
                          {/* Markdown formatted print */}
                          <div className="space-y-1 md:space-y-1.5 select-text">
                            {isUser ? (
                              <p className="text-sm leading-relaxed whitespace-pre-wrap font-sans">{msg.text}</p>
                            ) : (
                              parseClinicalMarkdown(msg.text)
                            )}
                          </div>

                          {/* Float Options (Like Clipboard Copy) */}
                          {!isUser && (
                            <button
                              onClick={() => copyToClipboard(msg.id, msg.text)}
                              className="absolute right-2 bottom-2 md:-right-8 md:bottom-auto md:top-1/2 md:-translate-y-1/2 bg-white dark:bg-slate-800 leading-none shadow border border-slate-100 dark:border-slate-700 rounded-lg p-1 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Copy response"
                            >
                              {copiedMessageId === msg.id ? <Check size={12} className="text-teal-500" /> : <Copy size={12} />}
                            </button>
                          )}
                        </div>

                        {/* Timestamp or confirmation indicators */}
                        <div className={`text-[9px] text-slate-400 px-1 flex items-center gap-1 ${isUser ? 'justify-end' : 'justify-start'}`}>
                          <span>{msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}</span>
                          {copiedMessageId === msg.id && (
                            <span className="text-teal-500 font-bold">• {strings.copySuccess}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Loader indicator state */}
              {isLoading && (
                <div className="flex justify-start w-full">
                  <div className="flex gap-2.5 max-w-[85%]">
                    <div className="w-8 h-8 rounded-full bg-teal-50 dark:bg-teal-950 text-[#1a6b6b] dark:text-teal-400 flex items-center justify-center shrink-0">
                      <Cpu size={14} className="animate-spin" />
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3.5 rounded-2xl rounded-tl-none flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-bold font-sans animate-pulse">{strings.thinking}</span>
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-[#1a6b6b] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 bg-[#1a6b6b] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 bg-[#1a6b6b] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Error banner indicator */}
              {errorBanner && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-105 rounded-xl flex items-start gap-2.5 max-w-lg mx-auto">
                  <AlertCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
                  <div className="text-xs">
                    <p className="font-bold text-red-800 dark:text-red-400">Connection Error</p>
                    <p className="text-red-700 dark:text-red-300 mt-0.5">{errorBanner}</p>
                  </div>
                </div>
              )}
            </div>

            {/* BOTTOM SUGGESTIONS & INPUT CONTROLS */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-700 space-y-3 shrink-0 bg-slate-50 dark:bg-slate-900/10">
              
              {/* Quick Actions Actions Row */}
              <div className="space-y-1">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{strings.suggestedPrompts}</span>
                <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin">
                  <button
                    onClick={() => handleSendMessage(strings.whyDiagnosis)}
                    disabled={isLoading}
                    className="shrink-0 text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-350 hover:text-teal-600 dark:hover:text-teal-400 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-all hover:border-teal-200 dark:hover:border-teal-900 cursor-pointer disabled:opacity-50"
                  >
                    🔍 {strings.whyDiagnosis}
                  </button>
                  <button
                    onClick={() => handleSendMessage(strings.explainMed)}
                    disabled={isLoading}
                    className="shrink-0 text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-355 hover:text-teal-600 dark:hover:text-teal-400 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-all hover:border-teal-200 dark:hover:border-teal-900 cursor-pointer disabled:opacity-50"
                  >
                    💊 {strings.explainMed}
                  </button>
                  <button
                    onClick={() => handleSendMessage(strings.saferAlternatives)}
                    disabled={isLoading}
                    className="shrink-0 text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-350 hover:text-teal-600 dark:hover:text-teal-400 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-all hover:border-teal-200 dark:hover:border-teal-900 cursor-pointer disabled:opacity-50"
                  >
                    🛡️ {strings.saferAlternatives}
                  </button>
                  <button
                    onClick={() => handleSendMessage(strings.explainInteraction)}
                    disabled={isLoading}
                    className="shrink-0 text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-350 hover:text-teal-600 dark:hover:text-teal-400 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-all hover:border-teal-200 dark:hover:border-teal-900 cursor-pointer disabled:opacity-50"
                  >
                    ⚠️ {strings.explainInteraction}
                  </button>
                  <button
                    onClick={() => handleSendMessage(strings.monitoringRequired)}
                    disabled={isLoading}
                    className="shrink-0 text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-350 hover:text-teal-600 dark:hover:text-teal-400 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-all hover:border-teal-200 dark:hover:border-teal-900 cursor-pointer disabled:opacity-50"
                  >
                    📊 {strings.monitoringRequired}
                  </button>
                  <button
                    onClick={() => handleSendMessage(strings.risksToConsider)}
                    disabled={isLoading}
                    className="shrink-0 text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-350 hover:text-teal-600 dark:hover:text-teal-400 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-all hover:border-teal-200 dark:hover:border-teal-900 cursor-pointer disabled:opacity-50"
                  >
                    ⚖️ {strings.risksToConsider}
                  </button>
                  <button
                    onClick={() => handleSendMessage(strings.explainIcd10)}
                    disabled={isLoading}
                    className="shrink-0 text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-350 hover:text-teal-600 dark:hover:text-teal-400 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-all hover:border-teal-200 dark:hover:border-teal-900 cursor-pointer disabled:opacity-50"
                  >
                    📋 {strings.explainIcd10}
                  </button>
                </div>
              </div>

              {/* Chat Text Input Layout */}
              <div className="flex gap-2">
                <textarea
                  rows={1}
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={strings.chatPromptPlaceholder}
                  className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs rounded-xl px-3.5 py-3 focus:outline-none focus:ring-1 focus:ring-teal-500 dark:focus:ring-teal-400 resize-none max-h-24 select-text min-h-11 font-sans text-slate-800 dark:text-slate-200"
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!userInput.trim() || isLoading}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                    userInput.trim() && !isLoading
                      ? 'bg-[#1a6b6b] hover:bg-[#155555] text-white shadow-sm cursor-pointer'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Send size={15} className={isRTL ? "rotate-180" : ""} />
                </button>
              </div>
            </div>

              </div> {/* Close Chat Content Panel */}
            </div> {/* Close Split Layout row */}

          </div>

        </div>
      )}

    </div>
  );
}

function RotateCcwIcon(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      {...props}
    >
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}
