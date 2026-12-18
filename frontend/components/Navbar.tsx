import React from 'react';
import { 
  Briefcase, 
  Users, 
  BarChart3, 
  Plus, 
  Compass,
  UploadCloud,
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
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Application Workflow & Intelligence
              </p>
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
              Contacts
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
              Analytics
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
                Alert
              </div>
            )}

            {/* Sleek Minimal Upload Resume Icon with Hover Tooltip */}
            <div className="relative group">
              <button
                onClick={onOpenResumeEditor}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:border-indigo-300 bg-slate-50 hover:bg-indigo-50/60 text-slate-700 hover:text-indigo-700 transition-all shadow-sm"
                aria-label="Upload / Edit Baseline Resume"
              >
                <UploadCloud className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold hidden sm:inline">Resume</span>
              </button>

              {/* Hover Tooltip View */}
              <div className="absolute right-0 top-full mt-1.5 hidden group-hover:flex flex-col items-center z-50 pointer-events-none">
                <div className="bg-slate-900 text-white text-[11px] font-medium py-1 px-2.5 rounded-lg shadow-lg whitespace-nowrap">
                  Upload & Edit Master Baseline Resume
                </div>
              </div>
            </div>

            {/* Add Role CTA Button */}
            <button
              onClick={onOpenNewJob}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-300 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Role</span>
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
