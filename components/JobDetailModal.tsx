import React from 'react';
import { JobApplication } from '../types';
import { X, Building2, FileEdit, Send, GraduationCap, CheckCircle2 } from 'lucide-react';

interface JobDetailModalProps {
  job: JobApplication;
  onClose: () => void;
  onOpenTailor: () => void;
  onOpenOutreach: () => void;
  onOpenInterview: () => void;
  onOpenCloseRetro: () => void;
}

export const JobDetailModal: React.FC<JobDetailModalProps> = ({
  job, onClose, onOpenTailor, onOpenOutreach, onOpenInterview, onOpenCloseRetro
}) => {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 uppercase">{job.stage}</span>
            <h2 className="text-xl font-bold text-slate-900 mt-1">{job.title}</h2>
            <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" /> {job.organization} • Match: <strong>{job.matchScore}%</strong>
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-200 text-slate-500"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-sm">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button onClick={onOpenTailor} className="p-2.5 rounded-xl border hover:bg-indigo-50 flex flex-col items-center gap-1 text-xs font-semibold">
              <FileEdit className="w-4 h-4 text-indigo-600" /> Customize Resume
            </button>
            <button onClick={onOpenOutreach} className="p-2.5 rounded-xl border hover:bg-indigo-50 flex flex-col items-center gap-1 text-xs font-semibold">
              <Send className="w-4 h-4 text-indigo-600" /> 20-Word Snaps
            </button>
            <button onClick={onOpenInterview} className="p-2.5 rounded-xl border hover:bg-purple-50 flex flex-col items-center gap-1 text-xs font-semibold">
              <GraduationCap className="w-4 h-4 text-purple-600" /> STAR Coaching
            </button>
            <button onClick={onOpenCloseRetro} className="p-2.5 rounded-xl border hover:bg-emerald-50 flex flex-col items-center gap-1 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Close / Retro
            </button>
          </div>

          <div className="p-3.5 bg-slate-50 border rounded-xl space-y-1.5 text-xs">
            <div><strong>Hiring Manager:</strong> {job.hiringManagerName || 'Role Lead'}</div>
            <div><strong>Networking:</strong> {job.networkingStatus}</div>
            <div><strong>Intake Date:</strong> {new Date(job.intakeDate).toLocaleDateString()}</div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Job Description Context</h4>
            <div className="p-3 bg-slate-50 rounded-xl border text-xs max-h-48 overflow-y-auto whitespace-pre-wrap">{job.jobDescription}</div>
          </div>
        </div>

        <div className="p-4 border-t bg-slate-50 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-200 font-semibold text-xs">Close</button>
        </div>
      </div>
    </div>
  );
};