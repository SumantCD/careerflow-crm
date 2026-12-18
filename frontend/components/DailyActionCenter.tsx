import React from 'react';
import { JobApplication } from '../types';
import { 
  AlertTriangle, 
  Clock, 
  Calendar, 
  Send, 
  CheckCircle2, 
  Sparkles, 
  ChevronRight,
  Flame
} from 'lucide-react';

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
  // 1. Overdue SLA applications (yellow / red)
  const slaAlerts = applications.filter((app) => app.slaStatus === 'red' || app.slaStatus === 'yellow');
  
  // 2. Scheduled follow-up reminders
  const followUpsDue = applications.filter((app) => 
    app.reminders && app.reminders.some((r) => r.status === 'pending')
  );

  // 3. Upcoming interview prep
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
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
          Pipeline Optimal
        </span>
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
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                {totalUrgent} High-Priority Items
              </span>
            </h3>
            <p className="text-xs text-slate-500">Actions requiring your immediate intervention today</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Submission Deadline Close (formerly SLA Warnings & Breaches) */}
        {slaAlerts.length > 0 ? (
          <div className="p-3 bg-rose-50/60 border border-rose-200 rounded-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-rose-600" />
                  Submission Deadline Close ({slaAlerts.length})
                </span>
              </div>
              <p className="text-xs text-slate-600 mb-2">
                {slaAlerts[0].title} at <strong>{slaAlerts[0].organization}</strong> is at {slaAlerts[0].slaDaysIntakeToSubmit || 3} days without submission.
              </p>
            </div>
            <button
              onClick={() => onOpenTailor(slaAlerts[0])}
              className="mt-1 flex items-center justify-between text-xs font-bold text-rose-700 bg-white hover:bg-rose-100 px-2.5 py-1.5 rounded-lg border border-rose-200 transition-colors"
            >
              <span>Submit & Beat SLA</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 flex items-center justify-center">
            Zero SLA breaches active
          </div>
        )}

        {/* Follow-up pending (formerly Follow-Up Snaps Due) */}
        {followUpsDue.length > 0 ? (
          <div className="p-3 bg-indigo-50/60 border border-indigo-200 rounded-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-indigo-800 flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5 text-indigo-600" />
                  Follow-up pending ({followUpsDue.length})
                </span>
              </div>
              <p className="text-xs text-slate-600 mb-2">
                Weekly check-in due for <strong>{followUpsDue[0].organization}</strong> ({followUpsDue[0].title}).
              </p>
            </div>
            <button
              onClick={() => onOpenOutreach(followUpsDue[0])}
              className="mt-1 flex items-center justify-between text-xs font-bold text-indigo-700 bg-white hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg border border-indigo-200 transition-colors"
            >
              <span>Send 20-Word Snap</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 flex items-center justify-center">
            All follow-up touches up to date
          </div>
        )}

        {/* Interview Preps */}
        {interviewQueue.length > 0 ? (
          <div className="p-3 bg-purple-50/60 border border-purple-200 rounded-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-purple-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-purple-600" />
                  Interview Mock Drills ({interviewQueue.length})
                </span>
              </div>
              <p className="text-xs text-slate-600 mb-2">
                Run audio voice drill & review STAR sheets for <strong>{interviewQueue[0].organization}</strong>.
              </p>
            </div>
            <button
              onClick={() => onOpenInterview(interviewQueue[0])}
              className="mt-1 flex items-center justify-between text-xs font-bold text-purple-700 bg-white hover:bg-purple-100 px-2.5 py-1.5 rounded-lg border border-purple-200 transition-colors"
            >
              <span>Start Voice Coaching</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 flex items-center justify-center">
            No pending interview rounds
          </div>
        )}
      </div>
    </div>
  );
};
