import React, { useState } from 'react';
import { JobApplication, NetworkingStatus } from '../types';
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
  Tag
} from 'lucide-react';

interface JobDetailModalProps {
  job: JobApplication;
  onClose: () => void;
  onSaveJobUpdates: (updated: Partial<JobApplication>) => void;
  onOpenTailor: () => void;
  onOpenOutreach: () => void;
  onOpenInterview: () => void;
  onOpenCloseRetro: () => void;
}

export const JobDetailModal: React.FC<JobDetailModalProps> = ({
  job,
  onClose,
  onSaveJobUpdates,
  onOpenTailor,
  onOpenOutreach,
  onOpenInterview,
  onOpenCloseRetro
}) => {
  // Editable fields
  const [priority, setPriority] = useState<JobApplication['priority']>(job.priority || 'high');
  const [hiringManagerName, setHiringManagerName] = useState(job.hiringManagerName || '');
  const [networkingStatus, setNetworkingStatus] = useState<NetworkingStatus>(job.networkingStatus || 'no_contact');
  const [keyRequirements, setKeyRequirements] = useState<string[]>(job.keyRequirements || []);
  const [newSkillTag, setNewSkillTag] = useState('');
  const [jobDescription, setJobDescription] = useState(job.jobDescription || '');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const handleAddSkillTag = () => {
    if (!newSkillTag.trim()) return;
    if (!keyRequirements.includes(newSkillTag.trim())) {
      setKeyRequirements([...keyRequirements, newSkillTag.trim()]);
      setHasUnsavedChanges(true);
    }
    setNewSkillTag('');
  };

  const handleRemoveSkillTag = (tagToRemove: string) => {
    setKeyRequirements(keyRequirements.filter((t) => t !== tagToRemove));
    setHasUnsavedChanges(true);
  };

  const handleSaveAll = () => {
    onSaveJobUpdates({
      priority,
      hiringManagerName: hiringManagerName.trim(),
      networkingStatus,
      keyRequirements,
      jobDescription: jobDescription.trim()
    });
    setHasUnsavedChanges(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 uppercase">
                {job.stage} STAGE
              </span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                job.slaStatus === 'red' ? 'bg-rose-100 text-rose-800' :
                job.slaStatus === 'yellow' ? 'bg-amber-100 text-amber-800' :
                'bg-emerald-100 text-emerald-800'
              }`}>
                {job.stage === 'interview' || job.stage === 'closed' ? 'SLA Cleared' : job.slaStatus === 'red' ? 'SLA Breached' : 'SLA On Track'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">{job.title}</h2>
            <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              {job.organization} • Match: <strong className="text-indigo-600">{job.matchScore}%</strong>
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-200 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-sm">
          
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

            <button
              onClick={onOpenInterview}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-purple-400 hover:bg-purple-50/50 flex flex-col items-center text-center gap-1 text-xs font-semibold text-slate-700 transition-all"
            >
              <GraduationCap className="w-4 h-4 text-purple-600" />
              STAR Coaching
            </button>

            <button
              onClick={onOpenCloseRetro}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 flex flex-col items-center text-center gap-1 text-xs font-semibold text-slate-700 transition-all"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Close / Retro
            </button>
          </div>

          {/* Editable Controls Grid: Priority, Hiring Manager & Networking Status */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Role CRM Settings & Networking Status
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {/* Priority Dropdown */}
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

              {/* Target Hiring Manager */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Hiring Manager / Lead</label>
                <input
                  type="text"
                  placeholder="e.g. Director of Infrastructure"
                  value={hiringManagerName}
                  onChange={(e) => {
                    setHiringManagerName(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-800"
                />
              </div>

              {/* Networking Status Dropdown */}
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

          {/* Editable Key Skills Requirements (Add, Edit, Delete tags) */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-2">
              <Tag className="w-3.5 h-3.5 text-indigo-600" />
              Key Skills Requirements ({keyRequirements.length})
            </label>

            <div className="flex flex-wrap gap-1.5 mb-2.5">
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

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add skill tag (e.g. Distributed Caching, SOC2, Go)..."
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
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Skill
              </button>
            </div>
          </div>

          {/* Editable Job Description Context */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
              Job Description Context (Raw Ingested Text)
            </label>
            <textarea
              rows={6}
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
