import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  Send, 
  Search, 
  Archive, 
  Plus, 
  Clock, 
  User, 
  ChevronRight, 
  X, 
  CheckCircle2, 
  Printer, 
  Eye, 
  FileText,
  AlertTriangle,
  ArrowLeft,
  Filter,
  Paperclip,
  Quote,
  Pill
} from 'lucide-react';
import { doctors } from '../data/doctors';
import { Message, Doctor, Patient } from '../types';
import { MOCK_PATIENTS } from '../constants';

const CURRENT_DOCTOR_ID = 'dr-001'; // Dr. Sarah Ahmed

export const Messages: React.FC<{ t: any; language?: string }> = ({ t, language }) => {
  const getName = (msg: any) => {
    if (msg.to === 'pharmacy' || msg.from === 'pharmacy') {
      return 'Pharmacy Department';
    }
    if (
      msg.to === 'laboratory' || 
      msg.from === 'laboratory' || 
      msg.toId === 'laboratory' || 
      msg.fromId === 'laboratory' ||
      msg.to === 'lab' || 
      msg.from === 'lab' || 
      msg.toId === 'lab' || 
      msg.fromId === 'lab' ||
      msg.toId === 'lab-dept' ||
      msg.fromId === 'lab-dept' ||
      (msg.toName && msg.toName.toLowerCase().includes('lab')) ||
      (msg.fromName && msg.fromName.toLowerCase().includes('lab'))
    ) {
      return 'Laboratory';
    }
    const isOutgoing = msg.fromId === CURRENT_DOCTOR_ID || msg.from === CURRENT_DOCTOR_ID;
    const partnerId = isOutgoing ? (msg.toId || msg.to) : (msg.fromId || msg.from);
    const partner = doctors.find(d => d.id === partnerId);
    return partner?.name || (isOutgoing ? msg.toName : msg.fromName) || 'Unknown Doctor';
  };

  const getSpecialty = (msg: any) => {
    if (msg.to === 'pharmacy' || msg.from === 'pharmacy') {
      return 'Pharmacy';
    }
    if (
      msg.to === 'laboratory' || 
      msg.from === 'laboratory' || 
      msg.toId === 'laboratory' || 
      msg.fromId === 'laboratory' ||
      msg.to === 'lab' || 
      msg.from === 'lab' || 
      msg.toId === 'lab' || 
      msg.fromId === 'lab' ||
      msg.toId === 'lab-dept' ||
      msg.fromId === 'lab-dept' ||
      (msg.toName && msg.toName.toLowerCase().includes('lab')) ||
      (msg.fromName && msg.fromName.toLowerCase().includes('lab'))
    ) {
      return 'Clinical Laboratory';
    }
    const isOutgoing = msg.fromId === CURRENT_DOCTOR_ID || msg.from === CURRENT_DOCTOR_ID;
    const partnerId = isOutgoing ? (msg.toId || msg.to) : (msg.fromId || msg.from);
    const partner = doctors.find(d => d.id === partnerId);
    return partner?.specialty || (isOutgoing ? msg.toSpecialty : msg.fromSpecialty) || 'Clinical Consultant';
  };

  const getAvatar = (msg: any) => {
    if (msg.to === 'pharmacy' || msg.from === 'pharmacy') {
      return 'Ph';
    }
    const name = getName(msg);
    if (name === 'Laboratory') {
      return 'LA';
    }
    if (!name || name === 'Unknown' || name === 'Unknown Doctor') return '?';
    const cleanName = name.replace(/^Dr\.\s+/i, '').replace(/^Dr\s+/i, '');
    if (!cleanName) return '?';
    const parts = cleanName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'inbox' | 'sent' | 'archived'>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeInput, setComposeInput] = useState({ toId: '', subject: '', body: '' });
  const [composeAttachmentName, setComposeAttachmentName] = useState<string | null>(null);
  const [composeAttachmentUrl, setComposeAttachmentUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [sharedCaseId, setSharedCaseId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyAttachmentName, setReplyAttachmentName] = useState<string | null>(null);
  const [replyAttachmentUrl, setReplyAttachmentUrl] = useState<string | null>(null);
  const [selectedSharedCaseMessage, setSelectedSharedCaseMessage] = useState<Message | null>(null);
  const [showSharedCaseModal, setShowSharedCaseModal] = useState(false);
  const [reportAttachmentName, setReportAttachmentName] = useState<string | null>(null);

  useEffect(() => {
    if (!showComposeModal) {
      setComposeAttachmentName(null);
      setComposeAttachmentUrl(null);
    }
  }, [showComposeModal]);

  useEffect(() => {
    setReplyAttachmentName(null);
    setReplyAttachmentUrl(null);
  }, [selectedMessageId]);

  useEffect(() => {
    if (!showSharedCaseModal) {
      setReportAttachmentName(null);
    }
  }, [showSharedCaseModal]);

  const formatMedicalDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatRelativeTime = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    
    if (isToday) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return language === 'ar' ? 'أمس' : 'Yesterday';
    
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  };

  const getPatientIdByMrnOrId = (mrnOrId?: string) => {
    if (!mrnOrId) return 'p1';
    const clean = mrnOrId.replace('#', '').trim().toLowerCase();
    
    const keys = ['icdss_patients', 'patients', 'hospital_patients'];
    for (const key of keys) {
      try {
        const data = localStorage.getItem(key);
        if (data) {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed)) {
            const found = parsed.find(p => 
              (p.mrn && p.mrn.replace('#', '').trim().toLowerCase() === clean) ||
              (p.id && p.id.toLowerCase() === clean)
            );
            if (found) return found.id;
          }
        }
      } catch (e) {}
    }
    
    const mockFound = MOCK_PATIENTS.find(p => 
      (p.mrn && p.mrn.replace('#', '').trim().toLowerCase() === clean) ||
      (p.id && p.id.toLowerCase() === clean)
    );
    return mockFound ? mockFound.id : 'p1';
  };

  const handlePrintDiagnosis = (message: any) => {
    const d = message.attachedDiagnosis;
    if (!d) return;
    
    const diagList = d.diagnoses || d.results || [];
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow popups to print the report.');
      return;
    }
    
    const diagnosisHTML = diagList.map((dx: any, i: number) => 
      `<tr><td>${i+1}</td><td>${dx.name} (${dx.icd10 || ''})</td><td>${dx.probability}%</td></tr>`
    ).join('');
    
    const formattedMrn = d.patientId || d.patientMrn || '';
    const displayMrn = formattedMrn.startsWith('#') ? formattedMrn : `#${formattedMrn}`;
    
    printWindow.document.write(`
      <html><head><title>Shared Diagnosis</title>
      <style>
        body{font-family:Arial,sans-serif;padding:30px;color:#334155} 
        h1{color:#1a6b6b;border-bottom:2px solid #1a6b6b;padding-bottom:10px;margin-bottom:20px} 
        table{width:100%;border-collapse:collapse;margin-top:20px} 
        th,td{border:1px solid #e2e8f0;padding:12px;text-align:left} 
        th{background:#f1f5f9;color:#475569;font-weight:bold} 
        tr:nth-child(even){background:#f8fafc}
        .footer{margin-top:40px;padding-top:20px;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;text-align:center}
        .meta{display:grid;grid-template-cols:1fr 1fr;gap:20px;background:#f8fafc;padding:15px;border-radius:8px;margin-bottom:25px}
        .meta p{margin:4px 0}
      </style></head>
      <body>
        <h1>ICDSS — Shared Diagnosis Report</h1>
        <div class="meta">
          <div>
            <p><strong>Patient Name:</strong> ${d.patientName}</p>
            <p><strong>Date:</strong> ${d.date}</p>
          </div>
          <div>
            <p><strong>MRN:</strong> ${displayMrn}</p>
            <p><strong>Symptoms Specified:</strong> ${(d.symptoms || []).join(', ') || 'None'}</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width:70px">Rank</th>
              <th>Diagnosis Description & ICD-10 Code</th>
              <th style="width:120px">Probability</th>
            </tr>
          </thead>
          <tbody>
            ${diagnosisHTML || '<tr><td colspan="3">No diagnoses attached.</td></tr>'}
          </tbody>
        </table>
        <div class="footer">Generated by ICDSS — Internal Medicine CDSS — Confidential</div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          }
        </script>
      </body></html>
    `);
    printWindow.document.close();
  };

  useEffect(() => {
    const loadMessages = () => {
      const local = localStorage.getItem('icdss_messages');
      if (local) {
        setMessages(JSON.parse(local));
      } else {
        const demoMessages: Message[] = [
          {
            id: 'msg-demo-1',
            fromId: 'dr-002',
            toId: CURRENT_DOCTOR_ID,
            subject: 'Re: Echo Results — Samuel Green',
            body: "Dear Dr. Ahmed,\n\nI've reviewed the echocardiogram for Mr. Green. EF is 40% with moderate mitral regurgitation. Would recommend starting GDMT and follow-up in 2 weeks. Let me know if you need anything else.\n\nBest regards,\nDr. Khalil",
            isRead: false,
            isArchived: false,
            createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
          },
          {
            id: 'msg-demo-2',
            fromId: 'dr-003',
            toId: CURRENT_DOCTOR_ID,
            subject: 'Consultation: Elena Rodriguez — Asthma Management',
            body: "Dear Dr. Ahmed,\n\nI saw Ms. Rodriguez today. Given her frequent exacerbations and Penicillin allergy, I'd suggest stepping up to ICS/LABA combination with regular follow-up. Please review her current medications at your convenience.\n\nRegards,\nDr. Fatima",
            isRead: true,
            isArchived: false,
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
          }
        ];
        setMessages(demoMessages);
        localStorage.setItem('icdss_messages', JSON.stringify(demoMessages));
      }
    };
    loadMessages();
    window.addEventListener('messages-updated', loadMessages);
    return () => window.removeEventListener('messages-updated', loadMessages);
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const filteredMessages = messages.filter(msg => {
    const isToMe = msg.toId === CURRENT_DOCTOR_ID || msg.to === CURRENT_DOCTOR_ID || msg.from === 'pharmacy';
    const isFromMe = msg.fromId === CURRENT_DOCTOR_ID || msg.from === CURRENT_DOCTOR_ID || msg.to === 'pharmacy';
    
    if (activeTab === 'inbox') {
      if (!isToMe || msg.isArchived) return false;
    } else if (activeTab === 'sent') {
      if (!isFromMe || msg.isArchived) return false;
    } else if (activeTab === 'archived') {
      if (!msg.isArchived) return false;
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const resolvedName = getName(msg).toLowerCase();
      const resolvedSpecialty = getSpecialty(msg).toLowerCase();
      return (
        msg.subject.toLowerCase().includes(q) ||
        msg.body.toLowerCase().includes(q) ||
        resolvedName.includes(q) ||
        resolvedSpecialty.includes(q)
      );
    }
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const selectedMessage = messages.find(m => m.id === selectedMessageId);

  const partnerInfo = (() => {
    if (!selectedMessage) return { name: '', specialty: '', role: '', avatar: '' };
    const name = getName(selectedMessage);
    const specialty = getSpecialty(selectedMessage);
    const role = (selectedMessage.to === 'pharmacy' || selectedMessage.from === 'pharmacy') ? 'Department' : 'Consultant';
    const avatar = getAvatar(selectedMessage);
    return { name, specialty, role, avatar };
  })();

  const handleSelectMessage = (id: string) => {
    setSelectedMessageId(id);
    const updatedMessages = messages.map(m => {
      if (m.id === id && m.toId === CURRENT_DOCTOR_ID && !m.isRead) {
        return { ...m, isRead: true };
      }
      return m;
    });
    setMessages(updatedMessages);
    localStorage.setItem('icdss_messages', JSON.stringify(updatedMessages));
    window.dispatchEvent(new Event('messages-updated'));
  };

  const handleArchive = (id: string) => {
    const updatedMessages = messages.map(m => {
      if (m.id === id) return { ...m, isArchived: !m.isArchived };
      return m;
    });
    setMessages(updatedMessages);
    localStorage.setItem('icdss_messages', JSON.stringify(updatedMessages));
    if (selectedMessageId === id) setSelectedMessageId(null);
    setToast(updatedMessages.find(m => m.id === id)?.isArchived ? 'Message Archived' : 'Message Restored');
    window.dispatchEvent(new Event('messages-updated'));
  };

  const handleSendMessage = () => {
    if (!composeInput.toId || !composeInput.subject || !composeInput.body) return;
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      fromId: CURRENT_DOCTOR_ID,
      toId: composeInput.toId,
      subject: composeInput.subject,
      body: composeInput.body,
      attachmentName: composeAttachmentName || undefined,
      attachmentUrl: composeAttachmentUrl || undefined,
      isRead: false,
      isArchived: false,
      createdAt: new Date().toISOString(),
    };
    const updatedMessages = [newMessage, ...messages];
    setMessages(updatedMessages);
    localStorage.setItem('icdss_messages', JSON.stringify(updatedMessages));
    setShowComposeModal(false);
    setComposeInput({ toId: '', subject: '', body: '' });
    setComposeAttachmentName(null);
    setComposeAttachmentUrl(null);
    setToast('Message sent successfully');
    window.dispatchEvent(new Event('messages-updated'));
  };

  const handleReply = () => {
    if (!selectedMessage || !replyText.trim()) return;
    
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      fromId: CURRENT_DOCTOR_ID,
      toId: selectedMessage.fromId,
      subject: selectedMessage.subject.startsWith('Re:') ? selectedMessage.subject : `Re: ${selectedMessage.subject}`,
      body: replyText,
      attachmentName: replyAttachmentName || undefined,
      attachmentUrl: replyAttachmentUrl || undefined,
      isRead: false,
      isArchived: false,
      createdAt: new Date().toISOString(),
    };

    const updatedMessages = [newMessage, ...messages];
    setMessages(updatedMessages);
    localStorage.setItem('icdss_messages', JSON.stringify(updatedMessages));
    setReplyText('');
    setReplyAttachmentName(null);
    setReplyAttachmentUrl(null);
    setToast('Reply sent');
    window.dispatchEvent(new Event('messages-updated'));
  };

  const handlePrintSharedCase = (msg: Message) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    let contentStr = '';
    if (msg.attachedPatientCase) {
      const pc = msg.attachedPatientCase;
      contentStr = `
        <div class="meta-grid">
          <div><strong>Patient Name:</strong> ${pc.patientName}</div>
          <div><strong>MRN:</strong> ${pc.patientMrn}</div>
          <div><strong>Age/Gender:</strong> ${pc.patientAge} Years / ${pc.patientGender}</div>
          <div><strong>Consulting Sponsor:</strong> ${partnerInfo.name}</div>
        </div>
        <hr/>
        <h3>Clinical Case Records Summary (Shared)</h3>
        ${pc.summary.diagnosis ? `
          <h4>Diagnoses / Conditions</h4>
          <ul>
            ${pc.summary.diagnosis.map((d: any) => `<li><strong>${d.name}</strong> (${d.code || d.icd10 || '—'}) - ${d.date || ''}</li>`).join('')}
          </ul>
        ` : ''}
        ${pc.summary.medications ? `
          <h4>Medications</h4>
          <ul>
            ${pc.summary.medications.map((m: any) => `<li><strong>${m.name}</strong>: ${m.dosage || ''} - ${m.frequency || ''} - ${m.route || ''}</li>`).join('')}
          </ul>
        ` : ''}
        ${pc.summary.labs ? `
          <h4>Laboratory Findings</h4>
          <ul>
            ${pc.summary.labs.map((l: any) => `<li><strong>${l.name}</strong>: ${l.result} ${l.unit || ''} (Range: ${l.range || '—'}) - ${l.date || ''}</li>`).join('')}
          </ul>
        ` : ''}
        ${pc.summary.imaging ? `
          <h4>Imaging Reports</h4>
          <ul>
            ${pc.summary.imaging.map((i: any) => `<li><strong>${i.name}</strong> (${i.type || ''}) - Findings: ${i.findings || ''}</li>`).join('')}
          </ul>
        ` : ''}
        ${pc.summary.notes ? `
          <h4>Notes</h4>
          <div>
            ${pc.summary.notes.map((n: any) => `<p><strong>${n.date || 'Record'}:</strong> ${n.text || n.summary || ''}</p>`).join('')}
          </div>
        ` : ''}
      `;
    } else if (msg.attachedDiagnosis) {
      const ad = msg.attachedDiagnosis;
      contentStr = `
        <div class="meta-grid">
          <div><strong>Patient Name:</strong> ${ad.patientName}</div>
          <div><strong>MRN:</strong> ${ad.patientMrn}</div>
          <div><strong>Age/Gender:</strong> ${ad.patientAge} Years / ${ad.patientGender}</div>
          <div><strong>Diagnostician:</strong> ${partnerInfo.name}</div>
        </div>
        <hr/>
        <h3>Differential Diagnoses Listing</h3>
        <ul>
          ${ad.results.map((r: any) => `
            <li>
              <strong>${r.name}</strong> (${r.icd10 || '—'}) - Probability: <strong>${r.probability}%</strong>
              ${r.recommendations ? `<p style="margin-left:20px; font-size:12px; color:#475569;">Recommendations: Labs: ${r.recommendations.labs?.join(', ') || 'None'}; Imaging: ${r.recommendations.imaging?.join(', ') || 'None'}; Meds: ${r.recommendations.meds?.join(', ') || 'None'}</p>` : ''}
            </li>
          `).join('')}
        </ul>
      `;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Shared Case File Report</title>
          <style>
            body { font-family: 'Arial', sans-serif; color: #1e293b; padding: 30px; line-height: 1.5; }
            h1 { color: #1a6b6b; border-bottom: 2px solid #1a6b6b; padding-bottom: 8px; margin-bottom: 20px; margin-top:0; }
            h3 { color: #0f172a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top:25px; }
            h4 { color: #1a6b6b; margin-bottom: 5px; margin-top:15px; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
            .header-banner { background: #fbf2e6; border:1px solid #f5d0a1; color:#7c2d12; padding:10px; border-radius:6px; margin-bottom:15px; font-size:12px; font-weight:bold; }
            ul { padding-left: 20px; }
            li { margin-bottom: 8px; font-size:13px; }
            .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          </style>
        </head>
        <body onload="window.print()">
          <div class="header-banner">
            VIEW ONLY — SHARED CLINICAL CASE DOCUMENT
          </div>
          <h1>ICDSS Hospital System — Internal Medicine</h1>
          \${contentStr}
          <div class="footer">
            Printed on \${new Date().toLocaleString()} | Secure Consultation Transcript
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="flex bg-[#f1f5f9] h-[calc(100vh-56px)] overflow-hidden w-full" style={{ direction: language === 'ar' ? 'rtl' : 'ltr' }}>
      {/* LEFT LIST PANEL */}
      <div className={`w-[360px] bg-white flex flex-col shrink-0 ${language === 'ar' ? 'border-l' : 'border-r'} border-slate-200`}>
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">{t.clinicalInbox}</h2>
            <button 
              onClick={() => setShowComposeModal(true)}
              className="bg-[#1a6b6b] text-white px-3 py-1.5 rounded-xl hover:bg-[#155555] transition-all flex items-center gap-2 text-xs font-bold shadow-sm"
            >
              <Plus size={16} /> {t.compose}
            </button>
          </div>
          
          <div className="relative mb-4">
            <Search className={`absolute ${language === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} size={14} />
            <input 
              type="text"
              placeholder={t.searchConversations}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full ${language === 'ar' ? 'pr-9 pl-4' : 'pl-9 pr-4'} py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#1a6b6b]/10 transition-all font-medium`}
            />
          </div>

          <div className="flex gap-1 bg-slate-50 p-1 rounded-xl">
            {(['inbox', 'sent', 'archived'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setSelectedMessageId(null); }}
                className={`flex-1 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all
                  ${activeTab === tab ? 'bg-white text-[#1a6b6b] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {tab === 'inbox' ? (language === 'ar' ? 'الوارد' : 'Inbox') : tab === 'sent' ? (t.sentLabel || 'Sent') : (language === 'ar' ? 'الأرشيف' : 'Archived')}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
          {filteredMessages.length > 0 ? (
            filteredMessages.map(msg => {
              const doctorName = getName(msg);
              const doctorSpecialty = getSpecialty(msg);
              const initials = getAvatar(msg);

              const isUnread = !msg.isRead && msg.toId === CURRENT_DOCTOR_ID;
              const hasAttachment = msg.attachedDiagnosis || msg.attachedPatientCase;
 
               return (
                 <button
                   key={msg.id}
                   onClick={() => handleSelectMessage(msg.id)}
                   className={`w-full text-left p-4 transition-all hover:bg-slate-50/80 flex gap-3 relative
                     ${selectedMessageId === msg.id ? 'bg-[#1a6b6b]/5' : ''}`}
                 >
                   {selectedMessageId === msg.id && <div className="absolute inset-y-0 left-0 w-1 bg-[#1a6b6b]" />}
                   <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center text-sm shrink-0">
                     {initials}
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="flex items-center justify-between mb-0.5">
                       <span className={`text-xs truncate ${isUnread ? 'font-bold text-slate-900' : 'font-medium text-slate-800'} flex items-center gap-1.5`}>
                         {doctorName}
                         {(msg.to === 'pharmacy' || msg.from === 'pharmacy') && (
                           <Pill size={12} className="text-teal-600 shrink-0" />
                         )}
                       </span>
                       <span className="text-[10px] text-slate-400 font-bold whitespace-nowrap ml-2">
                         {formatRelativeTime(msg.createdAt)}
                       </span>
                     </div>
                     <p className="text-[10px] text-slate-500 font-medium mb-1 truncate">{doctorSpecialty}</p>
                     <div className="flex items-center gap-1.5 mb-1">
                       <h4 className={`text-xs truncate ${isUnread ? 'font-bold text-slate-800' : 'text-slate-500 font-medium'}`}>
                         {msg.subject}
                       </h4>
                     </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] text-slate-500 truncate leading-relaxed flex-1 mr-2 font-medium">
                        {msg.body}
                      </p>
                      {hasAttachment && (
                        <div className="flex items-center gap-1 shrink-0">
                          <Paperclip size={10} className="text-teal-500" />
                          <span className={`px-1 py-0.5 rounded-md text-[8px] font-black uppercase tracking-tighter shadow-sm
                            ${msg.attachedDiagnosis ? 'bg-blue-500 text-white' : 'bg-teal-600 text-white'}`}>
                            {msg.attachedDiagnosis ? 'DX' : 'CASE'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center opacity-40">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <Mail size={32} />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em]">{t.noMessages || 'No Messages Found'}</p>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT CONTENT PANEL */}
      <div className="flex-1 bg-white flex flex-col overflow-hidden">
        {selectedMessage ? (
          <div className="flex flex-col h-full">
            {/* Message Header */}
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-5">
                <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center font-black text-base shadow-sm
                  ${partnerInfo.avatar === 'LA' 
                    ? 'bg-teal-100 text-teal-700 border-teal-200' 
                    : 'bg-[#1a6b6b]/10 border-[#1a6b6b]/20 text-[#1a6b6b]'}`}>
                  {partnerInfo.avatar}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2">
                    {partnerInfo.name}
                    {(selectedMessage?.to === 'pharmacy' || selectedMessage?.from === 'pharmacy') && (
                      <Pill size={14} className="text-teal-600 shrink-0" />
                    )}
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  </h3>
                  <p className="text-xs text-slate-500 font-normal mt-0.5">{partnerInfo.specialty}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleArchive(selectedMessage.id)}
                  className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-[#1a6b6b] transition-all"
                  title={selectedMessage.isArchived ? (language === 'ar' ? "استعادة للوارد" : "Restore to Inbox") : (language === 'ar' ? "نقل للأرشيف" : "Move to Archive")}
                >
                  <Archive size={20} />
                </button>
                <div className="h-8 w-[1px] bg-slate-200 mx-1" />
                <button 
                  className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-all font-bold text-xs no-print"
                  onClick={() => {
                    if (selectedMessage.attachedDiagnosis) {
                      handlePrintDiagnosis(selectedMessage);
                    } else {
                      window.print();
                    }
                  }}
                >
                  <Printer size={16} /> {t.printRecord || "Print Record"}
                </button>
              </div>
            </div>

            {/* Message Body */}
            <div className="flex-1 overflow-y-auto p-8 lg:p-12 space-y-12">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-end justify-between mb-8 pb-4 border-b-2 border-slate-50">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{t.subjectLabel || "Subject"}</p>
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">{selectedMessage.subject}</h2>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{t.sentLabel || "Sent"}</p>
                    <p className="text-xs font-bold text-slate-600">{formatMedicalDate(selectedMessage.createdAt)}</p>
                  </div>
                </div>

                <div className="bg-slate-50/50 p-8 rounded-3xl border border-slate-100 relative">
                  <Quote className="absolute top-6 left-6 text-[#1a6b6b]/10" size={48} />
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap text-sm font-medium relative z-10">
                    {selectedMessage.body}
                  </p>
                </div>

                {selectedMessage.attachmentName && (
                  <div className="mt-6 bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-6 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-teal-50 text-[#1a6b6b] rounded-2xl">
                        <Paperclip size={20} />
                      </div>
                      <div>
                        <h5 className="text-sm font-bold text-slate-800">Attached Reference File</h5>
                        <p className="text-xs text-slate-500">
                          {selectedMessage.attachmentUrl ? (
                            <a
                              href={selectedMessage.attachmentUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-teal-600 font-bold hover:underline cursor-pointer"
                            >
                              {selectedMessage.attachmentName}
                            </a>
                          ) : (
                            <span className="text-teal-600 font-bold">{selectedMessage.attachmentName}</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* ATTACHMENT: SHARED DIAGNOSIS */}
                {selectedMessage.attachedDiagnosis && (
                  <div className="mt-10 bg-white rounded-3xl border-2 border-dashed border-slate-200 overflow-hidden">
                    <div className="bg-slate-800 px-6 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 bg-blue-500 rounded-lg">
                          <FileText className="text-white" size={14} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-[0.15em] text-white">{t.clinicalDiagAnalysis || "Clinical Diagnosis Analysis"}</span>
                      </div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{t.groundedAiReport || "Grounded AI Report"}</span>
                    </div>
                    <div className="p-8 space-y-6">
                      <div className="grid grid-cols-2 gap-8 border-b border-slate-100 pb-6">
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase mb-1.5 tracking-widest">{t.patientNameLabel || "Patient Name"}</p>
                          <p className="text-sm font-black text-slate-800">{selectedMessage.attachedDiagnosis.patientName}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] font-black text-slate-400 uppercase mb-1.5 tracking-widest">{language === 'ar' ? 'رقم السجل الطبي (MRN)' : "Medical Record Number (MRN)"}</p>
                          <code className="text-sm font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
                            {(() => {
                              const mrn = selectedMessage.attachedDiagnosis.patientId || selectedMessage.attachedDiagnosis.patientMrn || '';
                              return mrn.startsWith('#') ? mrn : `#${mrn}`;
                            })()}
                          </code>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">{t.diffCodesList || "Differential Diagnoses List"}</p>
                        {(selectedMessage.attachedDiagnosis.diagnoses || selectedMessage.attachedDiagnosis.results || []).map((res: any, i: number) => (
                           <div key={i} className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100 hover:border-blue-200 transition-all">
                             <div className="flex items-center gap-4">
                               <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${i < 2 ? 'bg-red-500 text-white' : 'bg-slate-300 text-slate-700'}`}>
                                 {i + 1}
                               </div>
                               <span className="text-sm font-black text-slate-800">{res.name} <span className="text-[11px] text-slate-400 font-bold ml-1">({res.icd10 || ''})</span></span>
                             </div>
                             <div className="flex items-center gap-4">
                               <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden hidden sm:block">
                                 <div className="h-full bg-blue-500" style={{ width: `${res.probability || 0}%` }} />
                               </div>
                               <span className="text-sm font-black text-blue-600 w-12 text-right">{res.probability || 0}%</span>
                             </div>
                           </div>
                        ))}
                                          <div className="pt-4 flex gap-4 no-print">
                        <button 
                          onClick={() => {
                            setSelectedSharedCaseMessage(selectedMessage);
                            setShowSharedCaseModal(true);
                          }}
                          className="flex-1 bg-[#1a6b6b] text-white py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-[#155555] transition-all shadow-lg shadow-teal-700/10 flex items-center justify-center gap-2 animate-none"
                        >
                          <Eye size={16} /> View Diagnosis Report
                        </button>
                      </div>    </div>
                    </div>
                  </div>
                )}

                {/* ATTACHMENT: SHARED PATIENT CASE */}
                {selectedMessage.attachedPatientCase && (
                  <div className="mt-10 bg-teal-50/20 rounded-3xl border border-teal-100 overflow-hidden shadow-sm">
                    <div className="bg-[#1a6b6b] px-6 py-3 flex items-center gap-3">
                      <User className="text-white" size={16} />
                      <span className="text-[10px] font-black uppercase tracking-widest text-white">{t.fullClinicalCaseFile || "Full Clinical Case File"}</span>
                    </div>
                    <div className="p-8">
                      <div className="flex items-center gap-6 mb-8 bg-white p-6 rounded-2xl border border-teal-50 shadow-sm">
                        <div className="w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center text-[#1a6b6b] border border-teal-200 font-black text-2xl">
                          {selectedMessage.attachedPatientCase.patientName.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <p className="text-xl font-black text-slate-800 tracking-tight">{selectedMessage.attachedPatientCase.patientName}</p>
                          <div className="flex flex-wrap items-center gap-4 mt-1">
                            <span className="text-xs font-bold text-slate-400">MRN: <span className="text-teal-700">{selectedMessage.attachedPatientCase.patientMrn}</span></span>
                            <span className="w-1 h-1 bg-slate-200 rounded-full" />
                            <span className="text-xs font-bold text-slate-400 capitalize">
                              {selectedMessage.attachedPatientCase.patientGender === 'female' || selectedMessage.attachedPatientCase.patientGender === 'Female' ? (language === 'ar' ? 'أنثى' : 'Female') : (selectedMessage.attachedPatientCase.patientGender === 'male' || selectedMessage.attachedPatientCase.patientGender === 'Male' ? (language === 'ar' ? 'ذكر' : 'Male') : selectedMessage.attachedPatientCase.patientGender)} • {selectedMessage.attachedPatientCase.patientAge} {language === 'ar' ? 'سنة' : 'Years'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 mb-8">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">{t.caseComponents || "Case Components Included"}</p>
                        <div className="grid grid-cols-2 gap-3">
                          {Object.keys(selectedMessage.attachedPatientCase.summary).filter(k => selectedMessage.attachedPatientCase?.summary[k as keyof typeof selectedMessage.attachedPatientCase.summary]).map(key => (
                            <div key={key} className="flex items-center gap-3 bg-white px-4 py-3 rounded-xl border border-teal-50 shadow-sm">
                              <div className="w-5 h-5 bg-emerald-500 rounded-md flex items-center justify-center">
                                <CheckCircle2 size={12} className="text-white" />
                              </div>
                              <span className="text-[10px] font-black text-slate-700 uppercase tracking-tight">
                                {language === 'ar' ? (key === 'diagnosis' ? 'التشخيصات' : key === 'medications' ? 'الأدوية' : key === 'labs' ? 'الفحوصات' : key === 'notes' ? 'الملاحظات' : key === 'vitals' ? 'العلامات الحيوية' : key) : key} {language === 'ar' ? 'المدرجة' : 'Records'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-4 no-print">
                        {selectedMessage.fromId !== CURRENT_DOCTOR_ID ? (
                          <button 
                            onClick={() => {
                              setSelectedSharedCaseMessage(selectedMessage);
                              setShowSharedCaseModal(true);
                            }}
                            className="flex-1 bg-amber-600 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-900/10"
                          >
                            <Eye size={16} /> {t.viewPatientCase || "View Patient Case"}
                          </button>
                        ) : (
                          <>
                            <button 
                              onClick={() => {
                                const pid = getPatientIdByMrnOrId(selectedMessage.attachedPatientCase?.patientMrn);
                                window.dispatchEvent(new CustomEvent('navigate-patient', { detail: pid }));
                              }}
                              className="flex-1 bg-slate-800 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-all flex items-center justify-center gap-3 shadow-lg shadow-slate-900/10"
                            >
                              <Eye size={16} /> {t.accessCompleteRecord || "Access Complete Medical Record"}
                            </button>
                             <button 
                               onClick={() => {
                                 if (selectedMessage.attachedPatientCase) {
                                   const printWindow = window.open('', '_blank', 'width=900,height=700');
                                   if (!printWindow) return;
                                   const pc = selectedMessage.attachedPatientCase;
                                   printWindow.document.write(`
                                     <html><head><title>Patient Case Report</title>
                                     <style>
                                       body{font-family:Arial,sans-serif;padding:30px;color:#334155} 
                                       h1{color:#1a6b6b;border-bottom:2px solid #1a6b6b;padding-bottom:10px;margin-bottom:20px} 
                                       .footer{margin-top:40px;padding-top:20px;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;text-align:center}
                                       .meta{background:#f8fafc;padding:15px;border-radius:8px;margin-bottom:25px}
                                       .meta p{margin:4px 0}
                                     </style></head>
                                     <body>
                                       <h1>ICDSS — Complete Patient Case Report</h1>
                                       <div class="meta">
                                         <p><strong>Patient Name:</strong> ${pc.patientName}</p>
                                         <p><strong>MRN:</strong> ${pc.patientMrn}</p>
                                         <p><strong>Age:</strong> ${pc.patientAge} | <strong>Gender:</strong> ${pc.patientGender}</p>
                                       </div>
                                       <div class="footer">Generated by ICDSS — Internal Medicine CDSS — Confidential</div>
                                       <script>window.onload = function() { window.print(); }</script>
                                     </body></html>
                                   `);
                                   printWindow.document.close();
                                 }
                               }}
                               className="px-6 py-4 bg-white border border-teal-200 text-[#1a6b6b] rounded-2xl hover:bg-teal-50 transition-all shadow-sm"
                             >
                               <Printer size={20} />
                             </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Reply Bar */}
            <div className="p-8 bg-white border-t border-slate-100 mt-auto shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.02)] shrink-0 no-print">
              <div className="max-w-4xl mx-auto space-y-4">
                <div className="relative">
                  <textarea 
                    placeholder={t.typeReplyPlaceholder || "Type official clinical reply..."}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="w-full min-h-[100px] p-5 bg-slate-50 border border-slate-200 rounded-3xl text-sm font-medium focus:ring-4 focus:ring-[#1a6b6b]/5 focus:border-[#1a6b6b]/40 outline-none transition-all resize-none shadow-inner"
                  />
                  <div className="absolute bottom-4 right-4 flex items-center gap-2">
                     <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{t.secureInternalLine || "Secure Internal Line"}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      id="reply-file-input"
                      className="hidden"
                      accept=".jpg,.jpeg,.png,.pdf,.dicom,.doc,.docx"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setReplyAttachmentName(file.name);
                          const url = URL.createObjectURL(file);
                          setReplyAttachmentUrl(url);
                        }
                      }}
                    />
                    <label
                      htmlFor="reply-file-input"
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl cursor-pointer transition-all flex items-center gap-2 select-none border border-slate-200 animate-none"
                    >
                      <Paperclip size={14} className="text-[#1a6b6b]" />
                      <span>{replyAttachmentName ? "Change File" : "Attach File"}</span>
                    </label>

                    {replyAttachmentName && (
                      <div className="flex items-center gap-2 bg-teal-50/50 border border-teal-100 px-3 py-1.5 rounded-xl">
                        <a
                          href={replyAttachmentUrl || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-[#1a6b6b] font-bold hover:underline cursor-pointer flex items-center gap-1.5"
                        >
                          {replyAttachmentName}
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setReplyAttachmentName(null);
                            setReplyAttachmentUrl(null);
                          }}
                          className="text-slate-400 hover:text-red-500 text-xs font-bold cursor-pointer"
                        >
                          (Remove)
                        </button>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={handleReply}
                    disabled={!replyText.trim()}
                    className="bg-[#1a6b6b] text-white px-8 py-3.5 rounded-2xl hover:bg-[#155555] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-3 shadow-xl shadow-teal-700/20 disabled:opacity-50 disabled:scale-100"
                  >
                    <Send size={16} />
                    <span className="font-black uppercase text-xs tracking-[0.15em]">{language === 'ar' ? 'إرسال الرد' : 'Send Reply'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center bg-slate-50/30">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="w-24 h-24 bg-white rounded-[2.5rem] shadow-xl flex items-center justify-center mb-8 border border-slate-100"
            >
              <Mail size={40} className="text-[#1a6b6b] opacity-20" />
            </motion.div>
            <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">{t.clinicalCommunication || "Clinical Communication"}</h3>
            <p className="text-sm font-medium text-slate-400 max-w-sm mx-auto leading-relaxed">
              {t.selectConversation || "Select a conversation from the sidebar to view clinical consults, imaging notes, and colleague communications."}
            </p>
          </div>
        )}
      </div>

      {/* COMPOSE MODAL */}
      <AnimatePresence>
        {showComposeModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md no-print">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden border border-slate-200"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#1a6b6b] rounded-xl">
                    <Mail className="text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">{language === 'ar' ? 'استشارة سريرية' : 'Clinical Consultation'}</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">{language === 'ar' ? 'اتصالات طبية داخلية' : 'Internal Medical Communication'}</p>
                  </div>
                </div>
                <button onClick={() => setShowComposeModal(false)} className="p-3 text-slate-400 hover:text-red-500 transition-all bg-slate-50 rounded-2xl"><X size={20} /></button>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{language === 'ar' ? 'الأخصائي المستشار' : 'Consulting Specialist'}</label>
                    <select 
                      value={composeInput.toId}
                      onChange={(e) => setComposeInput({ ...composeInput, toId: e.target.value })}
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-[#1a6b6b]/5 outline-none font-bold appearance-none transition-all"
                    >
                      <option value="">{language === 'ar' ? 'اختر الطبيب...' : 'Select Practitioner...'}</option>
                      {doctors.filter(d => d.id !== CURRENT_DOCTOR_ID).map(doc => (
                        <option key={doc.id} value={doc.id}>{doc.name} — {doc.specialty}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{language === 'ar' ? 'الموضوع / الحالة الطبية' : 'Topic / Medical Case'}</label>
                    <input 
                      type="text" 
                      placeholder={language === 'ar' ? "طلب استشارة: MRN#..." : "Consultation Request: MRN#..."}
                      value={composeInput.subject}
                      onChange={(e) => setComposeInput({ ...composeInput, subject: e.target.value })}
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-[#1a6b6b]/5 outline-none font-bold placeholder:font-normal transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-start">
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.messageContext || 'Detailed Message'}</label>
                    <textarea 
                      placeholder={language === 'ar' ? "أدخل المسوغ السريري، أو الأسئلة المحددة، أو سياق بيانات المريض للمستشار..." : "Enter clinical rationale, specific questions, or patient data context for the consultant..."}
                      value={composeInput.body}
                      onChange={(e) => setComposeInput({ ...composeInput, body: e.target.value })}
                      className="w-full min-h-[180px] p-6 bg-slate-50 border border-slate-200 rounded-3xl text-sm focus:ring-4 focus:ring-[#1a6b6b]/5 outline-none resize-none font-medium leading-relaxed transition-all shadow-inner"
                    />
                  </div>
                  <div className="sm:col-span-1 space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{language === 'ar' ? 'المرفقات' : 'Attachment'}</label>
                    <input
                      type="file"
                      id="compose-file-input"
                      className="hidden"
                      accept=".jpg,.jpeg,.png,.pdf,.dicom,.doc,.docx"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setComposeAttachmentName(file.name);
                          const url = URL.createObjectURL(file);
                          setComposeAttachmentUrl(url);
                        }
                      }}
                    />
                    <label
                      htmlFor="compose-file-input"
                      className="w-full h-[180px] border border-dashed border-slate-200 bg-slate-50 rounded-3xl flex flex-col items-center justify-center p-4 cursor-pointer hover:bg-slate-100 transition-all text-center gap-2 animate-none select-none"
                    >
                      <Paperclip size={24} className="text-[#1a6b6b]" />
                      <span className="text-xs font-black uppercase text-slate-600 block">
                        {composeAttachmentName ? (language === 'ar' ? "تغيير الملف" : "Change File") : (language === 'ar' ? "إرفاق ملف" : "Attach File")}
                      </span>
                      {composeAttachmentName ? (
                        <span 
                          onClick={(e) => {
                            if (composeAttachmentUrl) {
                              e.preventDefault();
                              e.stopPropagation();
                              window.open(composeAttachmentUrl, '_blank');
                            }
                          }}
                          className="text-[11px] text-[#1a6b6b] font-bold truncate max-w-full block px-2 mt-1 hover:underline cursor-pointer"
                        >
                          {composeAttachmentName}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-bold block mt-1">
                          {language === 'ar' ? "لم يتم تحديد ملف" : "No file selected"}
                        </span>
                      )}
                    </label>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-slate-50 flex gap-4">
                <button 
                  onClick={() => setShowComposeModal(false)} 
                  className="flex-1 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest hover:bg-slate-200 rounded-2xl transition-all"
                >
                  {language === 'ar' ? 'إلغاء المسودة' : 'Discard Draft'}
                </button>
                <button 
                  onClick={handleSendMessage} 
                  disabled={!composeInput.toId || !composeInput.subject || !composeInput.body}
                  className="flex-1 py-4 bg-[#1a6b6b] text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-[#155555] shadow-xl shadow-teal-700/20 flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:shadow-none"
                >
                  <Send size={16} /> {language === 'ar' ? 'إرسال رسالة آمنة' : 'Dispatch Secure Message'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Shared Case View-Only Modal */}
      <AnimatePresence>
        {showSharedCaseModal && selectedSharedCaseMessage && (
          <div className="fixed inset-0 z-[140] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSharedCaseModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col max-h-[85vh] overflow-hidden z-[150]"
            >
              {/* Top Warning/View-Only Banner */}
              <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-800 dark:text-amber-400 px-6 py-4 flex items-center justify-between font-black text-sm select-none">
                <div className="flex items-center gap-3">
                  <Eye size={18} className="text-amber-600 animate-pulse" />
                  <span>View Only — Shared by {partnerInfo.name}</span>
                </div>
                <button 
                  onClick={() => setShowSharedCaseModal(false)} 
                  className="p-1 hover:bg-amber-500/10 text-amber-800 dark:text-amber-400 rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto p-8 space-y-8 text-slate-700 dark:text-slate-300">
                {selectedSharedCaseMessage.attachedPatientCase && (() => {
                  const pc = selectedSharedCaseMessage.attachedPatientCase;
                  return (
                    <div className="space-y-6">
                      {/* Patient Summary Card */}
                      <div className="flex items-center gap-6 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                        <div className="w-14 h-14 bg-teal-500 text-white rounded-xl flex items-center justify-center font-black text-xl">
                          {pc.patientName.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-slate-800 dark:text-white">{pc.patientName}</h4>
                          <p className="text-xs font-bold text-slate-400 mt-0.5">
                            MRN: <span className="text-teal-600 dark:text-teal-400">{pc.patientMrn}</span> • {pc.patientGender} • {pc.patientAge} Years
                          </p>
                        </div>
                      </div>

                      {/* Summary Data Fields */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Vitals */}
                        {pc.summary.vitals && pc.summary.vitals.length > 0 && (
                          <div className="p-5 bg-white border border-slate-100 rounded-xl space-y-3">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Vitals</h5>
                            <div className="grid grid-cols-2 gap-2">
                              {pc.summary.vitals.map((v: any, idx: number) => (
                                <div key={idx} className="bg-slate-50 p-2.5 rounded-lg">
                                  <span className="text-[9px] text-slate-400 font-bold block">{v.label}</span>
                                  <span className="text-xs font-black text-slate-700">{v.value} {v.unit}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Medications */}
                        {pc.summary.medications && pc.summary.medications.length > 0 && (
                          <div className="p-5 bg-white border border-slate-100 rounded-xl space-y-3">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Prescribed Medications</h5>
                            <div className="space-y-2">
                              {pc.summary.medications.map((m: any, idx: number) => (
                                <div key={idx} className="p-2 bg-slate-50 rounded-lg flex justify-between items-center text-xs">
                                  <span className="font-bold text-slate-700">{m.name}</span>
                                  <span className="text-slate-500 font-medium">{m.dosage} • {m.frequency}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Diagnoses */}
                        {pc.summary.diagnosis && pc.summary.diagnosis.length > 0 && (
                          <div className="p-5 bg-white border border-slate-100 rounded-xl space-y-3 md:col-span-2">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Diagnoses / Active Conditions</h5>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {pc.summary.diagnosis.map((d: any, idx: number) => (
                                <div key={idx} className="p-3 bg-slate-50 rounded-lg text-xs flex justify-between items-center">
                                  <span className="font-bold text-slate-700">{d.name}</span>
                                  <span className="bg-teal-50 text-teal-700 px-2 py-0.5 rounded text-[9px] font-black">{d.code || d.icd10 || '—'}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Lab Results */}
                        {pc.summary.labs && pc.summary.labs.length > 0 && (
                          <div className="p-5 bg-white border border-slate-100 rounded-xl space-y-3 md:col-span-2">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Laboratory Reports</h5>
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs">
                                <thead>
                                  <tr className="text-slate-400 uppercase tracking-wider text-[9px] border-b">
                                    <th className="pb-2">Test</th>
                                    <th className="pb-2 text-center">Result</th>
                                    <th className="pb-2 text-center">Reference Range</th>
                                    <th className="pb-2 text-right">Date</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {pc.summary.labs.map((l: any, idx: number) => (
                                    <tr key={idx} className="hover:bg-slate-50/50">
                                      <td className="py-2.5 font-bold text-slate-700">{l.name}</td>
                                      <td className="py-2.5 text-center font-black text-teal-600">{l.result} {l.unit}</td>
                                      <td className="py-2.5 text-center text-slate-400 font-medium">{l.range}</td>
                                      <td className="py-2.5 text-right text-slate-500 font-medium">{l.date}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}

                        {/* Progress Clinical Notes */}
                        {pc.summary.notes && pc.summary.notes.length > 0 && (
                          <div className="p-5 bg-white border border-slate-100 rounded-xl space-y-3 md:col-span-2">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Clinical Consultation Transcript</h5>
                            <div className="space-y-3">
                              {pc.summary.notes.map((n: any, idx: number) => (
                                <div key={idx} className="p-4 bg-slate-50 rounded-xl space-y-1">
                                  <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-wider">
                                    <span>Progress Observation</span>
                                    <span>{n.date}</span>
                                  </div>
                                  <p className="text-xs text-slate-705 font-medium leading-relaxed">{n.text || n.summary}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {selectedSharedCaseMessage.attachedDiagnosis && (() => {
                  const ad = selectedSharedCaseMessage.attachedDiagnosis;
                  return (
                    <div className="space-y-6">
                      <div className="flex items-center gap-6 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                        <div className="w-14 h-14 bg-teal-600 text-white rounded-xl flex items-center justify-center font-black text-xl">
                          {ad.patientName.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-slate-800 dark:text-white">Diagnosis Report — {ad.patientName}</h4>
                          <p className="text-xs font-bold text-slate-400 mt-0.5">
                            MRN: <span className="text-[#1a6b6b]">{ad.patientMrn || ad.patientId}</span> • {ad.patientGender || '—'} • {ad.patientAge || '—'} Years
                          </p>
                        </div>
                      </div>

                      <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl font-mono text-xs text-slate-800 leading-relaxed whitespace-pre-wrap select-text max-h-[400px] overflow-y-auto">
                        {selectedSharedCaseMessage.body}
                      </div>

                      {/* Reference Attachment Section */}
                      <div className="bg-slate-50 dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-teal-50 dark:bg-teal-950/20 text-[#1a6b6b] dark:text-teal-400 rounded-xl">
                            <Paperclip size={20} />
                          </div>
                          <div>
                            <h5 className="text-sm font-bold text-slate-800 dark:text-white">Reference Attachment</h5>
                            <p className="text-xs text-slate-500">
                              {selectedSharedCaseMessage?.attachedDiagnosis?.attachmentName ? (
                                <span className="text-teal-600 dark:text-teal-400 font-bold">
                                  {selectedSharedCaseMessage?.attachedDiagnosis?.attachmentName}
                                </span>
                              ) : (
                                "No file attached to this reference view"
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Backing footer */}
              <div className="bg-slate-50 px-8 py-5 flex justify-end gap-3 border-t font-sans">
                {selectedSharedCaseMessage.attachedDiagnosis ? (
                  <>
                    <button 
                      onClick={() => setShowSharedCaseModal(false)}
                      className="px-5 py-2.5 text-xs text-slate-500 font-bold uppercase tracking-widest hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                    >
                      Close Report
                    </button>
                    <button 
                      onClick={() => {
                        const printWindow = window.open('', '_blank', 'width=800,height=600');
                        if (printWindow) {
                          printWindow.document.write(`
                            <html>
                              <head>
                                <title>Diagnosis Report - ${selectedSharedCaseMessage.attachedDiagnosis?.patientName}</title>
                                <style>
                                  body { font-family: sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; }
                                  pre { background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; font-family: monospace; white-space: pre-wrap; font-size: 14px; }
                                  h1 { color: #1a6b6b; border-bottom: 2px solid #1a6b6b; padding-bottom: 10px; margin-bottom: 25px; font-size: 24px; }
                                </style>
                              </head>
                              <body>
                                <h1>Clinical Diagnosis Report</h1>
                                <pre>${selectedSharedCaseMessage.body}</pre>
                                <div style="margin-top: 30px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #edf2f7; padding-top: 20px;">
                                  Generated by ICDSS • Confidential Medical Information
                                </div>
                              </body>
                            </html>
                          `);
                          printWindow.document.close();
                          printWindow.print();
                        }
                      }}
                      className="px-5 py-2.5 bg-slate-800 text-white text-xs font-bold uppercase tracking-widest hover:bg-slate-900 rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-slate-900/10 cursor-pointer animate-none"
                    >
                      <Printer size={14} /> Print Report
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={() => setShowSharedCaseModal(false)}
                      className="px-5 py-2.5 text-xs text-slate-500 font-bold uppercase tracking-widest hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                    >
                      Close Case View
                    </button>
                    <button 
                      onClick={() => handlePrintSharedCase(selectedSharedCaseMessage)}
                      className="px-5 py-2.5 bg-slate-800 text-white text-xs font-bold uppercase tracking-widest hover:bg-slate-900 rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-slate-900/10 cursor-pointer animate-none"
                    >
                      <Printer size={14} /> Print Case Summary
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[300]"
          >
            <div className="bg-slate-900 border border-slate-800 text-white px-8 py-4 rounded-[2rem] shadow-2xl flex items-center gap-4">
              <CheckCircle2 size={24} className="text-emerald-400" />
              <div className="flex flex-col">
                <span className="text-xs font-black uppercase tracking-widest leading-none">System Notification</span>
                <span className="text-[11px] font-bold text-slate-400 mt-1">{toast}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Messages;

