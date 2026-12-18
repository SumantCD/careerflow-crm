# CareerFlow CRM 🧭

**Enterprise-Grade Job Application CRM & Career Copilot**  
End-to-end pipeline management for job seekers — from intake and AI profile customization to 20-word networking snaps, voice mock interviews, SLA enforcement, and continuous post-mortem memory.

---

## 🎯 What is CareerFlow CRM?

Searching and applying for roles across multiple platforms (LinkedIn, Indeed, company career portals) is often chaotic, disorganized, and opaque. Job seekers lose momentum, miss follow-up windows, fail to tailor resumes to Applicant Tracking Systems (ATS), and repeat interview mistakes across companies.

**CareerFlow CRM** models your job search like an enterprise Sales CRM:
- **Pipeline & SLA Monitoring**: Tracks elapsed days between intake and submission, warning you when an application is aging (Green: ≤2 days, Yellow: 2–5 days, Red: >5 days).
- **Surgical Profile & Resume Customizer**: Contextually adapts resume bullets for each specific role without fabricating facts, checks ATS keyword pass rates, and drafts inline suggestions in Google Docs.
- **Outreach & Networking Hub**: Generates ultra-concise (<20 words) networking snaps designed for mobile notification previews and automates weekly follow-up reminders.
- **Voice-Powered Mock Interview Coach**: Interactive question-by-question audio simulator using the browser's Web Speech API and Google Gemini to critique STAR structure (Situation, Task, Action, Result) with real-time scoring and spoken verbal feedback.
- **Google Search-Grounded Company Dossiers**: Fetches live earnings updates, recent product launches, and strategic questions to ask interviewers.
- **Organization Hierarchy & Contacts Tree**: Company-level view showing shared recruiters/referrers and specific hiring leads nested under individual roles, with one-click **AI Referral Pack** generation.
- **Offer Comparison & AI Negotiation**: Calculates first-year total compensation (base, bonus, equity, benefits) and drafts customized, high-EQ counter-offer email scripts.
- **CareerFlow Memory Bank**: Synthesizes lessons learned from rejections and offers to permanently inform future applications.

---

## 🚀 How to Run and Test the App Locally in Your Browser

This project is built as a modern, single-page React 19 application utilizing ESM modules, TypeScript, Tailwind CSS, Google Gemini GenAI SDK, and Firebase Cloud Firestore.

Follow these simple steps to run it locally on your computer:

### Prerequisites
- **Node.js** (version 18 or higher recommended) — [Download Node.js](https://nodejs.org/)
- A modern web browser (Google Chrome, Microsoft Edge, or Brave recommended for full Web Speech API microphone support)

---

### Step 1: Clone or Download the Project
If you have pushed this repository to GitHub:
```bash
git clone https://github.com/YOUR_USERNAME/careerflow-crm.git
cd careerflow-crm
```
*(Or unzip the downloaded folder and open your terminal inside it).*

---

### Step 2: Install Dependencies
```bash
npm install
```

---

### Step 3: Start the Local Development Server
The fastest and cleanest way to run TypeScript (`.tsx`) files in your local browser with instant Hot Module Replacement (HMR) is using **Vite**:

```bash
npx vite
```

Alternatively, if you have Vite installed globally:
```bash
npm run dev
```

Your terminal will display a local URL, typically:
```
  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

### Step 4: Open the App in Your Browser
1. Click or navigate to **`http://localhost:5173`** in Google Chrome or Edge.
2. Grant microphone permissions when prompted if you wish to use the **Voice Mock Interview Simulator**.
3. You will see pre-seeded sample applications (Stripe, Airbnb, Figma) demonstrating different SLA stages, or you can intake your own roles immediately!

---

### Step 5: Configuring the Gemini API Key (For AI Features)

The application uses the `@google/genai` library (`gemini-2.5-flash`). In the cloud execution environment, `process.env.API_KEY` is injected automatically.

To enable live Gemini calls on your local machine:
1. Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/).
2. Create a `.env` file in the root directory:
   ```bash
   API_KEY=your_gemini_api_key_here
   ```
3. If running with Vite, you can also set:
   ```bash
   VITE_API_KEY=your_gemini_api_key_here
   ```

---

## 🗺️ Walking Through the App: Feature Tour

### 1. Daily Action Center & Kanban Pipeline
- **Daily Action Center Widget**: Sits at the top of the Pipeline view, immediately highlighting urgent items: SLA breaches, overdue weekly follow-up snaps, and pending interview dates.
- **Kanban Board**: Drag and drop cards between **1. Intake & Search**, **2. Customize (Docs)**, **3. Submitted & Outreach**, **4. Interview & Voice Mock**, and **5. Close & Post-Mortem**.
- **SLA Color Coding**:
  - 🟢 **Green (≤ 2 days)**: Intake to submission is fresh and on track.
  - 🟡 **Yellow (2–5 days)**: Warning indicator that submission is lagging.
  - 🔴 **Red (> 5 days)**: Breached SLA badge with pulsing alert to prevent lost opportunities.

