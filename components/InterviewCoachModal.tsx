import React, { useState } from 'react';
import { JobApplication, StarStory, VoiceCritique } from '../types';
import { generateStarStories, critiqueVoiceResponse } from '../services/gemini';
import { X, GraduationCap, Mic, Volume2, FileSpreadsheet, Check } from 'lucide-react';

interface InterviewCoachModalProps {
  job: JobApplication;
  masterResume: string;
  onClose: () => void;
  onSaveInterviewData: (stories: StarStory[], sheetUrl?: string, voiceCritiques?: VoiceCritique[]) => void;
}

export const InterviewCoachModal: React.FC<InterviewCoachModalProps> = ({ job, masterResume, onClose, onSaveInterviewData }) => {
  const [stories, setStories] = useState<StarStory[]>(job.starStories || []);
  const [transcript, setTranscript] = useState('');
  const [critiques, setCritiques] = useState<VoiceCritique[]>(job.voiceCritiques || []);

  const handleScore = async () => {
    if (!transcript) return;
    const crit = await critiqueVoiceResponse("Tell me about a time you solved an outage.", transcript);
    setCritiques([{ ...crit, id: `crit-${Date.now()}` }, ...critiques]);
    setTranscript('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-4">
        <div className="flex justify-between items-center pb-2 border-b">
          <h2 className="text-base font-bold flex items-center gap-2"><GraduationCap className="w-5 h-5 text-purple-600" /> Voice Mock Simulator & STAR Matrix</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>

        <div className="p-3 bg-purple-50 rounded-xl text-xs">
          <strong>Question:</strong> Tell me about a time you resolved a major production outage or scalability bottleneck.
        </div>

        <textarea rows={3} placeholder="Speak or type your answer..." value={transcript} onChange={(e) => setTranscript(e.target.value)} className="w-full text-xs p-3 border rounded-xl" />

        <button onClick={handleScore} className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-semibold">Score STAR Delivery</button>

        {critiques.length > 0 && (
          <div className="p-3 bg-slate-50 border rounded-xl text-xs">
            <p className="font-bold text-purple-900">Score: {critiques[0].score}/10</p>
            <p className="mt-1 text-slate-700">{critiques[0].feedback}</p>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button onClick={() => { onSaveInterviewData(stories, undefined, critiques); onClose(); }} className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-semibold">Save Prep</button>
        </div>
      </div>
    </div>
  );
};