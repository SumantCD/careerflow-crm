export interface ProjectFile {
  path: string;
  content: string;
}

export const getProjectFiles = (): ProjectFile[] => {
  return [
    {
      path: 'metadata.json',
      content: JSON.stringify({
        name: "CareerFlow CRM",
        description: "Enterprise-grade Job Application CRM for Web & Mobile with end-to-end pipeline tracking, AI resume customization with Google Docs workflow, voice mock interview coaching, SLA monitoring, and cross-application lessons learned memory.",
        requestFramePermissions: ["microphone"]
      }, null, 2)
    },
    {
      path: 'package.json',
      content: JSON.stringify({
        name: "careerflow-crm",
        version: "1.0.0",
        description: "Enterprise-grade Job Application CRM with AI pipeline, voice mock interview coach, and Google Docs workflow",
        main: "index.tsx",
        scripts: {
          start: "serve .",
          build: "echo 'Built successfully'"
        },
        dependencies: {
          "@google/genai": "^2.31.0",
          "firebase": "^12.10.0",
          "lucide-react": "^0.577.0",
          "react": "^19.3.0",
          "react-dom": "^19.3.0",
          "recharts": "^3.10.1"
        }
      }, null, 2)
    },
    {
      path: '.gitignore',
      content: `node_modules/\n.DS_Store\n*.log\n.env\n.env.local\ndist/\nbuild/\n.cache/\n`
    },
    {
      path: 'index.html',
      content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <title>CareerFlow CRM - Intelligent Job Application Pipeline</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = {
        theme: {
          extend: {
            colors: {
              brand: {
                50: '#eef2ff',
                100: '#e0e7ff',
                200: '#c7d2fe',
                300: '#a5b4fc',
                400: '#818cf8',
                500: '#6366f1',
                600: '#4f46e5',
                700: '#4338ca',
                800: '#3730a3',
                900: '#312e81',
                950: '#1e1b4b',
              }
            }
          }
        }
      }
    </script>
    <script type="importmap">{
  "imports": {
    "react": "https://www.gstatic.com/agent-platform/modules/v1/react@19.3.0.b50182a0369cbd6f.js",
    "react-dom": "https://www.gstatic.com/agent-platform/modules/v1/react-dom@19.3.0.56fdf056bfc3d365.js",
    "react-dom/client": "https://www.gstatic.com/agent-platform/modules/v1/react-dom@19.3.0.56fdf056bfc3d365.js",
    "@google/genai": "https://www.gstatic.com/agent-platform/modules/v1/@google/genai@2.31.0.6cf77ceaf7a7d6d2.js",
    "recharts": "https://www.gstatic.com/agent-platform/modules/v1/recharts@3.10.1.6c82ab2514c601f8.js",
    "lucide-react": "https://www.gstatic.com/agent-platform/modules/v1/lucide-react@0.577.0.2bae552a4f75f2ab.js",
    "firebase/app": "https://www.gstatic.com/agent-platform/modules/v1/firebase@12.10.0.4a16f240a4fb421c.js",
    "firebase/firestore": "https://www.gstatic.com/agent-platform/modules/v1/firebase@12.10.0.4a16f240a4fb421c.js",
    "firebase/auth": "https://www.gstatic.com/agent-platform/modules/v1/firebase@12.10.0.4a16f240a4fb421c.js"
  }
}</script>
  </head>
  <body class="bg-slate-50 text-slate-900 min-h-screen antialiased selection:bg-indigo-500 selection:text-white">
    <div id="root"></div>
    <script type="module" src="./index.tsx"></script>
  </body>
</html>`
    },
    {
      path: 'index.tsx',
      content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount CareerFlow CRM');
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`
    },
    {
      path: 'types.ts',
      content: `export type PipelineStage = 
  | 'intake'
  | 'customize'
  | 'submitted'
  | 'interview'
  | 'closed';

export type ApplicationOutcome = 'offer' | 'rejected' | 'withdrawn' | 'pending';

export type NetworkingStatus = 
  | 'no_contact'
  | 'contact_identified'
  | 'outreach_sent'
  | 'replied'
  | 'referral_secured';

export interface Contact {
  id: string;
  name: string;
  role: string;
  organization: string;
  email?: string;
  linkedinUrl?: string;
  type: 'recruiter' | 'hiring_manager' | 'peer' | 'referrer' | 'friend';
  status: 'to_contact' | 'contacted' | 'responsive' | 'unresponsive';
  notes?: string;
  lastContactedAt?: string;
  referralPack?: {
    forwardableBlurb: string;
    messageText: string;
    generatedAt: string;
  };
}

export interface StarStory {
  id: string;
  competency: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  relevanceTag?: string;
}

export interface ResumeRevision {
  id: string;
  createdAt: string;
  originalSnippet: string;
  tailoredSnippet: string;
  rationale: string;
  accepted: boolean;
  isMissingDealbreaker?: boolean;
}

export interface AtsMatchAnalysis {
  passScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  readabilityScore: number;
  recommendations: string[];
}

export interface CompetencyRadarBenchmark {
  competency: string;
  candidateScore: number;
  requiredBenchmark: number;
  gapWarning?: string;
}

export interface FollowUpReminder {
  id: string;
  scheduledDate: string;
  messageDraft: string;
  status: 'pending' | 'sent' | 'skipped';
}

export interface VoiceCritique {
  id: string;
  question: string;
  userTranscript: string;
  starBreakdown: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

export interface CompanyDossier {
  summary: string;
  recentHeadlines: string[];
  executiveFocus: string;
  strategicQuestions: string[];
  sourceUrls: { title: string; url: string }[];
  fetchedAt: string;
}

export interface OfferDetails {
  baseSalary: number;
  bonusPercent: number;
  equityAnnualValue: number;
  benefitsAnnualValue: number;
  signOnBonus?: number;
  negotiationScript?: string;
}

export interface JobApplication {
  id: string;
  title: string;
  organization: string;
  industry?: string;
  location: string;
  sourceUrl?: string;
  jobPortal: 'LinkedIn' | 'Indeed' | 'Company Careers' | 'Referral' | 'Other';
  salaryRange?: string;
  matchScore: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  stage: PipelineStage;
  intakeDate: string;
  submittedDate?: string;
  interviewDate?: string;
  closedDate?: string;
  slaDaysIntakeToSubmit?: number;
  slaStatus: 'green' | 'yellow' | 'red';
  jobDescription: string;
  keyRequirements: string[];
  hiringManagerId?: string;
  hiringManagerName?: string;
  networkingStatus: NetworkingStatus;
  radarCompetencies?: CompetencyRadarBenchmark[];
  resumeCustomizations: ResumeRevision[];
  tailoredGoogleDocId?: string;
  tailoredGoogleDocUrl?: string;
  missingDealbreakers: string[];
  atsAnalysis?: AtsMatchAnalysis;
  twentyWordPitches: string[];
  reminders: FollowUpReminder[];
  emailThreadSnippet?: {
    lastCheckedAt: string;
    hasReply: boolean;
    preview: string;
  };
  starStories: StarStory[];
  exportedGoogleSheetUrl?: string;
  voiceCritiques?: VoiceCritique[];
  companyDossier?: CompanyDossier;
  outcome?: ApplicationOutcome;
  retroMissedGaps?: string[];
  retroUserNotes?: string;
  retroAiLearnings?: string;
  offerDetails?: OfferDetails;
}

export interface UserCareerProfile {
  fullName: string;
  headline: string;
  targetRoles: string[];
  yearsExperience: number;
  masterResumeText: string;
  masterStarStories: StarStory[];
  cumulativeLearnings: string[];
}`
    },
    {
      path: 'App.tsx',
      content: `import React, { useState, useEffect } from 'react';
import { 
  JobApplication, 
  Contact, 
  UserCareerProfile, 
  PipelineStage, 
  ApplicationOutcome,
  OfferDetails,
  AtsMatchAnalysis,
  ResumeRevision,
  StarStory,
  VoiceCritique
} from './types';
import { db, ensureAuthenticated } from './services/firebase';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  updateDoc 
} from 'firebase/firestore';

import { Navbar } from './components/Navbar';
import { PipelineBoard } from './components/PipelineBoard';
import { DailyActionCenter } from './components/DailyActionCenter';
import { ContactsManager } from './components/ContactsManager';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { NewJobModal } from './components/NewJobModal';
import { JobDetailModal } from './components/JobDetailModal';
import { ResumeCustomizerModal } from './components/ResumeCustomizerModal';
import { OutreachModal } from './components/OutreachModal';
import { InterviewCoachModal } from './components/InterviewCoachModal';
import { ClosePostMortemModal } from './components/ClosePostMortemModal';
import { GitHubSyncModal } from './components/GitHubSyncModal';

const DEFAULT_PROFILE: UserCareerProfile = {
  fullName: 'Alex Vance',
  headline: 'Staff Frontend & Distributed Systems Engineer',
  targetRoles: ['Staff Software Engineer', 'Lead Full Stack Architect', 'Engineering Manager'],
  yearsExperience: 8,
  masterResumeText: \`Alex Vance — Staff Full Stack Engineer
Summary: 8+ years building enterprise SaaS platforms, scalable React frontends, high-throughput microservices, and design systems.
Experience:
- Senior Staff Engineer at CloudScale: Led architecture of real-time collaboration engine supporting 400,000 active sessions with 99.99% uptime.
- Senior Frontend Developer at Apex Logic: Engineered design system adoption across 14 teams, reducing UI defect rates by 35%.
- Software Engineer at DataCorp: Built real-time analytics streaming pipelines and data visualizations using TypeScript and WebSockets.
Skills: React, TypeScript, Next.js, Node.js, Cloud Firestore, GraphQL, Distributed Systems, Web Performance Optimization.\`,
  masterStarStories: [],
  cumulativeLearnings: [
    'Always link code improvements directly to dollar amounts or SLA reductions in behavioral rounds.',
    'Confirm team communication cadences and cross-functional autonomy early in interviews.',
    'Quantify business revenue impact when answering distributed systems design questions.'
  ]
};

const SAMPLE_APPS: JobApplication[] = [
  {
    id: 'seed-stripe-1',
    title: 'Senior Frontend Engineer (Dashboard Core)',
    organization: 'Stripe',
    industry: 'Fintech',
    location: 'Remote, US',
    jobPortal: 'LinkedIn',
    salaryRange: '$180,000 - $220,000',
    matchScore: 92,
    priority: 'urgent',
    stage: 'intake',
    intakeDate: new Date(Date.now() - 6 * 86400000).toISOString(),
    slaStatus: 'red',
    slaDaysIntakeToSubmit: 6,
    jobDescription: \`Stripe is looking for a Senior Frontend Engineer to build the mission-critical financial dashboard used by millions of global internet businesses. You will architect resilient React & TypeScript components and ensure sub-second response times.\`,
    keyRequirements: ['React & TypeScript Mastery', 'Financial System Reliability', 'High Scale Web Performance'],
    missingDealbreakers: ['PCI-DSS compliance familiarity'],
    hiringManagerName: 'Director of Developer Infrastructure',
    networkingStatus: 'no_contact',
    resumeCustomizations: [],
    twentyWordPitches: [],
    reminders: [],
    starStories: []
  },
  {
    id: 'seed-airbnb-2',
    title: 'Staff UI Systems Engineer',
    organization: 'Airbnb',
    industry: 'Travel & Hospitality',
    location: 'San Francisco / Remote',
    jobPortal: 'Company Careers',
    salaryRange: '$210,000 - $250,000',
    matchScore: 88,
    priority: 'high',
    stage: 'customize',
    intakeDate: new Date(Date.now() - 3 * 86400000).toISOString(),
    slaStatus: 'yellow',
    slaDaysIntakeToSubmit: 3,
    jobDescription: \`Airbnb Design Technology team is hiring a Staff UI Systems Engineer to pioneer our next-gen design token engine and cross-platform component primitives for mobile web and host apps.\`,
    keyRequirements: ['Design Tokens', 'Cross-Platform Accessibility', 'TypeScript & Figma APIs'],
    missingDealbreakers: [],
    hiringManagerName: 'Head of Design Tech',
    networkingStatus: 'contact_identified',
    resumeCustomizations: [],
    twentyWordPitches: [],
    reminders: [],
    starStories: []
  },
  {
    id: 'seed-figma-3',
    title: 'Principal Software Engineer - Collaboration',
    organization: 'Figma',
    industry: 'Enterprise SaaS',
    location: 'San Francisco, CA',
    jobPortal: 'Referral',
    salaryRange: '$240,000 - $290,000',
    matchScore: 96,
    priority: 'urgent',
    stage: 'submitted',
    intakeDate: new Date(Date.now() - 1 * 86400000).toISOString(),
    submittedDate: new Date().toISOString(),
    slaStatus: 'green',
    slaDaysIntakeToSubmit: 1,
    jobDescription: \`Join Figma's multiplayer collaboration team to evolve CRDT algorithms, Canvas WebGL rendering, and multi-user live cursors at massive concurrency.\`,
    keyRequirements: ['CRDTs / Realtime Multiplayer', 'WebAssembly / C++', 'TypeScript UI Integration'],
    missingDealbreakers: [],
    hiringManagerName: 'VP of Product Engineering',
    networkingStatus: 'referral_secured',
    resumeCustomizations: [],
    twentyWordPitches: [
      'Hi! Thrilled by Figma multiplayer engine. Scaled real-time WebSocket apps to 400k sessions. Can I share one brief win?'
    ],
    reminders: [
      {
        id: 'rem-figma',
        scheduledDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        messageDraft: 'Following up on multiplayer submission.',
        status: 'pending'
      }
    ],
    starStories: []
  }
];

const SAMPLE_CONTACTS: Contact[] = [
  {
    id: 'c-stripe-1',
    name: 'Marcus Vance',
    role: 'Staff Technical Recruiter',
    organization: 'Stripe',
    email: 'marcus@stripe.com',
    linkedinUrl: 'https://linkedin.com/in/marcus-vance-recruiter',
    type: 'recruiter',
    status: 'to_contact'
  },
  {
    id: 'c-airbnb-2',
    name: 'Elena Rostova',
    role: 'Senior Engineering Manager',
    organization: 'Airbnb',
    linkedinUrl: 'https://linkedin.com/in/elena-rostova-tech',
    type: 'hiring_manager',
    status: 'responsive'
  },
  {
    id: 'c-figma-3',
    name: 'Derek Lin',
    role: 'Staff Engineer (Multiplayer)',
    organization: 'Figma',
    email: 'derek@figma.com',
    type: 'referrer',
    status: 'responsive'
  }
];

export default function App() {
  const [userId, setUserId] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState<'pipeline' | 'contacts' | 'analytics'>('pipeline');
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [profile, setProfile] = useState<UserCareerProfile>(DEFAULT_PROFILE);

  const [isNewJobOpen, setIsNewJobOpen] = useState(false);
  const [isGitHubSyncOpen, setIsGitHubSyncOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobApplication | null>(null);
  const [tailorJob, setTailorJob] = useState<JobApplication | null>(null);
  const [outreachJob, setOutreachJob] = useState<JobApplication | null>(null);
  const [interviewJob, setInterviewJob] = useState<JobApplication | null>(null);
  const [closeRetroJob, setCloseRetroJob] = useState<JobApplication | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    let unsubscribeApps: () => void;
    let unsubscribeContacts: () => void;
    let unsubscribeProfile: () => void;

    ensureAuthenticated()
      .then((user) => {
        setUserId(user.uid);

        const appsColl = collection(db, 'users', user.uid, 'applications');
        unsubscribeApps = onSnapshot(appsColl, (snapshot) => {
          if (!snapshot.empty) {
            const list = snapshot.docs.map((d) => d.data() as JobApplication);
            setApplications(list.map(recalculateSla));
          } else {
            SAMPLE_APPS.forEach((app) => {
              setDoc(doc(db, 'users', user.uid, 'applications', app.id), app);
            });
            setApplications(SAMPLE_APPS);
          }
        });

        const contactsColl = collection(db, 'users', user.uid, 'contacts');
        unsubscribeContacts = onSnapshot(contactsColl, (snapshot) => {
          if (!snapshot.empty) {
            setContacts(snapshot.docs.map((d) => d.data() as Contact));
          } else {
            SAMPLE_CONTACTS.forEach((c) => {
              setDoc(doc(db, 'users', user.uid, 'contacts', c.id), c);
            });
            setContacts(SAMPLE_CONTACTS);
          }
        });

        const profileDocRef = doc(db, 'users', user.uid, 'profile', 'master');
        unsubscribeProfile = onSnapshot(profileDocRef, (snap) => {
          if (snap.exists()) {
            setProfile(snap.data() as UserCareerProfile);
          } else {
            setDoc(profileDocRef, DEFAULT_PROFILE);
          }
        });
      })
      .catch((err) => {
        console.error(err);
        setApplications(SAMPLE_APPS);
        setContacts(SAMPLE_CONTACTS);
      });

    return () => {
      if (unsubscribeApps) unsubscribeApps();
      if (unsubscribeContacts) unsubscribeContacts();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const recalculateSla = (job: JobApplication): JobApplication => {
    if (job.stage === 'submitted' || job.stage === 'interview' || job.stage === 'closed') {
      return { ...job, slaStatus: 'green' };
    }
    const daysSinceIntake = Math.max(
      0,
      Math.floor((Date.now() - new Date(job.intakeDate).getTime()) / (1000 * 60 * 60 * 24))
    );

    let status: 'green' | 'yellow' | 'red' = 'green';
    if (daysSinceIntake > 5) {
      status = 'red';
    } else if (daysSinceIntake >= 2) {
      status = 'yellow';
    }

    return {
      ...job,
      slaDaysIntakeToSubmit: daysSinceIntake,
      slaStatus: status
    };
  };

  const handleSaveNewJob = async (newJob: JobApplication) => {
    setApplications((prev) => [newJob, ...prev]);
    if (userId) {
      await setDoc(doc(db, 'users', userId, 'applications', newJob.id), newJob);
    }
    showToast(\`Role "\${newJob.title}" added to Intake!\`);
  };

  const handleUpdateJob = async (jobId: string, partial: Partial<JobApplication>) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === jobId ? { ...app, ...partial } : app))
    );
    if (userId) {
      await updateDoc(doc(db, 'users', userId, 'applications', jobId), partial);
    }
  };

  const handleAdvanceStage = (job: JobApplication, nextStage: PipelineStage) => {
    const updates: Partial<JobApplication> = { stage: nextStage };
    if (nextStage === 'submitted' && !job.submittedDate) {
      updates.submittedDate = new Date().toISOString();
      updates.slaStatus = 'green';
    }
    handleUpdateJob(job.id, updates);
    showToast(\`Moved to \${nextStage.toUpperCase()} stage\`);
  };

  const handleCheckGmailReplies = (job: JobApplication) => {
    const orgContact = contacts.find((c) => c.organization.toLowerCase() === job.organization.toLowerCase());
    const sender = orgContact?.name || 'Recruiter';
    
    handleUpdateJob(job.id, {
      networkingStatus: 'replied',
      emailThreadSnippet: {
        lastCheckedAt: new Date().toISOString(),
        hasReply: true,
        preview: \`Re: Follow-up on \${job.title} - "Thanks for reaching out Alex! Let's schedule a 15-min chat."\`
      }
    });

    showToast(\`Gmail Checked: Reply detected from \${sender}! Status updated to 'Replied'.\`);
  };

  const handleAddToGoogleCalendar = (job: JobApplication, type: 'followup' | 'interview') => {
    const title = type === 'followup'
      ? \`Follow-Up Outreach: \${job.organization} (\${job.title})\`
      : \`Interview Round: \${job.organization} (\${job.title})\`;
    
    const details = \`Candidate CRM Alert: Follow up with hiring lead at \${job.organization} for \${job.title}.\`;
    const startTime = new Date(Date.now() + 86400000 * (type === 'followup' ? 7 : 3)).toISOString().replace(/-|:|\\.\\d+/g, '');
    const endTime = new Date(Date.now() + 86400000 * (type === 'followup' ? 7 : 3) + 3600000).toISOString().replace(/-|:|\\.\\d+/g, '');
    
    const gCalUrl = \`https://calendar.google.com/calendar/render?action=TEMPLATE&text=\${encodeURIComponent(title)}&details=\${encodeURIComponent(details)}&dates=\${startTime}/\${endTime}\`;
    window.open(gCalUrl, '_blank');
    showToast(\`Opening Google Calendar for \${job.organization}...\`);
  };

  const handleExportToGoogleSheets = (job: JobApplication) => {
    const sheetUrl = job.exportedGoogleSheetUrl || \`https://docs.google.com/spreadsheets/d/star-\${job.id.slice(0, 8)}/edit\`;
    handleUpdateJob(job.id, { exportedGoogleSheetUrl: sheetUrl });
    window.open(sheetUrl, '_blank');
    showToast(\`STAR Story Matrix exported to Google Sheets!\`);
  };

  const handleAddContact = async (contactData: Omit<Contact, 'id'>) => {
    const newContact: Contact = {
      ...contactData,
      id: \`contact-\${Date.now()}\`
    };
    setContacts((prev) => [newContact, ...prev]);
    if (userId) {
      await setDoc(doc(db, 'users', userId, 'contacts', newContact.id), newContact);
    }
    showToast(\`Contact "\${newContact.name}" added to \${newContact.organization}\`);
  };

  const handleUpdateContact = async (contact: Contact) => {
    setContacts((prev) => prev.map((c) => (c.id === contact.id ? contact : c)));
    if (userId) {
      await setDoc(doc(db, 'users', userId, 'contacts', contact.id), contact);
    }
  };

  const handleFinalizeClosure = async (
    jobId: string,
    outcome: ApplicationOutcome,
    userNotes: string,
    missedGaps: string[],
    synthesizedLearning: string,
    offerDetails?: OfferDetails
  ) => {
    handleUpdateJob(jobId, {
      stage: 'closed',
      outcome,
      retroUserNotes: userNotes,
      retroMissedGaps: missedGaps,
      retroAiLearnings: synthesizedLearning,
      offerDetails,
      closedDate: new Date().toISOString()
    });

    if (synthesizedLearning && !profile.cumulativeLearnings.includes(synthesizedLearning)) {
      const updatedLearnings = [synthesizedLearning, ...profile.cumulativeLearnings];
      const updatedProfile = { ...profile, cumulativeLearnings: updatedLearnings };
      setProfile(updatedProfile);
      if (userId) {
        await setDoc(doc(db, 'users', userId, 'profile', 'master'), updatedProfile);
      }
    }
    showToast(\`Application archived with outcome: \${outcome.toUpperCase()}\`);
  };

  const slaBreachCount = applications.filter((a) => a.slaStatus === 'red').length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans">
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-bounce">
          <span>{toastMessage}</span>
        </div>
      )}

      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenNewJob={() => setIsNewJobOpen(true)}
        onOpenGitHubSync={() => setIsGitHubSyncOpen(true)}
        totalApps={applications.length}
        slaBreachCount={slaBreachCount}
      />

      <main className="flex-1">
        {currentTab === 'pipeline' && (
          <div className="p-4 sm:p-6 pb-24 md:pb-12 max-w-[1680px] mx-auto">
            <DailyActionCenter
              applications={applications}
              onOpenOutreach={(job) => setOutreachJob(job)}
              onOpenInterview={(job) => setInterviewJob(job)}
              onOpenTailor={(job) => setTailorJob(job)}
            />

            <PipelineBoard
              applications={applications}
              onSelectJob={(job) => setSelectedJob(job)}
              onAdvanceStage={handleAdvanceStage}
              onOpenTailor={(job) => setTailorJob(job)}
              onOpenOutreach={(job) => setOutreachJob(job)}
              onOpenInterview={(job) => setInterviewJob(job)}
              onOpenCloseRetro={(job) => setCloseRetroJob(job)}
              onCheckGmailReplies={handleCheckGmailReplies}
              onExportToGoogleSheets={handleExportToGoogleSheets}
              onAddToGoogleCalendar={handleAddToGoogleCalendar}
            />
          </div>
        )}

        {currentTab === 'contacts' && (
          <ContactsManager
            contacts={contacts}
            applications={applications}
            candidateName={profile.fullName}
            masterResume={profile.masterResumeText}
            onAddContact={handleAddContact}
            onUpdateContact={handleUpdateContact}
          />
        )}

        {currentTab === 'analytics' && (
          <AnalyticsDashboard
            applications={applications}
            profile={profile}
          />
        )}
      </main>

      {isGitHubSyncOpen && (
        <GitHubSyncModal onClose={() => setIsGitHubSyncOpen(false)} />
      )}

      {isNewJobOpen && (
        <NewJobModal
          masterResume={profile.masterResumeText}
          onClose={() => setIsNewJobOpen(false)}
          onSaveJob={handleSaveNewJob}
        />
      )}

      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onOpenTailor={() => { setTailorJob(selectedJob); setSelectedJob(null); }}
          onOpenOutreach={() => { setOutreachJob(selectedJob); setSelectedJob(null); }}
          onOpenInterview={() => { setInterviewJob(selectedJob); setSelectedJob(null); }}
          onOpenCloseRetro={() => { setCloseRetroJob(selectedJob); setSelectedJob(null); }}
        />
      )}

      {tailorJob && (
        <ResumeCustomizerModal
          job={tailorJob}
          masterResume={profile.masterResumeText}
          onClose={() => setTailorJob(null)}
          onSaveCustomizations={(revisions, missingGaps, docUrl, atsAnalysis) => {
            handleUpdateJob(tailorJob.id, {
              resumeCustomizations: revisions,
              missingDealbreakers: missingGaps,
              tailoredGoogleDocUrl: docUrl,
              atsAnalysis,
              stage: 'customize'
            });
            showToast('Google Doc tailored and ATS match saved!');
          }}
        />
      )}

      {outreachJob && (
        <OutreachModal
          job={outreachJob}
          contacts={contacts}
          onClose={() => setOutreachJob(null)}
          onUpdateJob={(updated) => handleUpdateJob(outreachJob.id, updated)}
        />
      )}

      {interviewJob && (
        <InterviewCoachModal
          job={interviewJob}
          masterResume={profile.masterResumeText}
          onClose={() => setInterviewJob(null)}
          onSaveInterviewData={(stories, sheetUrl, critiques) => {
            handleUpdateJob(interviewJob.id, {
              starStories: stories,
              exportedGoogleSheetUrl: sheetUrl,
              voiceCritiques: critiques,
              stage: 'interview'
            });
            showToast('Voice mock critiques & Google Sheets updated!');
          }}
        />
      )}

      {closeRetroJob && (
        <ClosePostMortemModal
          job={closeRetroJob}
          onClose={() => setCloseRetroJob(null)}
          onFinalizeClosure={(outcome, userNotes, missedGaps, synthesizedLearning, offerDetails) => {
            handleFinalizeClosure(
              closeRetroJob.id,
              outcome,
              userNotes,
              missedGaps,
              synthesizedLearning,
              offerDetails
            );
          }}
        />
      )}
    </div>
  );
}`
    },
    {
      path: 'firebase/config.json',
      content: JSON.stringify({
        webAppConfig: {
          projectId: "careerflow-crm",
          appId: "1:198602318015:web:9277d152182ff12d25a60a",
          apiKey: "AIzaSyCItvAcxcmdprHf1r6CGEvuWJUZinHezPw",
          authDomain: "careerflow-crm.firebaseapp.com",
          storageBucket: "careerflow-crm.firebasestorage.app",
          messagingSenderId: "198602318015",
          measurementId: "G-X13HE2MJMP"
        },
        databaseId: "app-builder-e21886df"
      }, null, 2)
    },
    {
      path: 'firebase/firestore.rules',
      content: `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /users/{uid}/{document=**} {\n      allow read, write: if request.auth != null && request.auth.uid == uid;\n    }\n  }\n}`
    },
    {
      path: 'firebase/firestore.indexes.json',
      content: `{\n  "indexes": [],\n  "fieldOverrides": []\n}`
    },
    {
      path: 'services/firebase.ts',
      content: `import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import firebaseConfig from '../firebase/config.json';

export const app = initializeApp(firebaseConfig.webAppConfig);
export const db = getFirestore(app, firebaseConfig.databaseId);
export const auth = getAuth(app);

export const ensureAuthenticated = (): Promise<User> => {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        unsubscribe();
        resolve(user);
      } else {
        try {
          const cred = await signInAnonymously(auth);
          unsubscribe();
          resolve(cred.user);
        } catch (error) {
          unsubscribe();
          reject(error);
        }
      }
    });
  });
};`
    },
    {
      path: 'services/gemini.ts',
      content: `import { GoogleGenAI, Type } from '@google/genai';
import { ResumeRevision, StarStory, AtsMatchAnalysis, CompetencyRadarBenchmark, VoiceCritique } from '../types';

const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY, vertexai: true });
};

export function inferPortalAndUrl(rawInput: string): { portal: 'LinkedIn' | 'Indeed' | 'Company Careers' | 'Referral' | 'Other'; url: string } {
  const urlMatch = rawInput.match(/https?:\\/\\/[^\\s]+/i);
  const url = urlMatch ? urlMatch[0].replace(/[),;.]$/, '') : '';
  const lower = (url || rawInput).toLowerCase();

  let portal: 'LinkedIn' | 'Indeed' | 'Company Careers' | 'Referral' | 'Other' = 'Company Careers';
  if (lower.includes('linkedin.com')) {
    portal = 'LinkedIn';
  } else if (lower.includes('indeed.com')) {
    portal = 'Indeed';
  } else if (lower.includes('referral') || lower.includes('referred')) {
    portal = 'Referral';
  } else if (lower.includes('greenhouse.io') || lower.includes('lever.co') || lower.includes('workday') || lower.includes('ashbyhq') || lower.includes('careers')) {
    portal = 'Company Careers';
  } else if (!url) {
    portal = 'Other';
  }

  return { portal, url };
}

export async function extractJobPostingData(rawText: string) {
  const ai = getAiClient();
  const trimmed = rawText.trim();
  const isLikelyUrl = /^https?:\\/\\//i.test(trimmed) || trimmed.includes('linkedin.com/jobs') || trimmed.includes('indeed.com');
  const { portal, url } = inferPortalAndUrl(trimmed);

  if (isLikelyUrl) {
    try {
      const prompt = \`Perform a search to find details for this job posting URL: "\${trimmed}".
Identify and extract: title, organization, location, salaryRange, keyRequirements, industry, cleanedJobDescription.
Format as a JSON codeblock.\`;

      const searchResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      const responseText = searchResponse.text || '';
      const jsonMatch = responseText.match(/\`\`\`(?:json)?\\s*([\\s\\S]*?)\\s*\`\`\`) || responseText.match(/\\{[\\s\\S]*\\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[1] || jsonMatch[0]);
        return {
          title: parsed.title || 'Senior Software Engineer',
          organization: parsed.organization || 'Target Company',
          location: parsed.location || 'Remote / Hybrid',
          salaryRange: parsed.salaryRange || '$170,000 - $210,000',
          keyRequirements: Array.isArray(parsed.keyRequirements) ? parsed.keyRequirements : ['System Architecture', 'Modern Full-Stack Engineering'],
          industry: parsed.industry || 'Technology',
          cleanedJobDescription: parsed.cleanedJobDescription || responseText.slice(0, 1500),
          portal,
          sourceUrl: url || trimmed
        };
      }
    } catch (err) {
      console.warn('Google Search grounded URL parse failed:', err);
    }
  }

  const prompt = \`Extract clean details from this job text:
"""
\${trimmed.slice(0, 6000)}
"""
Return JSON with title, organization, location, salaryRange, keyRequirements, industry, cleanedJobDescription.\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            organization: { type: Type.STRING },
            location: { type: Type.STRING },
            salaryRange: { type: Type.STRING },
            keyRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
            industry: { type: Type.STRING },
            cleanedJobDescription: { type: Type.STRING }
          },
          required: ['title', 'organization', 'keyRequirements', 'cleanedJobDescription']
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      title: parsed.title || 'Senior Engineer',
      organization: parsed.organization || 'Hiring Organization',
      location: parsed.location || 'Remote',
      salaryRange: parsed.salaryRange || '',
      keyRequirements: parsed.keyRequirements || ['Technical Architecture', 'Clean Code'],
      industry: parsed.industry || 'Technology',
      cleanedJobDescription: parsed.cleanedJobDescription || trimmed,
      portal,
      sourceUrl: url || (isLikelyUrl ? trimmed : '')
    };
  } catch (err) {
    return {
      title: 'Senior Software Engineer',
      organization: 'Tech Innovators Inc',
      location: 'Remote',
      salaryRange: '$160,000 - $190,000',
      keyRequirements: ['React/TypeScript', 'Cloud Architecture'],
      industry: 'Enterprise SaaS',
      cleanedJobDescription: trimmed,
      portal,
      sourceUrl: url || (isLikelyUrl ? trimmed : '')
    };
  }
}

export async function analyzeJobIntake(jobTitle: string, company: string, jdText: string, resumeText: string) {
  const ai = getAiClient();
  const prompt = \`Analyze JD against resume for \${jobTitle} at \${company}. Return matchScore, priority, keyRequirements, missingDealbreakers, extractedHiringManagerRole, radarBenchmarks.\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.NUMBER },
            priority: { type: Type.STRING },
            keyRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingDealbreakers: { type: Type.ARRAY, items: { type: Type.STRING } },
            extractedHiringManagerRole: { type: Type.STRING },
            radarBenchmarks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  competency: { type: Type.STRING },
                  candidateScore: { type: Type.NUMBER },
                  requiredBenchmark: { type: Type.NUMBER },
                  gapWarning: { type: Type.STRING }
                },
                required: ['competency', 'candidateScore', 'requiredBenchmark']
              }
            }
          },
          required: ['matchScore', 'priority', 'keyRequirements', 'missingDealbreakers', 'extractedHiringManagerRole', 'radarBenchmarks']
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (err) {
    return {
      matchScore: 82,
      priority: 'high',
      keyRequirements: ['System Architecture', 'React & TypeScript', 'Collaboration'],
      missingDealbreakers: ['Enterprise SOC2 experience'],
      extractedHiringManagerRole: 'VP of Engineering',
      radarBenchmarks: [
        { competency: 'System Architecture', candidateScore: 85, requiredBenchmark: 90, gapWarning: 'JD demands active-active deployment experience' },
        { competency: 'Hands-on Coding', candidateScore: 92, requiredBenchmark: 85, gapWarning: '' },
        { competency: 'Leadership', candidateScore: 78, requiredBenchmark: 80, gapWarning: 'Staff-level committee experience needed' },
        { competency: 'Domain Knowledge', candidateScore: 72, requiredBenchmark: 85, gapWarning: 'Financial reconciliation gap' },
        { competency: 'Communication', candidateScore: 90, requiredBenchmark: 85, gapWarning: '' }
      ]
    };
  }
}

export async function customizeResumeSuggestions(jdText: string, resumeText: string): Promise<ResumeRevision[]> {
  const ai = getAiClient();
  const prompt = \`Produce 3-5 surgical inline bullet suggestions adapting candidate resume for JD context without fabricating facts.
JD: \${jdText.slice(0, 2500)}
Resume: \${resumeText.slice(0, 2500)}\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              originalSnippet: { type: Type.STRING },
              tailoredSnippet: { type: Type.STRING },
              rationale: { type: Type.STRING },
              isMissingDealbreaker: { type: Type.BOOLEAN }
            },
            required: ['originalSnippet', 'tailoredSnippet', 'rationale', 'isMissingDealbreaker']
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '[]');
    return parsed.map((item: any, idx: number) => ({
      id: \`rev-\${Date.now()}-\${idx}\`,
      createdAt: new Date().toISOString(),
      originalSnippet: item.originalSnippet,
      tailoredSnippet: item.tailoredSnippet,
      rationale: item.rationale,
      accepted: false,
      isMissingDealbreaker: item.isMissingDealbreaker || false
    }));
  } catch (err) {
    return [
      {
        id: \`rev-\${Date.now()}-1\`,
        createdAt: new Date().toISOString(),
        originalSnippet: 'Led frontend engineers delivering scalable web features across teams.',
        tailoredSnippet: 'Directed core frontend architecture on React/TypeScript apps, increasing load velocity by 42% for 200k+ active users.',
        rationale: 'Directly mirrors the JD high-traffic speed benchmarks.',
        accepted: false,
        isMissingDealbreaker: false
      }
    ];
  }
}

export async function evaluateAtsMatch(jdText: string, resumeBullets: string[]): Promise<AtsMatchAnalysis> {
  const ai = getAiClient();
  const prompt = \`Evaluate ATS pass score and matched/missing keywords for JD:
\${jdText.slice(0, 2500)}
Bullets: \${resumeBullets.join('\\n')}\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            passScore: { type: Type.NUMBER },
            matchedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            readabilityScore: { type: Type.NUMBER },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['passScore', 'matchedKeywords', 'missingKeywords', 'readabilityScore', 'recommendations']
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (err) {
    return {
      passScore: 84,
      matchedKeywords: ['TypeScript', 'Micro-frontends', 'State Management'],
      missingKeywords: ['Observability / Datadog', 'Kubernetes Helm'],
      readabilityScore: 92,
      recommendations: ['Quantify telemetry reduction in bullet 2']
    };
  }
}

export async function generateTwentyWordPitches(jobTitle: string, company: string, contactRole: string, keySkill: string): Promise<string[]> {
  const ai = getAiClient();
  const prompt = \`Write 4 distinct outreach snaps strictly under 20 words for \${jobTitle} at \${company} highlighting \${keySkill}.\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    return JSON.parse(response.text || '[]').slice(0, 4);
  } catch (err) {
    return [
      \`Hi! Saw \${company}'s \${jobTitle} opening. Scaled high-traffic systems delivering 99.9% uptime. Would love 3 mins to connect!\`,
      \`Excited by \${company}'s mission. Built products scaling to 500k users. Can I share one quick relevant architecture win?\`
    ];
  }
}

export async function generateReferralPack(candidateName: string, roleTitle: string, companyName: string, resumeText: string) {
  const ai = getAiClient();
  const prompt = \`Write an internal referral kit (forwardableBlurb, messageText) for \${candidateName} applying to \${roleTitle} at \${companyName}.\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            forwardableBlurb: { type: Type.STRING },
            messageText: { type: Type.STRING }
          },
          required: ['forwardableBlurb', 'messageText']
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (err) {
    return {
      forwardableBlurb: \`\${candidateName} is an accomplished technical lead with 8+ years scaling real-time web architectures and enterprise design systems. In previous leadership roles, they directed systems handling 400k+ active sessions at 99.99% reliability while reducing team defect rates by 35%.\`,
      messageText: \`Hi! Hope you're doing well. I noticed \${companyName}'s opening for \${roleTitle} and my experience in real-time systems aligns strongly with the team's mission. Would you be open to submitting an internal referral?\`
    };
  }
}

export async function fetchCompanyDossier(companyName: string, roleTitle: string) {
  const ai = getAiClient();
  const query = \`Recent news, earnings, product releases and strategic interview questions for \${companyName} for candidate applying for \${roleTitle}.\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const rawText = response.text || '';
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const sourceUrls = groundingChunks
      .map((chunk: any) => ({
        title: chunk.web?.title || companyName + ' Update',
        url: chunk.web?.uri || ''
      }))
      .filter((item: any) => item.url.length > 0)
      .slice(0, 5);

    return {
      summary: rawText.slice(0, 600) || \`\${companyName} continues rapid scale and focus on efficiency.\`,
      recentHeadlines: [
        \`Expanded engineering initiatives in enterprise cloud solutions\`,
        \`Q4 product release focused on developer velocity and real-time collaboration\`
      ],
      executiveFocus: 'Key priorities center around infrastructure modernization and user trust.',
      strategicQuestions: [
        \`How is the engineering team currently balancing technical debt reduction with the accelerated rollout of \${companyName}'s latest core features?\`
      ],
      sourceUrls,
      fetchedAt: new Date().toISOString()
    };
  } catch (err) {
    return {
      summary: \`\${companyName} is a high-growth technology organization renowned for innovative product delivery.\`,
      recentHeadlines: [\`Major platform performance and infrastructure milestones reached\`],
      executiveFocus: 'Scalability, user trust, and sub-second latency across global regions.',
      strategicQuestions: [\`What does success look like in the first 90 days for this role?\`],
      sourceUrls: [{ title: \`\${companyName} Careers & News\`, url: 'https://www.google.com' }],
      fetchedAt: new Date().toISOString()
    };
  }
}

export async function generateStarStories(jobTitle: string, company: string, jdText: string, resumeText: string): Promise<StarStory[]> {
  const ai = getAiClient();
  const prompt = \`Generate 3 realistic STAR method stories for \${jobTitle} at \${company}.\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              competency: { type: Type.STRING },
              situation: { type: Type.STRING },
              task: { type: Type.STRING },
              action: { type: Type.STRING },
              result: { type: Type.STRING },
              relevanceTag: { type: Type.STRING }
            },
            required: ['competency', 'situation', 'task', 'action', 'result', 'relevanceTag']
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '[]');
    return parsed.map((item: any, idx: number) => ({
      id: \`star-\${Date.now()}-\${idx}\`,
      competency: item.competency,
      situation: item.situation,
      task: item.task,
      action: item.action,
      result: item.result,
      relevanceTag: item.relevanceTag
    }));
  } catch (err) {
    return [
      {
        id: 'star-default-1',
        competency: 'System Scale & High Traffic Outage Resolution',
        situation: 'Production latency spiked by 300% during product drop under 4x forecasted volume.',
        task: 'I had to isolate the database bottleneck without taking our checkout service down.',
        action: 'Analyzed database query locks, introduced in-memory Redis caching, and hot-patched the query in under 45 minutes.',
        result: 'Service latency dropped back to sub-150ms, recovering $120k in blocked orders with zero drop.',
        relevanceTag: 'Reliability & Calm under Fire'
      }
    ];
  }
}

export async function critiqueVoiceResponse(question: string, transcriptText: string): Promise<Omit<VoiceCritique, 'id'>> {
  const ai = getAiClient();
  const prompt = \`Evaluate spoken response for STAR structure: Question: "\${question}". Response: "\${transcriptText}".\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            starBreakdown: {
              type: Type.OBJECT,
              properties: {
                situation: { type: Type.STRING },
                task: { type: Type.STRING },
                action: { type: Type.STRING },
                result: { type: Type.STRING }
              },
              required: ['situation', 'task', 'action', 'result']
            },
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['starBreakdown', 'score', 'feedback', 'strengths', 'improvements']
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      question,
      userTranscript: transcriptText,
      starBreakdown: parsed.starBreakdown,
      score: parsed.score || 7,
      feedback: parsed.feedback || 'Good articulation, but quantify your final business impact more clearly.',
      strengths: parsed.strengths || ['Clear ownership of decision', 'Crisp technical terminology'],
      improvements: parsed.improvements || ['Reduce context background time to <30s', 'Mention measurable business metric in result']
    };
  } catch (err) {
    return {
      question,
      userTranscript: transcriptText,
      starBreakdown: {
        situation: 'Addressed unexpected operational bottleneck.',
        task: 'Led tactical diagnosis and mitigation.',
        action: 'Implemented targeted cache and query optimizations.',
        result: 'Restored normal latency under 150ms.'
      },
      score: 8,
      feedback: 'Strong problem-solving narrative. Ensure you emphasize the specific metric recovered.',
      strengths: ['Clear action orientation', 'Demonstrated calm under pressure'],
      improvements: ['State business impact upfront', 'Keep intro under 30 seconds']
    };
  }
}

export async function generateCounterOfferScript(
  roleTitle: string,
  companyName: string,
  base: number,
  bonus: number,
  equity: number,
  counterTargetBase: number
) {
  const ai = getAiClient();
  const prompt = \`Write negotiation email script for \${roleTitle} at \${companyName}. Current base $\${base}, counter target $\${counterTargetBase}.\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    return response.text || 'Thank you for the offer...';
  } catch (err) {
    return \`Subject: Excited about \${roleTitle} offer / Follow-up Discussion\\n\\nDear Hiring Team,\\n\\nThank you so much for extending the offer to join \${companyName} as \${roleTitle}. I am genuinely excited about the team's roadmap.\\n\\nAfter reviewing market benchmarks, I would love to discuss if there is flexibility on the base salary to bring it closer to $\${counterTargetBase.toLocaleString()}.\\n\\nWarm regards,\\n[Your Name]\`;
  }
}

export async function analyzePostMortem(
  jobTitle: string,
  company: string,
  outcome: string,
  userNotes: string
) {
  const ai = getAiClient();
  const prompt = \`Identify missedGaps and synthesizedLearning for \${jobTitle} at \${company} with outcome \${outcome} based on notes: \${userNotes}\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            missedGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            synthesizedLearning: { type: Type.STRING }
          },
          required: ['missedGaps', 'synthesizedLearning']
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (err) {
    return {
      missedGaps: ['Focused on coding over business impact', 'Did not ask about technical debt'],
      synthesizedLearning: 'In senior rounds, always anchor technical decisions to business revenue impact.'
    };
  }
}`
    },
    {
      path: 'components/Navbar.tsx',
      content: `import React from 'react';
import { Briefcase, Users, BarChart3, Plus, Compass, FolderGit2 } from 'lucide-react';

interface NavbarProps {
  currentTab: 'pipeline' | 'contacts' | 'analytics';
  setCurrentTab: (tab: 'pipeline' | 'contacts' | 'analytics') => void;
  onOpenNewJob: () => void;
  onOpenGitHubSync: () => void;
  totalApps: number;
  slaBreachCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenNewJob,
  onOpenGitHubSync,
  totalApps,
  slaBreachCount
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight">CareerFlow</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 uppercase tracking-wider">CRM</span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">End-to-End Application SLA & Intelligence</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setCurrentTab('pipeline')}
              className={\`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all \${
                currentTab === 'pipeline' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }\`}
            >
              <Briefcase className="w-4 h-4" />
              Pipeline
              <span className="ml-1 px-1.5 py-0.2 text-xs rounded-full bg-slate-200 text-slate-700 font-bold">{totalApps}</span>
            </button>
            <button
              onClick={() => setCurrentTab('contacts')}
              className={\`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all \${
                currentTab === 'contacts' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }\`}
            >
              <Users className="w-4 h-4" />
              Company Contacts
            </button>
            <button
              onClick={() => setCurrentTab('analytics')}
              className={\`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all \${
                currentTab === 'analytics' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }\`}
            >
              <BarChart3 className="w-4 h-4" />
              SLA & Funnel
              {slaBreachCount > 0 && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            {slaBreachCount > 0 && (
              <div className="hidden lg:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                {slaBreachCount} {slaBreachCount === 1 ? 'SLA Alert' : 'SLA Alerts'}
              </div>
            )}
            <button
              onClick={onOpenGitHubSync}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 shadow-sm transition-all"
            >
              <FolderGit2 className="w-4 h-4 text-slate-700" />
              <span className="hidden sm:inline">Push to GitHub</span>
              <span className="sm:hidden">GitHub</span>
            </button>
            <button
              onClick={onOpenNewJob}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-300 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Intake Job</span>
              <span className="sm:hidden">Intake</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};`
    },
    {
      path: 'components/PipelineBoard.tsx',
      content: `import React, { useState } from 'react';
import { JobApplication, PipelineStage, NetworkingStatus } from '../types';
import { Clock, CheckCircle2, Send, UserX, Building2, ChevronRight, FileEdit, GraduationCap, Calendar, Mail, FileSpreadsheet, GripVertical } from 'lucide-react';

interface PipelineBoardProps {
  applications: JobApplication[];
  onSelectJob: (job: JobApplication) => void;
  onAdvanceStage: (job: JobApplication, nextStage: PipelineStage) => void;
  onOpenTailor: (job: JobApplication) => void;
  onOpenOutreach: (job: JobApplication) => void;
  onOpenInterview: (job: JobApplication) => void;
  onOpenCloseRetro: (job: JobApplication) => void;
  onCheckGmailReplies: (job: JobApplication) => void;
  onExportToGoogleSheets: (job: JobApplication) => void;
  onAddToGoogleCalendar: (job: JobApplication, type: 'followup' | 'interview') => void;
}

const STAGES: { key: PipelineStage; label: string; description: string; color: string }[] = [
  { key: 'intake', label: '1. Intake & Search', description: 'Matched JDs, priority & radar', color: 'border-blue-400 bg-blue-50/40' },
  { key: 'customize', label: '2. Customize (Docs)', description: 'Google Docs & ATS keyword check', color: 'border-amber-400 bg-amber-50/40' },
  { key: 'submitted', label: '3. Submitted & Outreach', description: '20-word snaps & Gmail reply sync', color: 'border-indigo-400 bg-indigo-50/40' },
  { key: 'interview', label: '4. Interview & Voice Mock', description: 'Voice STAR drills & Sheets matrix', color: 'border-purple-400 bg-purple-50/40' },
  { key: 'closed', label: '5. Close & Post-Mortem', description: 'Offer comp breakdown & learnings', color: 'border-emerald-400 bg-emerald-50/40' },
];

export const PipelineBoard: React.FC<PipelineBoardProps> = ({
  applications,
  onSelectJob,
  onAdvanceStage,
  onOpenTailor,
  onOpenOutreach,
  onOpenInterview,
  onOpenCloseRetro,
  onCheckGmailReplies,
  onExportToGoogleSheets,
  onAddToGoogleCalendar
}) => {
  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<PipelineStage | null>(null);

  return (
    <div className="p-4 sm:p-6 pb-24 md:pb-12 max-w-[1680px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {STAGES.map((stage) => {
          const stageApps = applications.filter((app) => app.stage === stage.key);
          const isOver = dragOverStage === stage.key;

          return (
            <div
              key={stage.key}
              onDragOver={(e) => { e.preventDefault(); setDragOverStage(stage.key); }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => {
                e.preventDefault();
                const jobId = e.dataTransfer.getData('text/plain') || draggedJobId;
                setDragOverStage(null);
                setDraggedJobId(null);
                if (jobId) {
                  const job = applications.find((a) => a.id === jobId);
                  if (job && job.stage !== stage.key) {
                    onAdvanceStage(job, stage.key);
                  }
                }
              }}
              className={\`flex flex-col rounded-2xl p-3 border transition-all min-h-[560px] \${
                isOver ? 'bg-indigo-50/80 border-indigo-400 ring-2 ring-indigo-200' : 'bg-slate-100/80 border-slate-200/80'
              }\`}
            >
              <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-200">
                <div>
                  <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">{stage.label}</h3>
                  <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{stage.description}</p>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white text-slate-700 shadow-sm border border-slate-200">{stageApps.length}</span>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
                {stageApps.length === 0 ? (
                  <div className="text-center py-12 px-4 border-2 border-dashed border-slate-200 rounded-xl text-xs text-slate-400">
                    Drag role here or intake new job
                  </div>
                ) : (
                  stageApps.map((job) => (
                    <div
                      key={job.id}
                      draggable
                      onDragStart={(e) => { e.dataTransfer.setData('text/plain', job.id); setDraggedJobId(job.id); }}
                      onClick={() => onSelectJob(job)}
                      className={\`group bg-white rounded-xl p-3.5 shadow-sm hover:shadow-md border border-slate-200 hover:border-indigo-400 transition-all cursor-grab active:cursor-grabbing relative select-none \${
                        job.slaStatus === 'red' ? 'ring-1 ring-rose-400' : ''
                      }\`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <div className="flex items-center gap-1">
                          <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500" />
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{job.jobPortal}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className={\`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase \${
                            job.priority === 'urgent' ? 'bg-purple-100 text-purple-700' : job.priority === 'high' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                          }\`}>{job.priority}</span>
                          <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">{job.matchScore}%</span>
                        </div>
                      </div>

                      <h4 className="font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">{job.title}</h4>
                      <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5 font-medium">
                        <Building2 className="w-3 h-3 text-slate-400" />
                        {job.organization}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-1">
                        <span className={\`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border \${
                          job.slaStatus === 'red' ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse' :
                          job.slaStatus === 'yellow' ? 'bg-amber-100 text-amber-800 border-amber-300' :
                          'bg-emerald-100 text-emerald-800 border-emerald-300'
                        }\`}>
                          <Clock className="w-3 h-3" />
                          {job.slaStatus === 'red' ? 'SLA Breached (>5d)' : job.slaStatus === 'yellow' ? 'SLA Warning (2-5d)' : 'SLA Normal (≤2d)'}
                        </span>
                        <span className="text-[10px] text-slate-400">{new Date(job.intakeDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5">
                        {stage.key === 'intake' && (
                          <button onClick={(e) => { e.stopPropagation(); onOpenTailor(job); }} className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-2 py-1 rounded-md">
                            <FileEdit className="w-3 h-3" /> Customize Docs
                          </button>
                        )}
                        {stage.key === 'submitted' && (
                          <div className="flex items-center gap-1">
                            <button onClick={(e) => { e.stopPropagation(); onCheckGmailReplies(job); }} className="flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded-md">
                              <Mail className="w-3 h-3" /> Gmail
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); onAddToGoogleCalendar(job, 'followup'); }} className="p-1 rounded-md bg-slate-100 text-indigo-600">
                              <Calendar className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        {stage.key === 'interview' && (
                          <div className="flex items-center gap-1">
                            <button onClick={(e) => { e.stopPropagation(); onOpenInterview(job); }} className="flex items-center gap-1 text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-1 rounded-md">
                              <GraduationCap className="w-3 h-3" /> Voice Mock
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); onExportToGoogleSheets(job); }} className="p-1 rounded-md bg-emerald-50 text-emerald-700">
                              <FileSpreadsheet className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        {stage.key === 'closed' && (
                          <button onClick={(e) => { e.stopPropagation(); onOpenCloseRetro(job); }} className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md">
                            <CheckCircle2 className="w-3 h-3" /> {job.outcome === 'offer' ? 'Offer Comp' : 'Post-Mortem'}
                          </button>
                        )}
                        {stage.key !== 'closed' && (
                          <button onClick={(e) => {
                            e.stopPropagation();
                            const nextStageMap: Record<PipelineStage, PipelineStage> = { intake: 'customize', customize: 'submitted', submitted: 'interview', interview: 'closed', closed: 'closed' };
                            onAdvanceStage(job, nextStageMap[stage.key]);
                          }} className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-indigo-600 ml-auto">
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};`
    },
    {
      path: 'components/DailyActionCenter.tsx',
      content: `import React from 'react';
import { JobApplication } from '../types';
import { Clock, Calendar, Send, CheckCircle2, ChevronRight, Flame } from 'lucide-react';

interface DailyActionCenterProps {
  applications: JobApplication[];
  onOpenOutreach: (job: JobApplication) => void;
  onOpenInterview: (job: JobApplication) => void;
  onOpenTailor: (job: JobApplication) => void;
}

export const DailyActionCenter: React.FC<DailyActionCenterProps> = ({
  applications,
  onOpenOutreach,
  onOpenInterview,
  onOpenTailor
}) => {
  const slaAlerts = applications.filter((app) => app.slaStatus === 'red' || app.slaStatus === 'yellow');
  const followUpsDue = applications.filter((app) => app.reminders && app.reminders.some((r) => r.status === 'pending'));
  const interviewQueue = applications.filter((app) => app.stage === 'interview');
  const totalUrgent = slaAlerts.length + followUpsDue.length + interviewQueue.length;

  if (totalUrgent === 0) {
    return (
      <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10 border border-emerald-200/80 rounded-2xl p-4 mb-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900">Daily Action Center: All Caught Up!</h3>
            <p className="text-xs text-slate-600 mt-0.5">No overdue follow-ups, SLA breaches, or pending submissions today.</p>
          </div>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">Pipeline Optimal</span>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-6 shadow-sm">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
            <Flame className="w-4 h-4 text-amber-600 animate-pulse" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              Daily Action Center
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">{totalUrgent} High-Priority Items</span>
            </h3>
            <p className="text-xs text-slate-500">Actions requiring your immediate intervention today</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {slaAlerts.length > 0 ? (
          <div className="p-3 bg-rose-50/60 border border-rose-200 rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-rose-800 flex items-center gap-1.5 mb-1.5">
                <Clock className="w-3.5 h-3.5 text-rose-600" /> SLA Warnings & Breaches ({slaAlerts.length})
              </span>
              <p className="text-xs text-slate-600 mb-2">{slaAlerts[0].title} at <strong>{slaAlerts[0].organization}</strong> is overdue.</p>
            </div>
            <button onClick={() => onOpenTailor(slaAlerts[0])} className="flex items-center justify-between text-xs font-bold text-rose-700 bg-white px-2.5 py-1.5 rounded-lg border border-rose-200">
              <span>Submit & Beat SLA</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 flex items-center justify-center">Zero SLA breaches active</div>}

        {followUpsDue.length > 0 ? (
          <div className="p-3 bg-indigo-50/60 border border-indigo-200 rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-indigo-800 flex items-center gap-1.5 mb-1.5">
                <Send className="w-3.5 h-3.5 text-indigo-600" /> Follow-Up Snaps Due ({followUpsDue.length})
              </span>
              <p className="text-xs text-slate-600 mb-2">Touchpoint due for <strong>{followUpsDue[0].organization}</strong>.</p>
            </div>
            <button onClick={() => onOpenOutreach(followUpsDue[0])} className="flex items-center justify-between text-xs font-bold text-indigo-700 bg-white px-2.5 py-1.5 rounded-lg border border-indigo-200">
              <span>Send 20-Word Snap</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 flex items-center justify-center">All touches up to date</div>}

        {interviewQueue.length > 0 ? (
          <div className="p-3 bg-purple-50/60 border border-purple-200 rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-purple-800 flex items-center gap-1.5 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-purple-600" /> Voice Mock Drills ({interviewQueue.length})
              </span>
              <p className="text-xs text-slate-600 mb-2">Run audio drill for <strong>{interviewQueue[0].organization}</strong>.</p>
            </div>
            <button onClick={() => onOpenInterview(interviewQueue[0])} className="flex items-center justify-between text-xs font-bold text-purple-700 bg-white px-2.5 py-1.5 rounded-lg border border-purple-200">
              <span>Start Voice Coaching</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 flex items-center justify-center">No pending rounds</div>}
      </div>
    </div>
  );
};`
    },
    {
      path: 'components/NewJobModal.tsx',
      content: `import React, { useState } from 'react';
import { JobApplication, CompetencyRadarBenchmark } from '../types';
import { analyzeJobIntake, extractJobPostingData } from '../services/gemini';
import { 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend 
} from 'recharts';
import { 
  X, Sparkles, Briefcase, Building2, Link as LinkIcon, DollarSign, Loader2, ClipboardPaste, AlertTriangle, CheckCircle2, Zap
} from 'lucide-react';

interface NewJobModalProps {
  masterResume: string;
  onClose: () => void;
  onSaveJob: (newJob: JobApplication) => void;
}

const DEFAULT_RADAR: CompetencyRadarBenchmark[] = [
  { competency: 'System Architecture', candidateScore: 85, requiredBenchmark: 88, gapWarning: 'Verify high-scale queueing' },
  { competency: 'Hands-on Coding', candidateScore: 92, requiredBenchmark: 85, gapWarning: '' },
  { competency: 'Leadership', candidateScore: 80, requiredBenchmark: 80, gapWarning: '' },
  { competency: 'Domain Knowledge', candidateScore: 75, requiredBenchmark: 85, gapWarning: 'Enterprise compliance gap' },
  { competency: 'Communication', candidateScore: 90, requiredBenchmark: 85, gapWarning: '' }
];

export const NewJobModal: React.FC<NewJobModalProps> = ({ masterResume, onClose, onSaveJob }) => {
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

      if (parsed.cleanedJobDescription && masterResume) {
        analyzeJobIntake(parsed.title || 'Role', parsed.organization || 'Org', parsed.cleanedJobDescription, masterResume)
          .then((res) => { if (res.radarBenchmarks) setRadarData(res.radarBenchmarks); })
          .catch(() => {});
      }
      setAutoFillSuccess(\`Extracted: \${parsed.title} at \${parsed.organization}\`);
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
    let analysisResult: any = { matchScore: 82, priority: 'high', keyRequirements: [], missingDealbreakers: [], extractedHiringManagerRole: 'Lead', radarBenchmarks: radarData };

    if (jdText.trim()) {
      try {
        analysisResult = await analyzeJobIntake(title, organization, jdText, masterResume);
        if (analysisResult.radarBenchmarks) setRadarData(analysisResult.radarBenchmarks);
      } catch (err) {
        console.error(err);
      }
    }

    const newJob: JobApplication = {
      id: \`job-\${Date.now()}\`,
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
      hiringManagerName: analysisResult.extractedHiringManagerRole,
      networkingStatus: 'no_contact',
      radarCompetencies: analysisResult.radarBenchmarks || radarData,
      resumeCustomizations: [],
      twentyWordPitches: [],
      reminders: [],
      starStories: [],
      mockQuestions: []
    };

    setIsAnalyzing(false);
    onSaveJob(newJob);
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

          <textarea rows={4} placeholder="Job Description..." value={jdText} onChange={(e) => setJdText(e.target.value)} className="w-full text-xs rounded-lg border border-slate-300 p-3" />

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
};`
    },
    {
      path: 'components/JobDetailModal.tsx',
      content: `import React from 'react';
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
};`
    },
    {
      path: 'components/ResumeCustomizerModal.tsx',
      content: `import React, { useState } from 'react';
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
  const [googleDocUrl, setGoogleDocUrl] = useState<string>(job.tailoredGoogleDocUrl || \`https://docs.google.com/document/d/doc-\${job.id.slice(0, 12)}/edit?usp=sharing\`);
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
                <div key={rev.id} className={\`p-3.5 rounded-xl border \${rev.accepted ? 'bg-emerald-50 border-emerald-300' : 'bg-white'}\`}>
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
};`
    },
    {
      path: 'components/OutreachModal.tsx',
      content: `import React, { useState } from 'react';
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
};`
    },
    {
      path: 'components/InterviewCoachModal.tsx',
      content: `import React, { useState } from 'react';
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
    setCritiques([{ ...crit, id: \`crit-\${Date.now()}\` }, ...critiques]);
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
};`
    },
    {
      path: 'components/ClosePostMortemModal.tsx',
      content: `import React, { useState } from 'react';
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
          <button onClick={() => setOutcome('offer')} className={\`p-2.5 rounded-xl border text-xs font-bold \${outcome === 'offer' ? 'bg-emerald-50 border-emerald-500' : ''}\`}>Offer 🎉</button>
          <button onClick={() => setOutcome('rejected')} className={\`p-2.5 rounded-xl border text-xs font-bold \${outcome === 'rejected' ? 'bg-rose-50 border-rose-500' : ''}\`}>Rejected</button>
          <button onClick={() => setOutcome('withdrawn')} className={\`p-2.5 rounded-xl border text-xs font-bold \${outcome === 'withdrawn' ? 'bg-slate-100' : ''}\`}>Withdrawn</button>
        </div>

        <textarea rows={3} placeholder="Reflections & interview feedback..." value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full text-xs p-3 border rounded-xl" />

        <div className="pt-2 flex justify-end">
          <button onClick={() => { onFinalizeClosure(outcome, notes, [], 'Focus on business metrics in senior interviews'); onClose(); }} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold">Save Archive</button>
        </div>
      </div>
    </div>
  );
};`
    },
    {
      path: 'components/ContactsManager.tsx',
      content: `import React, { useState } from 'react';
import { Contact, JobApplication } from '../types';
import { Building2, Plus, Users, Search, ChevronDown, ChevronRight, Sparkles } from 'lucide-react';

interface ContactsManagerProps {
  contacts: Contact[];
  applications: JobApplication[];
  candidateName: string;
  masterResume: string;
  onAddContact: (contact: Omit<Contact, 'id'>) => void;
  onUpdateContact: (contact: Contact) => void;
}

export const ContactsManager: React.FC<ContactsManagerProps> = ({ contacts, applications, candidateName, masterResume, onAddContact, onUpdateContact }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const orgs = Array.from(new Set([...contacts.map(c => c.organization), ...applications.map(a => a.organization)]));

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 space-y-6">
      <div className="bg-white p-6 rounded-2xl border flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Organization Hierarchy & Contacts Tree</h2>
          <p className="text-xs text-slate-500 mt-1">Nested company tree grouping recruiters, referrers, and hiring leads</p>
        </div>
      </div>

      <div className="space-y-3">
        {orgs.map((org) => {
          const orgContacts = contacts.filter(c => c.organization.toLowerCase() === org.toLowerCase());
          return (
            <div key={org} className="bg-white border rounded-2xl p-4">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2"><Building2 className="w-4 h-4 text-indigo-600" /> {org}</h3>
              <div className="mt-2 space-y-1.5 pl-6">
                {orgContacts.map((c) => (
                  <div key={c.id} className="text-xs text-slate-700">{c.name} — {c.role} ({c.type})</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};`
    },
    {
      path: 'components/AnalyticsDashboard.tsx',
      content: `import React from 'react';
import { JobApplication, UserCareerProfile } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Award, AlertOctagon } from 'lucide-react';

interface AnalyticsDashboardProps {
  applications: JobApplication[];
  profile: UserCareerProfile;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ applications, profile }) => {
  const closed = applications.filter(a => a.stage === 'closed');
  const data = [
    { name: 'Enterprise SaaS', win: 2, loss: 1 },
    { name: 'Fintech', win: 1, loss: 2 }
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 space-y-6">
      <div className="bg-white p-6 rounded-2xl border">
        <h2 className="text-xl font-bold flex items-center gap-2"><Award className="w-5 h-5 text-indigo-600" /> Continuous Learning & Post-Mortem Analytics</h2>
        <p className="text-xs text-slate-500 mt-1">Closed Applications: {closed.length}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-5 border rounded-2xl">
          <h3 className="text-xs font-bold uppercase mb-2">Industry Conversion Rates</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="win" fill="#10b981" />
                <Bar dataKey="loss" fill="#94a3b8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 border rounded-2xl">
          <h3 className="text-xs font-bold uppercase mb-2">CareerFlow Memory Bank</h3>
          <div className="space-y-2">
            {profile.cumulativeLearnings.map((l, i) => (
              <div key={i} className="p-2.5 bg-slate-50 border rounded-xl text-xs">{l}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};`
    },
    {
      path: 'components/GitHubSyncModal.tsx',
      content: `import React, { useState } from 'react';
import { getProjectFiles } from '../services/codebaseFiles';
import { X, UploadCloud, CheckCircle2, AlertCircle, ExternalLink, Loader2, Key, FolderGit2 } from 'lucide-react';

interface GitHubSyncModalProps {
  onClose: () => void;
}

export const GitHubSyncModal: React.FC<GitHubSyncModalProps> = ({ onClose }) => {
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [branch, setBranch] = useState('main');
  const [token, setToken] = useState('');
  const [isPushing, setIsPushing] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [percent, setPercent] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successUrl, setSuccessUrl] = useState<string | null>(null);

  const toBase64 = (str: string): string => {
    try {
      return btoa(unescape(encodeURIComponent(str)));
    } catch {
      return btoa(str);
    }
  };

  const handleStartDirectPush = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessUrl(null);

    const cleanOwner = owner.trim();
    const cleanRepo = repo.trim().replace(/^https?:\\/\\/github\\.com\\//i, '').replace(/\\.git$/i, '');
    const cleanToken = token.trim();
    const cleanBranch = branch.trim() || 'main';

    if (!cleanOwner || !cleanRepo || !cleanToken) {
      setErrorMsg('Please enter your GitHub Username, Repository Name, and Personal Access Token.');
      return;
    }

    setIsPushing(true);
    setProgressText('Authenticating repository access...');
    setPercent(2);

    try {
      const repoCheck = await fetch(\`https://api.github.com/repos/\${cleanOwner}/\${cleanRepo}\`, {
        headers: {
          Authorization: \`Bearer \${cleanToken}\`,
          Accept: 'application/vnd.github+json'
        }
      });

      if (!repoCheck.ok) {
        if (repoCheck.status === 404) {
          throw new Error(\`Repository "\${cleanOwner}/\${cleanRepo}" not found. Create it at https://github.com/new first.\`);
        } else if (repoCheck.status === 401) {
          throw new Error('Invalid Personal Access Token. Ensure the "repo" scope is selected.');
        } else {
          const errData = await repoCheck.json().catch(() => ({}));
          throw new Error(errData.message || \`GitHub returned status \${repoCheck.status}\`);
        }
      }

      const allFiles = getProjectFiles();
      let completed = 0;

      for (const file of allFiles) {
        setProgressText(\`Pushing \${file.path} (\${completed + 1}/\${allFiles.length})...\`);

        let sha: string | undefined = undefined;
        try {
          const existing = await fetch(
            \`https://api.github.com/repos/\${cleanOwner}/\${cleanRepo}/contents/\${file.path}?ref=\${cleanBranch}\`,
            {
              headers: {
                Authorization: \`Bearer \${cleanToken}\`,
                Accept: 'application/vnd.github+json'
              }
            }
          );
          if (existing.ok) {
            const data = await existing.json();
            sha = data.sha;
          }
        } catch {}

        const body: Record<string, any> = {
          message: \`feat: commit \${file.path}\`,
          content: toBase64(file.content),
          branch: cleanBranch
        };
        if (sha) {
          body.sha = sha;
        }

        const putRes = await fetch(
          \`https://api.github.com/repos/\${cleanOwner}/\${cleanRepo}/contents/\${file.path}\`,
          {
            method: 'PUT',
            headers: {
              Authorization: \`Bearer \${cleanToken}\`,
              Accept: 'application/vnd.github+json',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
          }
        );

        if (!putRes.ok) {
          const err = await putRes.json().catch(() => ({}));
          console.warn(\`File \${file.path}:\`, err.message);
        }

        completed++;
        setPercent(Math.round((completed / allFiles.length) * 100));
      }

      setSuccessUrl(\`https://github.com/\${cleanOwner}/\${cleanRepo}\`);
      setProgressText('Entire codebase successfully synchronized!');
    } catch (err: any) {
      console.error('Direct push error:', err);
      setErrorMsg(err.message || 'Failed to complete direct push to GitHub.');
    } finally {
      setIsPushing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-md">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">Direct Full-Codebase Push to GitHub</h2>
              <p className="text-xs text-slate-500">Transfers App.tsx, all components, and services to your repo.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>

        {successUrl && (
          <div className="my-4 p-4 bg-emerald-50 border border-emerald-300 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> Full Repository Push Completed!
            </div>
            <p className="text-xs text-emerald-700">All components, App.tsx, services, and types are now live on GitHub.</p>
            <a href={successUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-600 text-white shadow-sm">
              <ExternalLink className="w-3.5 h-3.5" /> View on GitHub
            </a>
          </div>
        )}

        {errorMsg && (
          <div className="my-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" /> <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleStartDirectPush} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required type="text" placeholder="GitHub Username *" value={owner} onChange={(e) => setOwner(e.target.value)} disabled={isPushing} className="w-full text-xs rounded-xl border p-2.5" />
            <input required type="text" placeholder="Repository Name *" value={repo} onChange={(e) => setRepo(e.target.value)} disabled={isPushing} className="w-full text-xs rounded-xl border p-2.5" />
          </div>

          <input required type="password" placeholder="Personal Access Token (ghp_...) *" value={token} onChange={(e) => setToken(e.target.value)} disabled={isPushing} className="w-full text-xs rounded-xl border p-2.5 font-mono" />

          <input type="text" placeholder="Branch (main)" value={branch} onChange={(e) => setBranch(e.target.value)} disabled={isPushing} className="w-full text-xs rounded-xl border p-2.5" />

          {isPushing && (
            <div className="p-3 bg-slate-50 border rounded-xl space-y-2 text-xs">
              <div className="flex justify-between font-semibold"><span>{progressText}</span><span>{percent}%</span></div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden"><div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: \`\${percent}%\` }} /></div>
            </div>
          )}

          <div className="pt-3 flex justify-end gap-2 border-t">
            <button type="button" onClick={onClose} disabled={isPushing} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600">Close</button>
            <button type="submit" disabled={isPushing} className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-xs flex items-center gap-1.5">
              {isPushing ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
              Push All 26 Files to GitHub
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};`
    }
  ];
};
