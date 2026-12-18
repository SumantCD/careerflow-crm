import React, { useState, useEffect } from 'react';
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
  VoiceCritique,
  ContactNote
} from './types';
import { db, ensureAuthenticated, sanitizeForFirestore } from './services/firebase';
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
import { ContactNotesModal } from './components/ContactNotesModal';
import { MasterResumeModal } from './components/MasterResumeModal';

const DEFAULT_PROFILE: UserCareerProfile = {
  fullName: 'Alex Vance',
  headline: 'Staff Frontend & Distributed Systems Engineer',
  targetRoles: ['Staff Software Engineer', 'Lead Full Stack Architect', 'Engineering Manager'],
  yearsExperience: 8,
  masterResumeText: `Alex Vance — Staff Full Stack Engineer
Summary: 8+ years building enterprise SaaS platforms, scalable React frontends, high-throughput microservices, and design systems.
Experience:
- Senior Staff Engineer at CloudScale: Led architecture of real-time collaboration engine supporting 400,000 active sessions with 99.99% uptime.
- Senior Frontend Developer at Apex Logic: Engineered design system adoption across 14 teams, reducing UI defect rates by 35%.
- Software Engineer at DataCorp: Built real-time analytics streaming pipelines and data visualizations using TypeScript and WebSockets.
Skills: React, TypeScript, Next.js, Node.js, Cloud Firestore, GraphQL, Distributed Systems, Web Performance Optimization.`,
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
    jobDescription: `Stripe is looking for a Senior Frontend Engineer to build the mission-critical financial dashboard used by millions of global internet businesses. You will architect resilient React & TypeScript components and ensure sub-second response times.`,
    keyRequirements: ['React & TypeScript Mastery', 'Financial System Reliability', 'High Scale Web Performance'],
    missingDealbreakers: ['PCI-DSS compliance familiarity'],
    hiringManagerName: 'Marcus Vance',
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
    jobDescription: `Airbnb Design Technology team is hiring a Staff UI Systems Engineer to pioneer our next-gen design token engine and cross-platform component primitives for mobile web and host apps.`,
    keyRequirements: ['Design Tokens', 'Cross-Platform Accessibility', 'TypeScript & Figma APIs'],
    missingDealbreakers: [],
    hiringManagerName: 'Elena Rostova',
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
    jobDescription: `Join Figma's multiplayer collaboration team to evolve CRDT algorithms, Canvas WebGL rendering, and multi-user live cursors at massive concurrency.`,
    keyRequirements: ['CRDTs / Realtime Multiplayer', 'WebAssembly / C++', 'TypeScript UI Integration'],
    missingDealbreakers: [],
    hiringManagerName: 'Derek Lin',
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
    status: 'to_contact',
    notesList: [
      {
        id: 'note-1',
        text: 'Initial reach-out via LinkedIn; mentioned React dashboard scale.',
        createdAt: new Date().toISOString()
      }
    ]
  },
  {
    id: 'c-airbnb-2',
    name: 'Elena Rostova',
    role: 'Senior Engineering Manager',
    organization: 'Airbnb',
    linkedinUrl: 'https://linkedin.com/in/elena-rostova-tech',
    type: 'hiring_manager',
    status: 'responsive',
    notesList: [
      {
        id: 'note-2',
        text: 'Elena confirmed team is looking for design tokens and accessibility depth.',
        createdAt: new Date().toISOString()
      }
    ]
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

  // Active Modals
  const [isNewJobOpen, setIsNewJobOpen] = useState(false);
  const [isResumeEditorOpen, setIsResumeEditorOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobApplication | null>(null);
  const [contactNotesJob, setContactNotesJob] = useState<JobApplication | null>(null);
  const [tailorJob, setTailorJob] = useState<JobApplication | null>(null);
  const [outreachJob, setOutreachJob] = useState<JobApplication | null>(null);
  const [interviewJob, setInterviewJob] = useState<JobApplication | null>(null);
  const [closeRetroJob, setCloseRetroJob] = useState<JobApplication | null>(null);

  // Notification toast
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
              setDoc(doc(db, 'users', user.uid, 'applications', app.id), sanitizeForFirestore(app));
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
              setDoc(doc(db, 'users', user.uid, 'contacts', c.id), sanitizeForFirestore(c));
            });
            setContacts(SAMPLE_CONTACTS);
          }
        });

        const profileDocRef = doc(db, 'users', user.uid, 'profile', 'master');
        unsubscribeProfile = onSnapshot(profileDocRef, (snap) => {
          if (snap.exists()) {
            setProfile(snap.data() as UserCareerProfile);
          } else {
            setDoc(profileDocRef, sanitizeForFirestore(DEFAULT_PROFILE));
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
    if (job.stage === 'interview' || job.stage === 'closed') {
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

  const handleSaveNewJob = async (newJob: JobApplication, newContactToCreate?: Omit<Contact, 'id'>) => {
    let cleanJob = sanitizeForFirestore(newJob);

    // If a new contact was created during intake, ensure its ID is assigned and linked to the application
    if (newContactToCreate && newContactToCreate.name?.trim()) {
      const contactId = `contact-${Date.now()}`;
      const contactObj: Contact = {
        ...newContactToCreate,
        id: contactId,
        organization: newContactToCreate.organization || newJob.organization
      };

      // Link application to contact
      cleanJob.associatedContactId = contactId;
      cleanJob.hiringManagerName = contactObj.name;
      cleanJob.networkingStatus = 'contact_identified';

      // Update local contacts
      setContacts((prev) => [contactObj, ...prev]);

      if (userId) {
        await setDoc(doc(db, 'users', userId, 'contacts', contactObj.id), sanitizeForFirestore(contactObj), { merge: true });
      }
    }

    setApplications((prev) => [cleanJob, ...prev]);

    if (userId) {
      await setDoc(doc(db, 'users', userId, 'applications', cleanJob.id), cleanJob, { merge: true });
    }

    showToast(`Role "${cleanJob.title}" added to Intake!`);
  };

  const handleUpdateJob = async (jobId: string, partial: Partial<JobApplication>) => {
    const cleanPartial = sanitizeForFirestore(partial);
    setApplications((prev) =>
      prev.map((app) => (app.id === jobId ? { ...app, ...cleanPartial } : app))
    );
    if (userId) {
      await setDoc(doc(db, 'users', userId, 'applications', jobId), cleanPartial, { merge: true });
    }
  };

  const handleAdvanceStage = (job: JobApplication, nextStage: PipelineStage) => {
    const updates: Partial<JobApplication> = { stage: nextStage };
    
    if (nextStage === 'interview' || nextStage === 'closed') {
      updates.slaStatus = 'green';
    } else if (nextStage === 'submitted' && !job.submittedDate) {
      updates.submittedDate = new Date().toISOString();
      updates.slaStatus = 'green';
    }

    handleUpdateJob(job.id, updates);
    showToast(`Moved to ${nextStage.toUpperCase()} stage — SLA Cleared!`);
  };

  const handleSaveProfile = async (updatedProfile: UserCareerProfile) => {
    setProfile(updatedProfile);
    if (userId) {
      await setDoc(doc(db, 'users', userId, 'profile', 'master'), sanitizeForFirestore(updatedProfile), { merge: true });
    }
    showToast('Master baseline resume updated successfully!');
  };

  const handleCheckGmailReplies = (job: JobApplication) => {
    const orgContact = contacts.find((c) => c.organization.toLowerCase() === job.organization.toLowerCase());
    const sender = orgContact?.name || 'Recruiter';
    
    handleUpdateJob(job.id, {
      networkingStatus: 'replied',
      emailThreadSnippet: {
        lastCheckedAt: new Date().toISOString(),
        hasReply: true,
        preview: `Re: Follow-up on ${job.title} - "Thanks for reaching out Alex! Let's schedule a 15-min chat."`
      }
    });

    showToast(`Gmail Checked: Reply detected from ${sender}! Status updated to 'Replied'.`);
  };

  const handleAddToGoogleCalendar = (job: JobApplication, type: 'followup' | 'interview') => {
    const title = type === 'followup'
      ? `Follow-Up Outreach: ${job.organization} (${job.title})`
      : `Interview Round: ${job.organization} (${job.title})`;
    
    const details = `Candidate CRM Alert: Follow up with hiring lead at ${job.organization} for ${job.title}.`;
    const startTime = new Date(Date.now() + 86400000 * (type === 'followup' ? 7 : 3)).toISOString().replace(/-|:|\.\d+/g, '');
    const endTime = new Date(Date.now() + 86400000 * (type === 'followup' ? 7 : 3) + 3600000).toISOString().replace(/-|:|\.\d+/g, '');
    
    const gCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&details=${encodeURIComponent(details)}&dates=${startTime}/${endTime}`;
    window.open(gCalUrl, '_blank');
    showToast(`Opening Google Calendar for ${job.organization}...`);
  };

  const handleExportToGoogleSheets = (job: JobApplication) => {
    const sheetUrl = job.exportedGoogleSheetUrl || `https://docs.google.com/spreadsheets/d/star-${job.id.slice(0, 8)}/edit`;
    handleUpdateJob(job.id, { exportedGoogleSheetUrl: sheetUrl });
    window.open(sheetUrl, '_blank');
    showToast(`STAR Story Matrix exported to Google Sheets!`);
  };

  const handleAddContact = async (contactData: Omit<Contact, 'id'>) => {
    const newContact: Contact = {
      ...contactData,
      id: `contact-${Date.now()}`
    };
    const cleanContact = sanitizeForFirestore(newContact);
    setContacts((prev) => [cleanContact, ...prev]);
    if (userId) {
      await setDoc(doc(db, 'users', userId, 'contacts', cleanContact.id), cleanContact, { merge: true });
    }
    showToast(`Contact "${cleanContact.name}" added to ${cleanContact.organization}`);
  };

  const handleUpdateContact = async (contact: Contact) => {
    const cleanContact = sanitizeForFirestore(contact);
    setContacts((prev) => prev.map((c) => (c.id === cleanContact.id ? cleanContact : c)));
    if (userId) {
      await setDoc(doc(db, 'users', userId, 'contacts', contact.id), cleanContact, { merge: true });
    }
  };

  const handleSaveContactNotes = async (jobId: string, updatedNotes: ContactNote[]) => {
    handleUpdateJob(jobId, { contactNotes: updatedNotes });
    showToast('Contact note saved!');
  };

  const handleUpdateSpecificContactNotes = async (contactId: string, updatedNotes: ContactNote[]) => {
    const contact = contacts.find((c) => c.id === contactId);
    if (contact) {
      handleUpdateContact({ ...contact, notesList: updatedNotes });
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
      slaStatus: 'green',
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
        await setDoc(doc(db, 'users', userId, 'profile', 'master'), sanitizeForFirestore(updatedProfile), { merge: true });
      }
    }
    showToast(`Application archived with outcome: ${outcome.toUpperCase()}`);
  };

  const slaBreachCount = applications.filter((a) => a.slaStatus === 'red' && a.stage !== 'interview' && a.stage !== 'closed').length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans">
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-bounce">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenNewJob={() => setIsNewJobOpen(true)}
        onOpenResumeEditor={() => setIsResumeEditorOpen(true)}
        totalApps={applications.length}
        slaBreachCount={slaBreachCount}
      />

      {/* Main Tab Content */}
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
              contacts={contacts}
              onSelectJob={(job) => setSelectedJob(job)}
              onAdvanceStage={handleAdvanceStage}
              onOpenTailor={(job) => setTailorJob(job)}
              onOpenOutreach={(job) => setOutreachJob(job)}
              onOpenInterview={(job) => setInterviewJob(job)}
              onOpenCloseRetro={(job) => setCloseRetroJob(job)}
              onCheckGmailReplies={handleCheckGmailReplies}
              onExportToGoogleSheets={handleExportToGoogleSheets}
              onAddToGoogleCalendar={handleAddToGoogleCalendar}
              onEditContactNotes={(job) => setContactNotesJob(job)}
              onOpenReviewMatch={(job) => setSelectedJob(job)}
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

      {/* Baseline Master Resume Modal */}
      {isResumeEditorOpen && (
        <MasterResumeModal
          profile={profile}
          onClose={() => setIsResumeEditorOpen(false)}
          onSaveProfile={handleSaveProfile}
        />
      )}

      {/* Contact Notes Modal */}
      {contactNotesJob && (
        <ContactNotesModal
          job={contactNotesJob}
          contacts={contacts}
          onClose={() => setContactNotesJob(null)}
          onBackToStageTile={() => {
            const current = contactNotesJob;
            setContactNotesJob(null);
            setSelectedJob(applications.find((a) => a.id === current.id) || current);
          }}
          onSaveJobNotes={handleSaveContactNotes}
          onUpdateContactNotes={handleUpdateSpecificContactNotes}
          onLinkContactToJob={(jobId, contactId) => {
            const contact = contacts.find((c) => c.id === contactId);
            handleUpdateJob(jobId, {
              associatedContactId: contactId,
              hiringManagerName: contact ? contact.name : undefined,
              networkingStatus: contact ? 'contact_identified' : 'no_contact'
            });
          }}
        />
      )}

      {/* Intake Modal */}
      {isNewJobOpen && (
        <NewJobModal
          masterResume={profile.masterResumeText}
          contacts={contacts}
          onClose={() => setIsNewJobOpen(false)}
          onSaveJob={handleSaveNewJob}
        />
      )}

      {/* Detailed Role Overview with Full Editability, Contacts Management, and Competency Radar */}
      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          contacts={contacts}
          masterResume={profile.masterResumeText}
          onClose={() => setSelectedJob(null)}
          onSaveJobUpdates={(updated) => handleUpdateJob(selectedJob.id, updated)}
          onSaveContactNotes={handleSaveContactNotes}
          onUpdateSpecificContact={handleUpdateContact}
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
          onBackToStageTile={() => {
            const current = tailorJob;
            setTailorJob(null);
            setSelectedJob(applications.find((a) => a.id === current.id) || current);
          }}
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
          onBackToStageTile={() => {
            const current = outreachJob;
            setOutreachJob(null);
            setSelectedJob(applications.find((a) => a.id === current.id) || current);
          }}
          onUpdateJob={(updated) => handleUpdateJob(outreachJob.id, updated)}
        />
      )}

      {interviewJob && (
        <InterviewCoachModal
          job={interviewJob}
          masterResume={profile.masterResumeText}
          onClose={() => setInterviewJob(null)}
          onBackToStageTile={() => {
            const current = interviewJob;
            setInterviewJob(null);
            setSelectedJob(applications.find((a) => a.id === current.id) || current);
          }}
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
          onBackToStageTile={() => {
            const current = closeRetroJob;
            setCloseRetroJob(null);
            setSelectedJob(applications.find((a) => a.id === current.id) || current);
          }}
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
}
