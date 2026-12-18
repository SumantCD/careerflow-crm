import React, { useState, useRef } from 'react';
import { JobApplication, StarStory, VoiceCritique } from '../types';
import { generateStarStories, critiqueVoiceResponse, fetchCompanyDossier } from '../services/gemini';
import { 
  X, 
  GraduationCap, 
  Mic, 
  MicOff, 
  Volume2, 
  FileSpreadsheet, 
  Sparkles, 
  Check, 
  Globe, 
  RefreshCw, 
  Award, 
  ExternalLink,
  MessageSquare,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';

interface InterviewCoachModalProps {
  job: JobApplication;
  masterResume: string;
  onClose: () => void;
  onBackToStageTile?: () => void;
  onSaveInterviewData: (
    stories: StarStory[], 
    sheetUrl?: string, 
    voiceCritiques?: VoiceCritique[]
  ) => void;
}

const SAMPLE_QUESTIONS = [
  "Tell me about a time you handled a critical production outage or scalability bottleneck.",
  "Describe a situation where product leadership pushed back on your technical architecture. How did you resolve it?",
  "How do you mentor senior engineers and foster technical excellence across multiple pods?"
];

export const InterviewCoachModal: React.FC<InterviewCoachModalProps> = ({
  job,
  masterResume,
  onClose,
  onBackToStageTile,
  onSaveInterviewData
}) => {
  const [activeTab, setActiveTab] = useState<'voice_mock' | 'star_sheets' | 'company_dossier'>('voice_mock');
  const [stories, setStories] = useState<StarStory[]>(job.starStories || []);
  const [critiques, setCritiques] = useState<VoiceCritique[]>(job.voiceCritiques || []);
  const [sheetUrl, setSheetUrl] = useState<string>(
    job.exportedGoogleSheetUrl || `https://docs.google.com/spreadsheets/d/star-${job.id.slice(0, 10)}/edit`
  );

  // Voice Mock Simulator State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Company Dossier Search State
  const [dossier, setDossier] = useState(job.companyDossier || null);
  const [isFetchingDossier, setIsFetchingDossier] = useState(false);

  React.useEffect(() => {
    if (stories.length === 0) {
      handleGenerateStories();
    }
    if (!dossier) {
      handleFetchDossier();
    }
  }, []);

  const handleGenerateStories = async () => {
    try {
      const generated = await generateStarStories(
        job.title,
        job.organization,
        job.jobDescription,
        masterResume
      );
      setStories(generated);
    } catch (e) {
      console.error(e);
    }
  };

  const handleFetchDossier = async () => {
    setIsFetchingDossier(true);
    try {
      const res = await fetchCompanyDossier(job.organization, job.title);
      setDossier(res as any);
    } catch (e) {
      console.error(e);
    } finally {
      setIsFetchingDossier(false);
    }
  };

  // Web Speech API Voice Recognition
  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. You can type or simulate response.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let currentText = '';
        for (let i = 0; i < event.results.length; i++) {
          currentText += event.results[i][0].transcript;
        }
        setTranscript(currentText);
      };

      recognition.onerror = (e: any) => {
        console.error('Speech recognition error:', e);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsListening(true);
    } catch (err) {
      console.error(err);
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleEvaluateVoice = async () => {
    if (!transcript.trim()) return;
    setIsEvaluating(true);
    const question = SAMPLE_QUESTIONS[currentQuestionIdx];

    try {
      const critique = await critiqueVoiceResponse(question, transcript);
      const newCritique: VoiceCritique = {
        ...critique,
        id: `crit-${Date.now()}`
      };
      setCritiques((prev) => [newCritique, ...prev]);

      // Speak verbal feedback
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(critique.feedback);
        utter.rate = 1.05;
        window.speechSynthesis.speak(utter);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsEvaluating(false);
      setTranscript('');
    }
  };

  const handleSaveAndDone = () => {
    onSaveInterviewData(stories, sheetUrl, critiques);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[94vh] flex flex-col border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            {onBackToStageTile && (
              <button
                type="button"
                onClick={onBackToStageTile}
                className="p-2 rounded-xl bg-white hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors shadow-sm"
                title="Back to Role Stage Tile"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Interview Prep & Interactive Voice Simulator
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Voice STAR drills, Google Sheets story matrix, and Google Search company dossiers for <strong className="text-slate-800">{job.organization}</strong>.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-200 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-white px-4 sm:px-6 gap-2 text-xs font-bold">
          <button
            onClick={() => setActiveTab('voice_mock')}
            className={`py-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'voice_mock'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Mic className="w-4 h-4" />
            Audio Voice Simulator & Scoring
          </button>

          <button
            onClick={() => setActiveTab('star_sheets')}
            className={`py-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'star_sheets'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            STAR Sheets Matrix ({stories.length})
          </button>

          <button
            onClick={() => setActiveTab('company_dossier')}
            className={`py-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'company_dossier'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Globe className="w-4 h-4" />
            Company Intelligence Dossier
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* TAB 1: Voice Mock */}
          {activeTab === 'voice_mock' && (
            <div className="space-y-5">
              {/* Question Card */}
              <div className="p-5 bg-purple-50/60 border border-purple-200 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-purple-800">
                    Question {currentQuestionIdx + 1} of {SAMPLE_QUESTIONS.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if ('speechSynthesis' in window) {
                          const utter = new SpeechSynthesisUtterance(SAMPLE_QUESTIONS[currentQuestionIdx]);
                          window.speechSynthesis.speak(utter);
                        }
                      }}
                      className="p-1.5 rounded-lg bg-white border border-purple-200 text-purple-700 hover:bg-purple-100"
                      title="Read Question Aloud"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setCurrentQuestionIdx((prev) => (prev + 1) % SAMPLE_QUESTIONS.length)}
                      className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-purple-200 text-purple-700"
                    >
                      Next Question
                    </button>
                  </div>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  "{SAMPLE_QUESTIONS[currentQuestionIdx]}"
                </h3>
              </div>

              {/* Recording / Transcript Area */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Your Spoken STAR Response
                  </span>

                  <div className="flex items-center gap-2">
                    {!isListening ? (
                      <button
                        onClick={startSpeechRecognition}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-md shadow-purple-200 transition-all"
                      >
                        <Mic className="w-4 h-4" />
                        Start Speaking
                      </button>
                    ) : (
                      <button
                        onClick={stopSpeechRecognition}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-md animate-pulse"
                      >
                        <MicOff className="w-4 h-4" />
                        Stop Recording
                      </button>
                    )}

                    <button
                      onClick={handleEvaluateVoice}
                      disabled={isEvaluating || !transcript.trim()}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isEvaluating ? 'Evaluating STAR...' : 'Score Response'}
                    </button>
                  </div>
                </div>

                <textarea
                  rows={4}
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Click 'Start Speaking' to speak your answer, or type your response here for critique..."
                  className="w-full text-sm rounded-xl border border-slate-300 p-3.5 text-slate-800 focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Critiques History */}
              {critiques.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    STAR Delivery Critiques & Verbal Scoring ({critiques.length})
                  </h4>

                  {critiques.map((crit) => (
                    <div key={crit.id} className="p-4 bg-white border border-purple-200 rounded-2xl shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">Q: {crit.question}</span>
                        <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 font-extrabold text-xs">
                          <Award className="w-3.5 h-3.5 text-purple-600" />
                          {crit.score} / 10 STAR Score
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div className="p-2 bg-slate-50 rounded-lg">
                          <span className="font-bold text-slate-500 block">Situation:</span>
                          <span className="text-slate-800">{crit.starBreakdown.situation}</span>
                        </div>
                        <div className="p-2 bg-slate-50 rounded-lg">
                          <span className="font-bold text-slate-500 block">Task:</span>
                          <span className="text-slate-800">{crit.starBreakdown.task}</span>
                        </div>
                        <div className="p-2 bg-purple-50 rounded-lg">
                          <span className="font-bold text-purple-700 block">Action (Focus):</span>
                          <span className="text-slate-900 font-medium">{crit.starBreakdown.action}</span>
                        </div>
                        <div className="p-2 bg-emerald-50 rounded-lg">
                          <span className="font-bold text-emerald-800 block">Result (Metrics):</span>
                          <span className="text-emerald-950 font-semibold">{crit.starBreakdown.result}</span>
                        </div>
                      </div>

                      <div className="p-2.5 bg-slate-50 rounded-xl text-xs text-slate-700">
                        <strong>Coach Feedback:</strong> {crit.feedback}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: STAR Sheets */}
          {activeTab === 'star_sheets' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-slate-800">Exported Google Sheets Matrix</span>
                </div>
                <a
                  href={sheetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open in Google Sheets
                </a>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-3 w-40">Competency</th>
                        <th className="p-3 w-1/4">Situation</th>
                        <th className="p-3 w-1/5">Task</th>
                        <th className="p-3 w-1/4">Action</th>
                        <th className="p-3 w-1/4">Result</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {stories.map((story) => (
                        <tr key={story.id} className="hover:bg-purple-50/40 bg-white">
                          <td className="p-3 font-bold text-purple-900 align-top">
                            {story.competency}
                            <span className="block text-[10px] text-slate-400 font-normal mt-1">
                              {story.relevanceTag}
                            </span>
                          </td>
                          <td className="p-3 text-slate-700 align-top leading-relaxed">{story.situation}</td>
                          <td className="p-3 text-slate-700 align-top leading-relaxed">{story.task}</td>
                          <td className="p-3 text-slate-800 font-medium align-top leading-relaxed">{story.action}</td>
                          <td className="p-3 text-emerald-800 font-semibold align-top leading-relaxed">{story.result}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Company Dossier */}
          {activeTab === 'company_dossier' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-indigo-600" />
                    Company Intelligence Dossier (Google Search Grounded)
                  </h3>
                  <p className="text-xs text-slate-500">Live web intelligence and questions to ask the hiring team.</p>
                </div>
                <button
                  onClick={handleFetchDossier}
                  disabled={isFetchingDossier}
                  className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetchingDossier ? 'animate-spin' : ''}`} />
                  Refresh Dossier
                </button>
              </div>

              {isFetchingDossier ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  Retrieving recent earnings, executive announcements & market updates...
                </div>
              ) : dossier ? (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-2">
                    <span className="font-bold text-slate-800 block">Executive Focus & Market Position:</span>
                    <p className="text-slate-700 leading-relaxed">{dossier.summary}</p>
                  </div>

                  <div className="p-4 bg-indigo-50/60 border border-indigo-200 rounded-xl text-xs space-y-2">
                    <span className="font-bold text-indigo-900 block">Strategic Questions to Ask Interviewers:</span>
                    <ul className="space-y-2">
                      {dossier.strategicQuestions.map((q, idx) => (
                        <li key={idx} className="p-2.5 bg-white rounded-lg border border-indigo-100 text-slate-800 font-medium">
                          • {q}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {dossier.sourceUrls && dossier.sourceUrls.length > 0 && (
                    <div className="text-xs text-slate-500">
                      <span className="font-bold block mb-1">Grounded Sources:</span>
                      <div className="flex flex-wrap gap-2">
                        {dossier.sourceUrls.map((s, idx) => (
                          <a
                            key={idx}
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-indigo-600 hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            {s.title}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {onBackToStageTile && (
              <button
                type="button"
                onClick={onBackToStageTile}
                className="px-3.5 py-2 rounded-xl text-slate-700 font-semibold hover:bg-slate-200 text-xs sm:text-sm flex items-center gap-1.5 border border-slate-300 bg-white shadow-sm transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Stage Tile</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-700 font-semibold hover:bg-slate-200 text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAndDone}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm shadow-md shadow-purple-200 transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Save Interview Matrix
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
