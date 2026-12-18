import React, { useState } from 'react';
import { JobApplication, FollowUpReminder, Contact } from '../types';
import { generateTwentyWordPitches } from '../services/gemini';
import { X, Send, Sparkles, Copy, Calendar, Bell, Plus, Check } from 'lucide-react';

interface OutreachModalProps {
  job: JobApplication;
  contacts: Contact[];
  onClose: () => void;
  onUpdateJob: (updated: Partial<JobApplication>) => void;
}

export const OutreachModal: React.FC<OutreachModalProps> = ({ job, contacts, onClose, onUpdateJob }) => {
  const [pitches, setPitches] = useState<string[]>(job.twentyWordPitches || []);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGeneratePitches = async () => {
    setIsGenerating(true);
    const gen = await generateTwentyWordPitches(job.title, job.organization, 'Recruiter', 'Cloud Scale');
    setPitches(gen);
    setIsGenerating(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4">
        <div className="flex justify-between items-center pb-2 border-b">
          <h2 className="text-base font-bold">Outreach Snaps (&lt;20 words) for {job.organization}</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>

        <button onClick={handleGeneratePitches} disabled={isGenerating} className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold">
          {isGenerating ? 'Generating...' : 'Generate 20-Word Snaps'}
        </button>

        <div className="space-y-2">
          {pitches.map((p, i) => (
            <div key={i} className="p-3 bg-slate-50 border rounded-xl text-xs flex justify-between items-center">
              <span>"{p}"</span>
              <button onClick={() => navigator.clipboard.writeText(p)} className="text-indigo-600 font-bold ml-2 shrink-0">Copy</button>
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button onClick={() => { onUpdateJob({ twentyWordPitches: pitches, stage: 'submitted' }); onClose(); }} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl">Save & Submit</button>
        </div>
      </div>
    </div>
  );
};