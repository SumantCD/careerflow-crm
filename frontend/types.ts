export type PipelineStage = 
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

export interface ContactNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  name: string;
  role: string;
  organization: string;
  email?: string;
  phone?: string;
  linkedinUrl?: string;
  type: 'recruiter' | 'hiring_manager' | 'peer' | 'referrer' | 'friend';
  status: 'to_contact' | 'contacted' | 'responsive' | 'unresponsive';
  notes?: string;
  notesList?: ContactNote[];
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
  
  // Dates
  intakeDate: string;
  submittedDate?: string;
  interviewDate?: string;
  closedDate?: string;

  // SLA tracking
  slaDaysIntakeToSubmit?: number;
  slaStatus: 'green' | 'yellow' | 'red';

  // Role info & editable context
  jobDescription: string;
  keyRequirements: string[];
  hiringManagerId?: string;
  hiringManagerName?: string;
  networkingStatus: NetworkingStatus;

  // Contact association & tracking
  associatedContactId?: string;
  contactNotes?: ContactNote[];

  // Radar Benchmarks
  radarCompetencies?: CompetencyRadarBenchmark[];

  // Tailoring, Docs & ATS
  resumeCustomizations: ResumeRevision[];
  tailoredGoogleDocId?: string;
  tailoredGoogleDocUrl?: string;
  missingDealbreakers: string[];
  atsAnalysis?: AtsMatchAnalysis;

  // Outreach & Reminders
  twentyWordPitches: string[];
  reminders: FollowUpReminder[];
  emailThreadSnippet?: {
    lastCheckedAt: string;
    hasReply: boolean;
    preview: string;
  };

  // Interview Prep
  starStories: StarStory[];
  exportedGoogleSheetUrl?: string;
  voiceCritiques?: VoiceCritique[];
  companyDossier?: CompanyDossier;

  // Closure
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
}
