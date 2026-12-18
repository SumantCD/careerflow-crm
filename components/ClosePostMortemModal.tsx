import React, { useState } from 'react';
import { JobApplication, ApplicationOutcome, OfferDetails } from '../types';
import { analyzePostMortem, generateCounterOfferScript } from '../services/gemini';
import { X, Brain, CheckCircle2, DollarSign } from 'lucide-react';

interface ClosePostMortemModalProps {
  job: JobApplication;
  onClose: () => void;
  onFinalizeClosure: (outcome: ApplicationOutcome, userNotes: string, missedGaps: string[], synthesizedLearning: string, offerDetails?: OfferDetails) => void;
}

export const ClosePostMortemModal: React.FC<ClosePostMortemModalProps> = ({ job, onClose, onFinalizeClosure }) => {
  const [outcome, setOutcome] = useState<ApplicationOutcome>(job.outcome || 'rejected');
  const [notes, setNotes] = useState(job.retroUserNotes || '');

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4">
        <div className="flex justify-between items-center pb-2 border-b">
          <h2 className="text-base font-bold">Closure & Post-Mortem: {job.title}</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button onClick={() => setOutcome('offer')} className={`p-2.5 rounded-xl border text-xs font-bold ${outcome === 'offer' ? 'bg-emerald-50 border-emerald-500' : ''}`}>Offer 🎉</button>
          <button onClick={() => setOutcome('rejected')} className={`p-2.5 rounded-xl border text-xs font-bold ${outcome === 'rejected' ? 'bg-rose-50 border-rose-500' : ''}`}>Rejected</button>
          <button onClick={() => setOutcome('withdrawn')} className={`p-2.5 rounded-xl border text-xs font-bold ${outcome === 'withdrawn' ? 'bg-slate-100' : ''}`}>Withdrawn</button>
        </div>

        <textarea rows={3} placeholder="Reflections & interview feedback..." value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full text-xs p-3 border rounded-xl" />

        <div className="pt-2 flex justify-end">
          <button onClick={() => { onFinalizeClosure(outcome, notes, [], 'Focus on business metrics in senior interviews'); onClose(); }} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold">Save Archive</button>
        </div>
      </div>
    </div>
  );
};