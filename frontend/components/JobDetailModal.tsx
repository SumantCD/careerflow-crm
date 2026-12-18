import React, { useState } from 'react';
import { JobApplication, NetworkingStatus, Contact, ContactNote, CompetencyRadarBenchmark, PipelineStage } from '../types';
import { calculateSkillMatchAndRadar } from '../services/gemini';
import { 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend 
} from 'recharts';
import { 
  X, 
  Building2, 
  FileEdit, 
  Send, 
  GraduationCap, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  Save, 
  Tag, 
  MapPin, 
  DollarSign, 
  UserCheck, 
  MessageSquare, 
  Mail, 
  Linkedin, 
  Lock, 
  Briefcase, 
  Sparkles, 
  CheckSquare, 
  AlertTriangle,
  Loader2
} from 'lucide-react';

interface JobDetailModalProps {
  job: JobApplication;
  contacts: Contact[];
  masterResume?: string;
  onClose: () => void;
  onSaveJobUpdates: (updated: Partial<JobApplication>) => void;
  onSaveContactNotes?: (jobId: string, updatedNotes: ContactNote[]) => void;
  onUpdateSpecificContact?: (contact: Contact) => void;
  onOpenTailor: () => void;
  onOpenOutreach: () => void;
  onOpenInterview: () => void;
  onOpenCloseRetro: () => void;
}

