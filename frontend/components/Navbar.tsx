import React from 'react';
import { 
  Briefcase, 
  Users, 
  BarChart3, 
  Plus, 
  Compass,
  FileText
} from 'lucide-react';

interface NavbarProps {
  currentTab: 'pipeline' | 'contacts' | 'analytics';
  setCurrentTab: (tab: 'pipeline' | 'contacts' | 'analytics') => void;
  onOpenNewJob: () => void;
  onOpenResumeEditor: () => void;
  totalApps: number;
  slaBreachCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenNewJob,
  onOpenResumeEditor,
  totalApps,
  slaBreachCount
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Branding */}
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

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setCurrentTab('pipeline')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                currentTab === 'pipeline'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Pipeline
              <span className="ml-1 px-1.5 py-0.2 text-xs rounded-full bg-slate-200 text-slate-700 font-bold">
                {totalApps}
              </span>
            </button>

            <button
              onClick={() => setCurrentTab('contacts')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                currentTab === 'contacts'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Users className="w-4 h-4" />
              Company Contacts
            </button>

            <button
              onClick={() => setCurrentTab('analytics')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                currentTab === 'analytics'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              SLA & Funnel
              {slaBreachCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              )}
            </button>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5">
            {slaBreachCount > 0 && (
              <div className="hidden lg:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                {slaBreachCount} {slaBreachCount === 1 ? 'SLA Alert' : 'SLA Alerts'}
              </div>
            )}

            {/* Baseline Resume Trigger Button */}
            <button
              onClick={onOpenResumeEditor}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 shadow-sm transition-all"
              title="Edit your master baseline resume for accurate AI role matching"
            >
              <FileText className="w-4 h-4 text-indigo-600" />
              <span className="hidden sm:inline">Baseline Resume</span>
              <span className="sm:hidden">Resume</span>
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

      {/* Mobile Bottom Tab Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 flex justify-around py-2 px-4 shadow-lg">
        <button
          onClick={() => setCurrentTab('pipeline')}
          className={`flex flex-col items-center text-xs font-medium ${
            currentTab === 'pipeline' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <Briefcase className="w-5 h-5 mb-0.5" />
          Pipeline
        </button>
        <button
          onClick={() => setCurrentTab('contacts')}
          className={`flex flex-col items-center text-xs font-medium ${
            currentTab === 'contacts' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <Users className="w-5 h-5 mb-0.5" />
          Contacts
        </button>
        <button
          onClick={() => setCurrentTab('analytics')}
          className={`flex flex-col items-center text-xs font-medium ${
            currentTab === 'analytics' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <BarChart3 className="w-5 h-5 mb-0.5" />
          Analytics
        </button>
      </div>
    </header>
  );
};
