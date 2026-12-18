import React, { useState } from 'react';
import { JobApplication, CompetencyRadarBenchmark, Contact } from '../types';
import { analyzeJobIntake, extractJobPostingData, discoverHiringContacts } from '../services/gemini';
import { 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend 
} from 'recharts';
import { 
  X, Sparkles, Briefcase, Building2, Link as LinkIcon, DollarSign, Loader2, ClipboardPaste, AlertTriangle, CheckCircle2, Zap, UserCheck, Users, Search
} from 'lucide-react';

interface NewJobModalProps {
  masterResume: string;
  contacts: Contact[];
  onClose: () => void;
  onSaveJob: (newJob: JobApplication, newContactToCreate?: Omit<Contact, 'id'>) => void;
}

const DEFAULT_RADAR: CompetencyRadarBenchmark[] = [
  { competency: 'System Architecture', candidateScore: 85, requiredBenchmark: 88, gapWarning: 'Verify high-scale queueing' },
  { competency: 'Hands-on Coding', candidateScore: 92, requiredBenchmark: 85, gapWarning: '' },
  { competency: 'Leadership', candidateScore: 80, requiredBenchmark: 80, gapWarning: '' },
  { competency: 'Domain Knowledge', candidateScore: 75, requiredBenchmark: 85, gapWarning: 'Enterprise compliance gap' },
  { competency: 'Communication', candidateScore: 90, requiredBenchmark: 85, gapWarning: '' }
];