### 2. Quick-Import Intake & Competency Radar
- Click **"Intake Job"** in the top navigation bar.
- Paste a job posting URL (LinkedIn, Indeed, Greenhouse, Lever) or paste raw text.
- Click **"Auto-Fill Intake"** or test with one-click presets (**Stripe**, **Figma**, **Airbnb**).
- Gemini automatically extracts title, organization, compensation, platform, requirements, and renders an interactive **Recharts Competency Radar** (System Architecture, Hands-on Coding, Leadership, Domain Knowledge, Communication) comparing candidate scores against the role's required benchmarks.

### 3. Google Docs Customizer & ATS Keyword Match
- In the Customize stage, click **"Customize Docs"**.
- Review surgical, bullet-by-bullet rewrites that match the JD tone without fabricating facts.
- Switch to the **ATS Keyword Match Check** tab to view your estimated pass score (0–100%), matched keywords, and missing dealbreaker terminology.
- Open the **Google Docs Integration** tab to launch the tailored resume with inline suggestion mode enabled.

### 4. 20-Word Outreach Snaps & Gmail Check
- In the Submitted stage, click **"20-Word Snaps"** to generate 4 ultra-concise networking hooks designed for LinkedIn InMail or cold emails.
- Click **"Check Gmail"** to simulate scanning incoming threads; when a recruiter replies, the role's networking status automatically transitions from *Outreach Sent* to *Replied*.
- Click the **Calendar** icon to schedule automated follow-ups directly in Google Calendar.

### 5. Interactive Voice Mock Interview Simulator & STAR Sheets
- In the Interview stage, click **"Voice Mock"**.
- Select a behavioral question and click **"Start Speaking"** (or type your response).
- Gemini critiques your response against the **STAR framework** (Situation, Task, Action, Result), evaluates talking time distribution, and issues both a written breakdown and spoken audio feedback.
- Click the **Spreadsheet** icon to export your STAR story matrix directly to Google Sheets.
- Switch to the **Company Intelligence Dossier** tab to view live Google Search-grounded news, executive priorities, and strategic questions to ask the interviewers.

### 6. Offer Comparison & Post-Mortem Closure
- In the Closed stage, record outcomes (*Offer Extended*, *Rejected*, or *Withdrawn*).
- For offers: input base salary, bonus target %, annual equity grants, and benefits value to render a first-year total compensation breakdown.
- Click **"Generate Script"** to produce an AI-crafted counter-offer negotiation email.
- For rejections: AI extracts specific gaps and adds permanent takeaways to your **CareerFlow Memory Bank**.

### 7. Company Contacts Hierarchy Tree
- Switch to the **Company Contacts** tab to view an organization-grouped tree view.
- See root companies with sub-branches for generic contacts (recruiters, referrers) and nested nodes for specific hiring managers.
- Click **"Referral Pack"** on any contact to generate a 100-word forwardable blurb and an internal referral ask message.

### 8. SLA & Funnel Analytics
- Switch to the **SLA & Funnel** tab to review conversion metrics (Intake → Submission rate, Submission → Interview rate), SLA distribution pie charts, recurring dealbreaker skill bars, and a searchable directory of synthesized interview learnings.

---

## 🛠️ Project Architecture

```
careerflow-crm/
├── App.tsx                         # Main state controller & Firestore sync
├── index.html                      # HTML entry with Tailwind & ESM importmap
├── index.tsx                       # React 18 root mounting
├── types.ts                        # Unified CRM, ATS, and interview data models
├── metadata.json                   # App capabilities & microphone permissions
├── package.json                    # Project configuration & dependencies
├── firebase/
│   ├── config.json                 # Project configuration & database id
│   ├── firestore.rules             # User-scoped database security rules
│   └── firestore.indexes.json      # Firestore composite indexes
├── services/
│   ├── firebase.ts                 # Auth and Firestore initialization
│   ├── gemini.ts                   # Google Gemini AI services (extract, ATS, voice critique, dossier)
│   └── codebaseFiles.ts            # Project source manifest for direct cloud commits
└── components/
    ├── Navbar.tsx                  # Header bar with SLA alert pills and GitHub sync trigger
    ├── DailyActionCenter.tsx       # Urgent action item widget
    ├── PipelineBoard.tsx           # Drag-and-drop Kanban board
    ├── NewJobModal.tsx             # Job intake with auto-fill & Recharts radar
    ├── JobDetailModal.tsx          # Full job context and quick stage triggers
    ├── ResumeCustomizerModal.tsx   # Inline Google Docs suggestions & ATS checker
    ├── OutreachModal.tsx           # <20-word attention snaps & weekly reminders
    ├── InterviewCoachModal.tsx     # Voice mock simulator & Google Sheets matrix
    ├── ClosePostMortemModal.tsx    # Offer comparison & post-mortem archive
    ├── ContactsManager.tsx         # Organization tree hierarchy & referral packs
    ├── AnalyticsDashboard.tsx      # Funnel, SLA health, and memory bank analytics
    └── GitHubSyncModal.tsx         # In-app direct GitHub REST API sync modal
```

---

## 🔒 Security & Database Rules

All data is synchronized with Google Cloud Firestore under user-authenticated scopes (`/users/{uid}/*`).
Security rules are deployed directly through `firebase/firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

---

## 📄 License
MIT License. Built for modern job seekers and career growth.