export const JobDetailModal: React.FC<JobDetailModalProps> = ({
  job,
  contacts,
  masterResume = '',
  onClose,
  onSaveJobUpdates,
  onSaveContactNotes,
  onUpdateSpecificContact,
  onOpenTailor,
  onOpenOutreach,
  onOpenInterview,
  onOpenCloseRetro
}) => {
  // Editable Core Role Attributes
  const [title, setTitle] = useState(job.title || '');
  const [location, setLocation] = useState(job.location || 'Remote / Hybrid');
  const [salaryRange, setSalaryRange] = useState(job.salaryRange || '');
  const [priority, setPriority] = useState<JobApplication['priority']>(job.priority || 'high');
  const [networkingStatus, setNetworkingStatus] = useState<NetworkingStatus>(job.networkingStatus || 'no_contact');
  const [keyRequirements, setKeyRequirements] = useState<string[]>(job.keyRequirements || []);
  const [newSkillTag, setNewSkillTag] = useState('');
  const [jobDescription, setJobDescription] = useState(job.jobDescription || '');

  // Radar Benchmarks & Match Score
  const [matchScore, setMatchScore] = useState<number>(job.matchScore || 80);
  const [radarData, setRadarData] = useState<CompetencyRadarBenchmark[]>(
    job.radarCompetencies || [
      { competency: 'System Architecture', candidateScore: 85, requiredBenchmark: 88, gapWarning: 'Verify high-scale queueing' },
      { competency: 'Hands-on Coding', candidateScore: 92, requiredBenchmark: 85, gapWarning: '' },
      { competency: 'Leadership', candidateScore: 80, requiredBenchmark: 80, gapWarning: '' },
      { competency: 'Domain Knowledge', candidateScore: 75, requiredBenchmark: 85, gapWarning: 'Enterprise compliance gap' },
      { competency: 'Communication', candidateScore: 90, requiredBenchmark: 85, gapWarning: '' }
    ]
  );
  const [isRegeneratingRadar, setIsRegeneratingRadar] = useState(false);

  // Separate Contact Management Section
  const [selectedContactId, setSelectedContactId] = useState(
    job.associatedContactId || job.hiringManagerId || ''
  );
  const activeContact = contacts.find((c) => c.id === selectedContactId);

  // Contact details & notes state
  const [contactPosition, setContactPosition] = useState(activeContact?.role || job.hiringManagerName || '');
  const [contactStatus, setContactStatus] = useState<Contact['status']>(activeContact?.status || 'to_contact');
  const [notes, setNotes] = useState<ContactNote[]>(
    activeContact?.notesList || job.contactNotes || []
  );
  const [newNoteText, setNewNoteText] = useState('');

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Check if Interview stage is active for STAR coaching shortcut
  const isInterviewStage = job.stage === 'interview';

  const handleAddSkillTag = () => {
    if (!newSkillTag.trim()) return;
    if (!keyRequirements.includes(newSkillTag.trim())) {
      const updated = [...keyRequirements, newSkillTag.trim()];
      setKeyRequirements(updated);
      setHasUnsavedChanges(true);
    }
    setNewSkillTag('');
  };

  const handleRemoveSkillTag = (tagToRemove: string) => {
    const updated = keyRequirements.filter((t) => t !== tagToRemove);
    setKeyRequirements(updated);
    setHasUnsavedChanges(true);
  };

  // Regenerate Match % and Competency Radar by comparing Key Skills vs Baseline Resume
  const handleRegenerateMatchAndRadar = async () => {
    setIsRegeneratingRadar(true);
    try {
      const result = await calculateSkillMatchAndRadar(
        keyRequirements,
        masterResume,
        title || job.title,
        job.organization
      );
      setMatchScore(result.matchScore);
      setRadarData(result.radarBenchmarks);
      setHasUnsavedChanges(true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRegeneratingRadar(false);
    }
  };

  const handleAddDiscussionNote = () => {
    if (!newNoteText.trim()) return;
    const newNote: ContactNote = {
      id: `note-${Date.now()}`,
      text: newNoteText.trim(),
      createdAt: new Date().toISOString()
    };
    const updatedNotes = [newNote, ...notes];
    setNotes(updatedNotes);
    setNewNoteText('');
    setHasUnsavedChanges(true);

    if (onSaveContactNotes) {
      onSaveContactNotes(job.id, updatedNotes);
    }
    if (activeContact && onUpdateSpecificContact) {
      onUpdateSpecificContact({
        ...activeContact,
        notesList: updatedNotes
      });
    }
  };

  const handleDeleteDiscussionNote = (noteId: string) => {
    const updatedNotes = notes.filter((n) => n.id !== noteId);
    setNotes(updatedNotes);
    setHasUnsavedChanges(true);

    if (onSaveContactNotes) {
      onSaveContactNotes(job.id, updatedNotes);
    }
    if (activeContact && onUpdateSpecificContact) {
      onUpdateSpecificContact({
        ...activeContact,
        notesList: updatedNotes
      });
    }
  };

  const handleContactSelection = (contactId: string) => {
    setSelectedContactId(contactId);
    setHasUnsavedChanges(true);
    const chosen = contacts.find((c) => c.id === contactId);
    if (chosen) {
      setContactPosition(chosen.role);
      setContactStatus(chosen.status);
      if (chosen.notesList) {
        setNotes(chosen.notesList);
      }
    }
  };

  const handleSaveAll = () => {
    onSaveJobUpdates({
      title: title.trim(),
      location: location.trim(),
      salaryRange: salaryRange.trim(),
      priority,
      networkingStatus,
      matchScore,
      radarCompetencies: radarData,
      associatedContactId: selectedContactId || undefined,
      hiringManagerName: activeContact ? activeContact.name : contactPosition.trim() || undefined,
      keyRequirements,
      jobDescription: jobDescription.trim(),
      contactNotes: notes
    });

    if (activeContact && onUpdateSpecificContact) {
      onUpdateSpecificContact({
        ...activeContact,
        role: contactPosition.trim(),
        status: contactStatus,
        notesList: notes
      });
    }

    setHasUnsavedChanges(false);
  };

  // Helper to render stage-specific action checklist
  const renderStageChecklist = (stage: PipelineStage) => {
    let items = [
      "Add, review and reach-out to contact",
      "Add notes for contact if any",
      "Update resume relevant to the role, check ATS score with the new changes",
      "Create the new version of resume in google drive ready to share and submit"
    ];

    if (stage === 'intake') {
      items = [
        "Add, review and reach-out to contact (recruiter or hiring manager)",
        "Add notes for contact if any initial touchpoints are logged",
        "Update the key skills required for this role below",
        "View the radar and regenerate match % comparing required skills vs baseline resume"
      ];
    } else if (stage === 'customize') {
      items = [
        "Add, review and reach-out to contact regarding role expectations",
        "Add notes for contact if any conversations have taken place",
        "Update resume relevant to the role, check ATS score with the new changes",
        "Create the new version of resume in google drive ready to share and submit"
      ];
    } else if (stage === 'submitted') {
      items = [
        "Review contact details and send 20-word networking attention snaps",
        "Add notes for contact interactions and log response status",
        "Schedule +7 day follow-up reminders in Google Calendar",
        "Keep the tailored Google Drive resume version ready for hiring team callbacks"
      ];
    } else if (stage === 'interview') {
      items = [
        "Review interviewers and hiring panel contacts",
        "Add notes for contact post-round debriefs and question highlights",
        "Practice behavioral STAR responses using Prep with Voice simulator",
        "Review and export STAR stories spreadsheet matrix before panel rounds"
      ];
    } else if (stage === 'closed') {
      items = [
        "Thank recruiters, hiring managers, and referral contacts",
        "Add notes for contact regarding offer negotiation or interview feedback",
        "For offers: input compensation structure and generate AI counter-offer script",
        "For rejections: synthesize lessons learned into CareerFlow Memory Bank"
      ];
    }

    return (
      <ol className="list-decimal pl-4 space-y-1 text-slate-700 font-medium">
        {items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ol>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 uppercase">
                {job.stage} STAGE
              </span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                job.stage === 'interview' || job.stage === 'closed' ? 'bg-emerald-100 text-emerald-800' :
                job.slaStatus === 'red' ? 'bg-rose-100 text-rose-800' :
                job.slaStatus === 'yellow' ? 'bg-amber-100 text-amber-800' :
                'bg-emerald-100 text-emerald-800'
              }`}>
                {job.stage === 'interview' || job.stage === 'closed' ? 'SLA Cleared' : job.slaStatus === 'red' ? 'SLA Breached' : 'SLA On Track'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">{title || job.title}</h2>
            <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              {job.organization} • Match: <strong className="text-indigo-600">{matchScore}%</strong>
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-200 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-sm">

          {/* Stage Action Guide Description Box - Dynamic per Stage */}
          <div className="p-4 bg-indigo-50/80 border border-indigo-200 rounded-xl space-y-1.5 text-xs text-indigo-950">
            <div className="font-extrabold flex items-center gap-1.5 text-indigo-900">
              <CheckSquare className="w-4 h-4 text-indigo-600" />
              Stage Action Checklist ({job.stage.toUpperCase()}):
            </div>
            {renderStageChecklist(job.stage)}
          </div>
          
          {/* Quick Stage Shortcuts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={onOpenTailor}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 flex flex-col items-center text-center gap-1 text-xs font-semibold text-slate-700 transition-all"
            >
              <FileEdit className="w-4 h-4 text-indigo-600" />
              Customize Resume
            </button>

            <button
              onClick={onOpenOutreach}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 flex flex-col items-center text-center gap-1 text-xs font-semibold text-slate-700 transition-all"
            >
              <Send className="w-4 h-4 text-indigo-600" />
              20-Word Snaps
            </button>

            {/* STAR Coaching Button: Disabled unless stage is 'interview' */}
            <button
              onClick={isInterviewStage ? onOpenInterview : undefined}
              disabled={!isInterviewStage}
              className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1 text-xs font-semibold transition-all ${
                isInterviewStage
                  ? 'border-purple-300 bg-purple-50/60 hover:bg-purple-100/70 text-purple-800 cursor-pointer shadow-sm'
                  : 'border-slate-200 bg-slate-100/60 text-slate-400 cursor-not-allowed opacity-60'
              }`}
              title={
                isInterviewStage
                  ? 'Launch Voice Mock & STAR Sheets'
                  : 'STAR Coaching is disabled until this tile is moved under the Interview stage'
              }
            >
              <div className="flex items-center gap-1">
                <GraduationCap className={`w-4 h-4 ${isInterviewStage ? 'text-purple-600' : 'text-slate-400'}`} />
                {!isInterviewStage && <Lock className="w-3 h-3 text-slate-400" />}
              </div>
              <span>STAR Coaching</span>
              <span className="text-[10px] font-normal text-slate-400">
                {isInterviewStage ? 'Active' : 'Locked (Interview only)'}
              </span>
            </button>

            <button
              onClick={onOpenCloseRetro}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 flex flex-col items-center text-center gap-1 text-xs font-semibold text-slate-700 transition-all"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Close / Retro
            </button>
          </div>

          {/* Section 1: Core Role Attributes */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-indigo-600" />
              Job Attributes & Compensation
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Target Job Title</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Frontend Architect"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => {
                    setPriority(e.target.value as any);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent Priority</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Remote (US) or San Francisco, CA"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1 flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-emerald-600" />
                  Target Compensation
                </label>
                <input
                  type="text"
                  placeholder="e.g. $180,000 - $220,000"
                  value={salaryRange}
                  onChange={(e) => {
                    setSalaryRange(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Networking Status</label>
                <select
                  value={networkingStatus}
                  onChange={(e) => {
                    setNetworkingStatus(e.target.value as any);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800"
                >
                  <option value="no_contact">🔴 No Contact / Silent</option>
                  <option value="contact_identified">🟡 Contact Identified</option>
                  <option value="outreach_sent">🔵 Outreach Sent</option>
                  <option value="replied">🟢 Replied & Conversing</option>
                  <option value="referral_secured">⭐ Referral Secured</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Dedicated Contact & Discussion Notes Tracking */}
          <div className="p-4 bg-white border border-indigo-200/80 rounded-xl shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-950 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-indigo-600" />
                  Assigned Contact & Discussion Tracking
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Track recruiter or hiring manager position, status, and conversation logs.
                </p>
              </div>

              {activeContact && (
                <div className="flex items-center gap-2 text-xs">
                  {activeContact.email && (
                    <a href={`mailto:${activeContact.email}`} className="flex items-center gap-1 text-indigo-600 hover:underline">
                      <Mail className="w-3.5 h-3.5" />
                      Email
                    </a>
                  )}
                  {activeContact.linkedinUrl && (
                    <a href={activeContact.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-indigo-600 hover:underline">
                      <Linkedin className="w-3.5 h-3.5" />
                      LinkedIn
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Select Point of Contact</label>
                <select
                  value={selectedContactId}
                  onChange={(e) => handleContactSelection(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800"
                >
                  <option value="">-- No contact selected --</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.role} @ {c.organization})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Position / Title</label>
                <input
                  type="text"
                  placeholder="e.g. Engineering Director / Recruiter"
                  value={contactPosition}
                  onChange={(e) => {
                    setContactPosition(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Contact Status</label>
                <select
                  value={contactStatus}
                  onChange={(e) => {
                    setContactStatus(e.target.value as any);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800"
                >
                  <option value="to_contact">To Contact</option>
                  <option value="contacted">Contacted</option>
                  <option value="responsive">Responsive</option>
                  <option value="unresponsive">Unresponsive</option>
                </select>
              </div>
            </div>

            {/* Discussion Notes Area */}
            <div className="pt-2 border-t border-slate-100 space-y-2.5">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                Discussion & Touchpoint Notes ({notes.length})
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add note on discussion (e.g. Discussed team roadmap and latency goals; follow-up scheduled)..."
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddDiscussionNote();
                    }
                  }}
                  className="flex-1 text-xs p-2 rounded-lg border border-slate-300 bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddDiscussionNote}
                  disabled={!newNoteText.trim()}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 disabled:opacity-50 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Note
                </button>
              </div>

              {/* Notes List */}
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {notes.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-1">
                    No discussion notes recorded yet. Type a note above to track conversations with this contact.
                  </p>
                ) : (
                  notes.map((note) => (
                    <div key={note.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-start justify-between gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">
                          {new Date(note.createdAt).toLocaleString()}
                        </span>
                        <p className="text-slate-800 font-medium mt-0.5">{note.text}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteDiscussionNote(note.id)}
                        className="text-slate-400 hover:text-rose-600 p-1"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Key Skills Requirements & Competency Radar Matching */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-indigo-600" />
                  Key Skills Requirements ({keyRequirements.length})
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add, edit or delete specific skills, then regenerate radar and match % against your baseline resume.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRegenerateMatchAndRadar}
                disabled={isRegeneratingRadar}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm disabled:opacity-50 shrink-0"
              >
                {isRegeneratingRadar ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Calculating Match...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Regenerate Match & Radar
                  </>
                )}
              </button>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
              {keyRequirements.map((req, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200"
                >
                  {req}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkillTag(req)}
                    className="p-0.5 hover:text-rose-600 rounded"
                    title="Remove skill"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            {/* Add Skill Input */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add skill tag (e.g. Distributed Caching, SOC2, Go, Kafka)..."
                value={newSkillTag}
                onChange={(e) => setNewSkillTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkillTag();
                  }
                }}
                className="flex-1 text-xs p-2 rounded-lg border border-slate-300 bg-white"
              />
              <button
                type="button"
                onClick={handleAddSkillTag}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Skill
              </button>
            </div>

            {/* Competency Radar Graph */}
            <div className="pt-3 border-t border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Competency Radar (Key Skills vs Baseline Resume)
                </h5>
                <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                  {matchScore}% Resume Match
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-4 bg-white p-3 rounded-xl border border-slate-200">
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="competency" tick={{ fill: '#475569', fontSize: 10 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                      <Radar name="Candidate" dataKey="candidateScore" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
                      <Radar name="Required Benchmark" dataKey="requiredBenchmark" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-600 block mb-1">Evaluated Skill Clusters:</span>
                  {radarData.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs p-1.5 rounded bg-slate-50 border border-slate-100">
                      <span className="font-semibold text-slate-800">{item.competency}</span>
                      {item.candidateScore >= item.requiredBenchmark ? (
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Ready ({item.candidateScore}%)
                        </span>
                      ) : (
                        <span className="text-amber-700 font-bold flex items-center gap-1" title={item.gapWarning}>
                          <AlertTriangle className="w-3.5 h-3.5" /> Gap ({item.requiredBenchmark - item.candidateScore}pts)
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Editable Job Description Context */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
              Job Description Context (Raw Ingested Text)
            </label>
            <textarea
              rows={5}
              value={jobDescription}
              onChange={(e) => {
                setJobDescription(e.target.value);
                setHasUnsavedChanges(true);
              }}
              placeholder="Full text of responsibilities and qualifications..."
              className="w-full p-3 rounded-xl border border-slate-300 text-xs text-slate-800 font-sans leading-relaxed"
            />
          </div>

        </div>

        {/* Footer with Save Action */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {hasUnsavedChanges ? '⚠️ You have unsaved role edits' : 'All settings up to date'}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200"
            >
              Close
            </button>
            <button
              onClick={handleSaveAll}
              disabled={!hasUnsavedChanges}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md disabled:opacity-50 flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              Save Updates
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
