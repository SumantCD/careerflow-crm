import React, { useState } from 'react';
import { JobApplication, ApplicationOutcome, OfferDetails } from '../types';
import { analyzePostMortem, generateCounterOfferScript } from '../services/gemini';
import { 
  X, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Brain, 
  BookOpen, 
  Save, 
  DollarSign, 
  Copy,
  TrendingUp,
  ArrowLeft
} from 'lucide-react';

interface ClosePostMortemModalProps {
  job: JobApplication;
  onClose: () => void;
  onBackToStageTile?: () => void;
  onFinalizeClosure: (
    outcome: ApplicationOutcome,
    userNotes: string,
    missedGaps: string[],
    synthesizedLearning: string,
    offerDetails?: OfferDetails
  ) => void;
}

export const ClosePostMortemModal: React.FC<ClosePostMortemModalProps> = ({
  job,
  onClose,
  onBackToStageTile,
  onFinalizeClosure
}) => {
  const [outcome, setOutcome] = useState<ApplicationOutcome>(job.outcome || 'rejected');
  const [userNotes, setUserNotes] = useState<string>(job.retroUserNotes || '');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [missedGaps, setMissedGaps] = useState<string[]>(job.retroMissedGaps || []);
  const [synthesizedLearning, setSynthesizedLearning] = useState<string>(job.retroAiLearnings || '');

  // Offer Comparison State
  const [baseSalary, setBaseSalary] = useState<number>(job.offerDetails?.baseSalary || 185000);
  const [bonusPercent, setBonusPercent] = useState<number>(job.offerDetails?.bonusPercent || 15);
  const [equityAnnual, setEquityAnnual] = useState<number>(job.offerDetails?.equityAnnualValue || 50000);
  const [benefitsAnnual, setBenefitsAnnual] = useState<number>(job.offerDetails?.benefitsAnnualValue || 18000);
  const [counterTargetBase, setCounterTargetBase] = useState<number>(baseSalary + 20000);
  const [negotiationScript, setNegotiationScript] = useState<string>(job.offerDetails?.negotiationScript || '');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  // Total compensation calculation
  const bonusAmount = (baseSalary * bonusPercent) / 100;
  const totalFirstYearComp = baseSalary + bonusAmount + equityAnnual + benefitsAnnual;

  const handleRunAiAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await analyzePostMortem(job.title, job.organization, outcome, userNotes);
      setMissedGaps(res.missedGaps || []);
      setSynthesizedLearning(res.synthesizedLearning || '');
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateScript = async () => {
    setIsGeneratingScript(true);
    try {
      const script = await generateCounterOfferScript(
        job.title,
        job.organization,
        baseSalary,
        bonusPercent,
        equityAnnual,
        counterTargetBase
      );
      setNegotiationScript(script);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleSubmit = () => {
    const offerObj: OfferDetails | undefined = outcome === 'offer' ? {
      baseSalary,
      bonusPercent,
      equityAnnualValue: equityAnnual,
      benefitsAnnualValue: benefitsAnnual,
      negotiationScript
    } : undefined;

    onFinalizeClosure(outcome, userNotes, missedGaps, synthesizedLearning, offerObj);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col border border-slate-200 overflow-hidden">
        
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
                <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                  <Brain className="w-5 h-5" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Application Closure, Post-Mortem & Offer Hub
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Capture results for <strong className="text-slate-800">{job.title}</strong> at <strong className="text-slate-800">{job.organization}</strong>.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-200 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* Outcome Choice */}
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
              Final Application Outcome
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setOutcome('offer')}
                className={`p-3 rounded-xl border text-center font-bold text-sm transition-all flex flex-col items-center gap-1.5 ${
                  outcome === 'offer'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-2 ring-emerald-200'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Offer Extended! 🎉
              </button>

              <button
                type="button"
                onClick={() => setOutcome('rejected')}
                className={`p-3 rounded-xl border text-center font-bold text-sm transition-all flex flex-col items-center gap-1.5 ${
                  outcome === 'rejected'
                    ? 'bg-rose-50 border-rose-500 text-rose-700 ring-2 ring-rose-200'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <XCircle className="w-5 h-5 text-rose-600" />
                Rejected / No Fit
              </button>

              <button
                type="button"
                onClick={() => setOutcome('withdrawn')}
                className={`p-3 rounded-xl border text-center font-bold text-sm transition-all flex flex-col items-center gap-1.5 ${
                  outcome === 'withdrawn'
                    ? 'bg-slate-100 border-slate-400 text-slate-800 ring-2 ring-slate-200'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <BookOpen className="w-5 h-5 text-slate-500" />
                Withdrawn by Candidate
              </button>
            </div>
          </div>

          {/* IF OFFER: Offer Comparison & Negotiation Hub */}
          {outcome === 'offer' && (
            <div className="p-4 sm:p-5 bg-emerald-50/50 border border-emerald-200 rounded-2xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  Offer Compensation Breakdown & Counter-Offer Generator
                </h3>
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800">
                  Total: ${totalFirstYearComp.toLocaleString()} / Year
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Base Salary ($)</label>
                  <input
                    type="number"
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Bonus Target (%)</label>
                  <input
                    type="number"
                    value={bonusPercent}
                    onChange={(e) => setBonusPercent(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Annual Equity ($)</label>
                  <input
                    type="number"
                    value={equityAnnual}
                    onChange={(e) => setEquityAnnual(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Benefits Value ($)</label>
                  <input
                    type="number"
                    value={benefitsAnnual}
                    onChange={(e) => setBenefitsAnnual(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>

              {/* Counter-Offer Negotiation Script Generator */}
              <div className="pt-2 border-t border-emerald-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-900">
                    AI Counter-Offer Negotiation Script Generator
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Target Base:</span>
                    <input
                      type="number"
                      value={counterTargetBase}
                      onChange={(e) => setCounterTargetBase(Number(e.target.value))}
                      className="w-28 p-1 rounded border text-xs"
                    />
                    <button
                      onClick={handleGenerateScript}
                      disabled={isGeneratingScript}
                      className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700"
                    >
                      {isGeneratingScript ? 'Drafting...' : 'Generate Script'}
                    </button>
                  </div>
                </div>

                {negotiationScript && (
                  <div className="relative p-3 bg-white border border-emerald-200 rounded-xl text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(negotiationScript);
                        setCopiedScript(true);
                        setTimeout(() => setCopiedScript(false), 2000);
                      }}
                      className="absolute top-2.5 right-2.5 flex items-center gap-1 text-slate-500 hover:text-slate-800 bg-slate-100 px-2 py-1 rounded"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedScript ? 'Copied' : 'Copy'}
                    </button>
                    {negotiationScript}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* User Reflections Notes */}
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
              Your Reflections & Interview Feedback Notes
            </label>
            <p className="text-xs text-slate-500 mb-2">
              What questions were asked? What missing points contributed to the decision?
            </p>
            <textarea
              rows={3}
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              placeholder="e.g. Recruiter mentioned candidate with higher Kubernetes depth was picked..."
              className="w-full text-sm rounded-xl border border-slate-300 p-3 text-slate-800 focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={handleRunAiAnalysis}
              disabled={isAnalyzing || !userNotes.trim()}
              className="mt-2 flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isAnalyzing ? 'Extracting Lessons...' : 'Analyze Gaps with AI'}
            </button>
          </div>

          {/* Synthesized Memory Addition */}
          {(missedGaps.length > 0 || synthesizedLearning) && (
            <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-purple-700" />
                Memory Bank Takeaways:
              </h4>

              {missedGaps.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-slate-700 block mb-1">Identified Gaps:</span>
                  <ul className="space-y-1">
                    {missedGaps.map((gap, i) => (
                      <li key={i} className="text-xs text-slate-700 flex items-start gap-1.5">
                        <span className="text-purple-600 font-bold">•</span>
                        {gap}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {synthesizedLearning && (
                <div className="p-3 bg-white rounded-lg border border-purple-200 text-xs text-slate-800 leading-relaxed">
                  <span className="font-bold text-purple-900 block mb-0.5">Permanent Career Takeaway:</span>
                  {synthesizedLearning}
                </div>
              )}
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
              onClick={handleSubmit}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md shadow-emerald-200 transition-all flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              Archive & Save Memory
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
