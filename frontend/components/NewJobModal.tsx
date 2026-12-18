import React, { useState } from 'react';
import { JobApplication, CompetencyRadarBenchmark, Contact } from '../types';
import { analyzeJobIntake } from '../services/gemini';
import { 
  X, Sparkles, Briefcase, Building2, Link as LinkIcon, DollarSign, Loader2, UserCheck, Phone, Mail, UserPlus, Globe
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
  const [radarData, setRadarData] = useState<CompetencyRadarBenchmark[]>(DEFAULT_RADAR);

  // Contact Creation / Association State
  const [contactMode, setContactMode] = useState<'existing' | 'new' | 'none'>('new');
  const [selectedExistingContactId, setSelectedExistingContactId] = useState('');
  
  // New Contact Fields
  const [newContactName, setNewContactName] = useState('');
  const [newContactTitle, setNewContactTitle] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactLinkedin, setNewContactLinkedin] = useState('');
  const [newContactType, setNewContactType] = useState<Contact['type']>('hiring_manager');

  const handleAnalyzeAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !organization.trim()) return;
    setIsAnalyzing(true);

    let analysisResult: any = { 
      matchScore: 82, 
      priority: 'high', 
      keyRequirements: ['System Architecture', 'Hands-on Coding', 'Leadership', 'Domain Knowledge', 'Communication'], 
      missingDealbreakers: [], 
      extractedHiringManagerRole: newContactTitle || 'Engineering Manager'
    };

    if (jdText.trim()) {
      try {
        analysisResult = await analyzeJobIntake(title, organization, jdText, masterResume);
      } catch (err) {
        console.error(err);
      }
    }

    let associatedContactId = selectedExistingContactId;
    let newContactObj: Omit<Contact, 'id'> | undefined = undefined;

    // If user provided new contact details
    if (contactMode === 'new' && newContactName.trim()) {
      newContactObj = {
        name: newContactName.trim(),
        role: newContactTitle.trim() || 'Hiring Manager',
        organization: organization.trim(),
        email: newContactEmail.trim() || undefined,
        phone: newContactPhone.trim() || undefined,
        linkedinUrl: newContactLinkedin.trim() || undefined,
        type: newContactType,
        status: 'to_contact',
        notesList: []
      };
    }

    const assignedHiringManagerName = contactMode === 'new' && newContactName.trim() 
      ? newContactName.trim()
      : contactMode === 'existing' && selectedExistingContactId
      ? contacts.find(c => c.id === selectedExistingContactId)?.name || analysisResult.extractedHiringManagerRole
      : analysisResult.extractedHiringManagerRole;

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
      keyRequirements: analysisResult.keyRequirements && analysisResult.keyRequirements.length > 0
        ? analysisResult.keyRequirements
        : ['System Architecture', 'Hands-on Coding', 'Leadership', 'Domain Knowledge', 'Communication'],
      missingDealbreakers: analysisResult.missingDealbreakers || [],
      hiringManagerName: assignedHiringManagerName,
      associatedContactId: associatedContactId || undefined,
      networkingStatus: associatedContactId || (contactMode === 'new' && newContactName.trim()) ? 'contact_identified' : 'no_contact',
      radarCompetencies: analysisResult.radarBenchmarks || [
        { competency: 'System Architecture', candidateScore: 85, requiredBenchmark: 88, gapWarning: 'Verify high-scale queueing' },
        { competency: 'Hands-on Coding', candidateScore: 92, requiredBenchmark: 85, gapWarning: '' },
        { competency: 'Leadership', candidateScore: 80, requiredBenchmark: 80, gapWarning: '' },
        { competency: 'Domain Knowledge', candidateScore: 75, requiredBenchmark: 85, gapWarning: 'Enterprise compliance gap' },
        { competency: 'Communication', candidateScore: 90, requiredBenchmark: 85, gapWarning: '' }
      ],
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
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Intake Job Description & Search Target</h2>
              <p className="text-xs text-slate-500">Record role details, assign or add hiring contacts, and evaluate resume match.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleAnalyzeAndSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Target Job Title *</label>
              <input 
                required 
                type="text" 
                placeholder="e.g. Senior Frontend Architect" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                className="w-full text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900 font-medium" 
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Organization / Company *</label>
              <input 
                required 
                type="text" 
                placeholder="e.g. Stripe, Linear, Figma" 
                value={organization} 
                onChange={(e) => setOrganization(e.target.value)} 
                className="w-full text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900 font-medium" 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Source Platform</label>
              <select value={portal} onChange={(e) => setPortal(e.target.value as any)} className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white text-slate-900">
                <option value="LinkedIn">LinkedIn</option>
                <option value="Indeed">Indeed</option>
                <option value="Company Careers">Company Careers</option>
                <option value="Referral">Referral</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Industry</label>
              <input type="text" placeholder="e.g. Fintech, Enterprise SaaS" value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full text-xs rounded-lg border border-slate-300 p-2.5 text-slate-900" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Target Compensation</label>
              <input type="text" placeholder="e.g. $180k - $220k" value={salary} onChange={(e) => setSalary(e.target.value)} className="w-full text-xs rounded-lg border border-slate-300 p-2.5 text-slate-900 font-semibold" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Posting URL</label>
              <input type="url" placeholder="https://..." value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} className="w-full text-xs rounded-lg border border-slate-300 p-2.5 text-slate-900" />
            </div>
          </div>

          {/* Hiring Manager / Recruiter Contact Section in Intake */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-indigo-600" />
                Point of Contact (Hiring Manager / Recruiter)
              </label>

              {/* Mode Toggle */}
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold text-slate-600">
                <button
                  type="button"
                  onClick={() => setContactMode('new')}
                  className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 ${
                    contactMode === 'new' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Add New Contact
                </button>
                <button
                  type="button"
                  onClick={() => setContactMode('existing')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    contactMode === 'existing' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  Select from Database
                </button>
                <button
                  type="button"
                  onClick={() => setContactMode('none')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    contactMode === 'none' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  None
                </button>
              </div>
            </div>

            {/* Existing Contact Picker */}
            {contactMode === 'existing' && (
              <div>
                <span className="text-[11px] text-slate-500 font-bold block mb-1">Choose an Existing Contact:</span>
                <select
                  value={selectedExistingContactId}
                  onChange={(e) => setSelectedExistingContactId(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white text-slate-900 font-medium"
                >
                  <option value="">-- Choose Existing Contact from Database --</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.role} @ {c.organization})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Add New Contact Form */}
            {contactMode === 'new' && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Contact Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sarah Connor"
                      value={newContactName}
                      onChange={(e) => setNewContactName(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Job Title / Position
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Director of Engineering / Lead Recruiter"
                      value={newContactTitle}
                      onChange={(e) => setNewContactTitle(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1 flex items-center gap-1">
                      <Mail className="w-3 h-3 text-slate-400" />
                      Email ID (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="sarah@company.com"
                      value={newContactEmail}
                      onChange={(e) => setNewContactEmail(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" />
                      Contact No / Phone (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 234-5678"
                      value={newContactPhone}
                      onChange={(e) => setNewContactPhone(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1 flex items-center gap-1">
                      <Globe className="w-3 h-3 text-slate-400" />
                      LinkedIn Profile URL (Optional)
                    </label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      value={newContactLinkedin}
                      onChange={(e) => setNewContactLinkedin(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Contact Type
                    </label>
                    <select
                      value={newContactType}
                      onChange={(e) => setNewContactType(e.target.value as any)}
                      className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white text-slate-900"
                    >
                      <option value="hiring_manager">Hiring Manager</option>
                      <option value="recruiter">Recruiter</option>
                      <option value="referrer">Referrer / Friend</option>
                      <option value="peer">Peer / Team Member</option>
                    </select>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 italic">
                  * This contact will be automatically saved to your Company Contacts database and linked with this application.
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Job Description (Paste raw context for AI matching)</label>
            <textarea 
              rows={5} 
              placeholder="Paste job description or responsibilities..." 
              value={jdText} 
              onChange={(e) => setJdText(e.target.value)} 
              className="w-full text-xs rounded-lg border border-slate-300 p-3 text-slate-900 font-sans leading-relaxed" 
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-xl text-slate-600 hover:bg-slate-100">Cancel</button>
            <button type="submit" disabled={isAnalyzing} className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md flex items-center gap-2">
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Intake Role
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