export const NewJobModal: React.FC<NewJobModalProps> = ({ masterResume, contacts, onClose, onSaveJob }) => {
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [portal, setPortal] = useState<JobApplication['jobPortal']>('LinkedIn');
  const [sourceUrl, setSourceUrl] = useState('');
  const [salary, setSalary] = useState('');
  const [industry, setIndustry] = useState('Enterprise SaaS');
  const [jdText, setJdText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [rawClipboardText, setRawClipboardText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [autoFillSuccess, setAutoFillSuccess] = useState<string | null>(null);
  const [radarData, setRadarData] = useState<CompetencyRadarBenchmark[]>(DEFAULT_RADAR);

  // Contact Intake Section
  const [selectedContactMode, setSelectedContactMode] = useState<'existing' | 'ai_discover' | 'custom'>('existing');
  const [selectedExistingContactId, setSelectedExistingContactId] = useState('');
  const [hiringManagerName, setHiringManagerName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactRole, setContactRole] = useState('Hiring Manager');
  const [isDiscoveringContacts, setIsDiscoveringContacts] = useState(false);

  const handleDiscoverContactsAI = async () => {
    if (!organization.trim()) return;
    setIsDiscoveringContacts(true);
    try {
      const res = await discoverHiringContacts(organization.trim(), title.trim() || 'Software Engineer');
      setHiringManagerName(res.hiringManagerName);
      setContactRole(res.hiringManagerTitle);
      setSelectedContactMode('custom');
    } catch (e) {
      console.error(e);
    } finally {
      setIsDiscoveringContacts(false);
    }
  };

  const triggerExtraction = async (textToProcess: string) => {
    const input = textToProcess.trim();
    if (!input) return;
    setIsImporting(true);
    setAutoFillSuccess(null);

    try {
      const parsed = await extractJobPostingData(input);
      if (parsed.title) setTitle(parsed.title);
      if (parsed.organization) setOrganization(parsed.organization);
      if (parsed.salaryRange) setSalary(parsed.salaryRange);
      if (parsed.industry) setIndustry(parsed.industry);
      if (parsed.cleanedJobDescription) setJdText(parsed.cleanedJobDescription);
      if (parsed.portal) setPortal(parsed.portal);
      if (parsed.sourceUrl) setSourceUrl(parsed.sourceUrl);
      if (parsed.hiringManagerName) setHiringManagerName(parsed.hiringManagerName);

      if (parsed.cleanedJobDescription && masterResume) {
        analyzeJobIntake(parsed.title || 'Role', parsed.organization || 'Org', parsed.cleanedJobDescription, masterResume)
          .then((res) => { if (res.radarBenchmarks) setRadarData(res.radarBenchmarks); })
          .catch(() => {});
      }
      setAutoFillSuccess(`Extracted: ${parsed.title} at ${parsed.organization}`);
    } catch (e) {
      console.error(e);
    } finally {
      setIsImporting(false);
    }
  };

  const handleAnalyzeAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !organization.trim()) return;
    setIsAnalyzing(true);
    let analysisResult: any = { matchScore: 82, priority: 'high', keyRequirements: [], missingDealbreakers: [], extractedHiringManagerRole: hiringManagerName || 'Lead', radarBenchmarks: radarData };

    if (jdText.trim()) {
      try {
        analysisResult = await analyzeJobIntake(title, organization, jdText, masterResume);
        if (analysisResult.radarBenchmarks) setRadarData(analysisResult.radarBenchmarks);
      } catch (err) {
        console.error(err);
      }
    }

    let associatedContactId = selectedExistingContactId;
    let newContactObj: Omit<Contact, 'id'> | undefined = undefined;

    if (selectedContactMode === 'custom' && hiringManagerName.trim()) {
      newContactObj = {
        name: hiringManagerName.trim(),
        role: contactRole.trim() || 'Hiring Manager',
        organization: organization.trim(),
        email: contactEmail.trim() || undefined,
        type: 'hiring_manager',
        status: 'to_contact'
      };
    }

    const newJob: JobApplication = {
      id: `job-${Date.now()}`,
      title: title.trim(),
      organization: organization.trim(),
      industry: industry || 'Technology',
      location: 'Remote / Hybrid',
      sourceUrl: sourceUrl.trim() || undefined,
      jobPortal: portal,
      salaryRange: salary.trim() || undefined,
      matchScore: analysisResult.matchScore || 80,
      priority: (analysisResult.priority as any) || 'high',
      stage: 'intake',
      intakeDate: new Date().toISOString(),
      slaStatus: 'green',
      jobDescription: jdText.trim() || 'Imported via intake.',
      keyRequirements: analysisResult.keyRequirements || [],
      missingDealbreakers: analysisResult.missingDealbreakers || [],
      hiringManagerName: hiringManagerName.trim() || analysisResult.extractedHiringManagerRole,
      associatedContactId: associatedContactId || undefined,
      networkingStatus: associatedContactId || hiringManagerName ? 'contact_identified' : 'no_contact',
      radarCompetencies: analysisResult.radarBenchmarks || radarData,
      resumeCustomizations: [],
      twentyWordPitches: [],
      reminders: [],
      starStories: [],
      mockQuestions: []
    };

    setIsAnalyzing(false);
    onSaveJob(newJob, newContactObj);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-6 border border-slate-200 max-h-[94vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" /> Intake Job Description & Search Target
          </h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"><X className="w-5 h-5" /></button>
        </div>

        {/* Quick Auto-Fill Banner */}
        <div className="mt-4 p-4 bg-indigo-50/80 border border-indigo-200 rounded-2xl space-y-3">
          <label className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-indigo-600" /> Auto-Fill Intake from Posting URL or Raw Text
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Paste LinkedIn URL, Indeed link, or raw text..."
              value={rawClipboardText}
              onChange={(e) => setRawClipboardText(e.target.value)}
              className="flex-1 text-xs p-2.5 rounded-xl border border-indigo-200 bg-white"
            />
            <button
              type="button"
              onClick={() => triggerExtraction(rawClipboardText)}
              disabled={isImporting || !rawClipboardText.trim()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-1.5"
            >
              {isImporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              Auto-Fill
            </button>
          </div>
          {autoFillSuccess && <p className="text-xs font-semibold text-emerald-800">{autoFillSuccess}</p>}
        </div>

        <form onSubmit={handleAnalyzeAndSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input required type="text" placeholder="Job Title *" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full text-sm rounded-lg border border-slate-300 p-2.5" />
            <input required type="text" placeholder="Organization / Company *" value={organization} onChange={(e) => setOrganization(e.target.value)} className="w-full text-sm rounded-lg border border-slate-300 p-2.5" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select value={portal} onChange={(e) => setPortal(e.target.value as any)} className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white">
              <option value="LinkedIn">LinkedIn</option>
              <option value="Indeed">Indeed</option>
              <option value="Company Careers">Company Careers</option>
              <option value="Referral">Referral</option>
              <option value="Other">Other</option>
            </select>
            <input type="text" placeholder="Industry" value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full text-xs rounded-lg border border-slate-300 p-2" />
            <input type="text" placeholder="Compensation" value={salary} onChange={(e) => setSalary(e.target.value)} className="w-full text-xs rounded-lg border border-slate-300 p-2" />
            <input type="url" placeholder="Posting URL" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} className="w-full text-xs rounded-lg border border-slate-300 p-2" />
          </div>

          {/* Hiring Manager / Recruiter Contact Section in Intake */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-indigo-600" />
                Point of Contact (Hiring Manager / Recruiter)
              </label>
              <button
                type="button"
                onClick={handleDiscoverContactsAI}
                disabled={isDiscoveringContacts || !organization.trim()}
                className="flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200 disabled:opacity-50"
              >
                {isDiscoveringContacts ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
                Extract Contact with AI / LinkedIn
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] text-slate-500 font-bold block mb-1">Select from Database:</span>
                <select
                  value={selectedExistingContactId}
                  onChange={(e) => {
                    setSelectedExistingContactId(e.target.value);
                    if (e.target.value) {
                      const c = contacts.find((item) => item.id === e.target.value);
                      if (c) setHiringManagerName(c.name);
                    }
                  }}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="">-- Choose Existing Contact --</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.role} @ {c.organization})</option>
                  ))}
                </select>
              </div>

              <div>
                <span className="text-[11px] text-slate-500 font-bold block mb-1">Or Specific Contact Name / Lead:</span>
                <input
                  type="text"
                  placeholder="e.g. Sarah Connor (Hiring Lead)"
                  value={hiringManagerName}
                  onChange={(e) => setHiringManagerName(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                />
              </div>
            </div>
          </div>

          <textarea rows={4} placeholder="Job Description (Paste raw context for AI matching)..." value={jdText} onChange={(e) => setJdText(e.target.value)} className="w-full text-xs rounded-lg border border-slate-300 p-3" />

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Competency Radar</h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="competency" tick={{ fill: '#475569', fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                  <Radar name="Candidate" dataKey="candidateScore" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
                  <Radar name="JD Benchmark" dataKey="requiredBenchmark" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-xl text-slate-600 hover:bg-slate-100">Cancel</button>
            <button type="submit" disabled={isAnalyzing} className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md flex items-center gap-2">
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Intake & Match Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
