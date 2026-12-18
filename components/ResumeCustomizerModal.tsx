import React, { useState } from 'react';
import { JobApplication, ResumeRevision, AtsMatchAnalysis } from '../types';
import { customizeResumeSuggestions, evaluateAtsMatch } from '../services/gemini';
import { X, Sparkles, Check, Copy, ExternalLink, FileText, FileCheck2, RefreshCw, ShieldCheck } from 'lucide-react';

interface ResumeCustomizerModalProps {
  job: JobApplication;
  masterResume: string;
  onClose: () => void;
  onSaveCustomizations: (updatedRevisions: ResumeRevision[], missingGaps: string[], docUrl?: string, atsAnalysis?: AtsMatchAnalysis) => void;
}

export const ResumeCustomizerModal: React.FC<ResumeCustomizerModalProps> = ({ job, masterResume, onClose, onSaveCustomizations }) => {
  const [revisions, setRevisions] = useState<ResumeRevision[]>(job.resumeCustomizations || []);
  const [isLoading, setIsLoading] = useState<boolean>(revisions.length === 0);
  const [googleDocUrl, setGoogleDocUrl] = useState<string>(job.tailoredGoogleDocUrl || `https://docs.google.com/document/d/doc-${job.id.slice(0, 12)}/edit?usp=sharing`);
  const [atsAnalysis, setAtsAnalysis] = useState<AtsMatchAnalysis | null>(job.atsAnalysis || null);

  React.useEffect(() => {
    if (revisions.length === 0) {
      customizeResumeSuggestions(job.jobDescription, masterResume).then((revs) => {
        setRevisions(revs);
        setIsLoading(false);
      });
    }
  }, []);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[94vh] flex flex-col border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-6 border-b flex items-center justify-between bg-slate-50">
          <h2 className="text-lg font-bold text-slate-900">Customize Profile: {job.title} at {job.organization}</h2>
          <button onClick={onClose} className="p-2 text-slate-500"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between p-3.5 bg-indigo-50 border border-indigo-200 rounded-xl text-xs">
            <span>Tailored Doc: <a href={googleDocUrl} target="_blank" rel="noreferrer" className="text-indigo-600 underline font-bold">Open Google Docs (Suggestion Mode)</a></span>
          </div>

          {isLoading ? <p className="text-center py-10 text-xs text-slate-500">Generating surgical inline suggestions...</p> : (
            <div className="space-y-3">
              {revisions.map((rev) => (
                <div key={rev.id} className={`p-3.5 rounded-xl border ${rev.accepted ? 'bg-emerald-50 border-emerald-300' : 'bg-white'}`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold uppercase text-indigo-600">{rev.isMissingDealbreaker ? 'Dealbreaker Match' : 'Keyword Match'}</span>
                    <button onClick={() => setRevisions(revisions.map(r => r.id === rev.id ? {...r, accepted: !r.accepted} : r))} className="text-xs font-bold px-2 py-1 rounded bg-slate-100">
                      {rev.accepted ? 'Accepted' : 'Accept Edit'}
                    </button>
                  </div>
                  <p className="text-xs line-through text-slate-400">{rev.originalSnippet}</p>
                  <p className="text-xs font-semibold text-slate-900 mt-1">{rev.tailoredSnippet}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t bg-slate-50 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-xs font-semibold">Cancel</button>
          <button onClick={() => { onSaveCustomizations(revisions, job.missingDealbreakers || [], googleDocUrl, atsAnalysis || undefined); onClose(); }} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold">Save Customizations</button>
        </div>
      </div>
    </div>
  );
};