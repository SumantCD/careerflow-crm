import React, { useState } from 'react';
import { 
  JobApplication, 
  PipelineStage, 
  NetworkingStatus,
  Contact 
} from '../types';
import { 
  Clock, 
  CheckCircle2, 
  Send, 
  UserX, 
  Building2, 
  ChevronRight, 
  FileEdit, 
  GraduationCap, 
  Calendar, 
  FileSpreadsheet, 
  GripVertical, 
  AlertTriangle,
  Search,
  FileText,
  Check
} from 'lucide-react';

interface PipelineBoardProps {
  applications: JobApplication[];
  contacts: Contact[];
  onSelectJob: (job: JobApplication) => void;
  onAdvanceStage: (job: JobApplication, nextStage: PipelineStage) => void;
  onOpenTailor: (job: JobApplication) => void;
  onOpenOutreach: (job: JobApplication) => void;
  onOpenInterview: (job: JobApplication) => void;
  onOpenCloseRetro: (job: JobApplication) => void;
  onCheckGmailReplies: (job: JobApplication) => void;
  onExportToGoogleSheets: (job: JobApplication) => void;
  onAddToGoogleCalendar: (job: JobApplication, type: 'followup' | 'interview') => void;
  onEditContactNotes: (job: JobApplication) => void;
  onOpenReviewMatch?: (job: JobApplication) => void;
}

const STAGES: { key: PipelineStage; label: string; description: string; color: string }[] = [
  { key: 'intake', label: '1. Intake & Search', description: 'Matched JDs, priority & radar', color: 'border-blue-400 bg-blue-50/40' },
  { key: 'customize', label: '2. Customize (Docs)', description: 'Google Docs & ATS keyword check', color: 'border-amber-400 bg-amber-50/40' },
  { key: 'submitted', label: '3. Submitted & Outreach', description: '20-word snaps & outreach sync', color: 'border-indigo-400 bg-indigo-50/40' },
  { key: 'interview', label: '4. Interview & Voice Mock', description: 'Voice STAR drills & Sheets matrix', color: 'border-purple-400 bg-purple-50/40' },
  { key: 'closed', label: '5. Close & Post-Mortem', description: 'Offer comp breakdown & learnings', color: 'border-emerald-400 bg-emerald-50/40' },
];

export const PipelineBoard: React.FC<PipelineBoardProps> = ({
  applications,
  contacts,
  onSelectJob,
  onAdvanceStage,
  onOpenTailor,
  onOpenOutreach,
  onOpenInterview,
  onOpenCloseRetro,
  onCheckGmailReplies,
  onExportToGoogleSheets,
  onAddToGoogleCalendar,
  onEditContactNotes,
  onOpenReviewMatch
}) => {
  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<PipelineStage | null>(null);

  // Confirmation modal state for stage moves to Interview or Closed
  const [confirmMove, setConfirmMove] = useState<{
    job: JobApplication;
    targetStage: PipelineStage;
  } | null>(null);

  const triggerStageAdvance = (job: JobApplication, targetStage: PipelineStage) => {
    if (targetStage === 'interview' || targetStage === 'closed') {
      setConfirmMove({ job, targetStage });
    } else {
      onAdvanceStage(job, targetStage);
    }
  };

  const confirmAndAdvance = () => {
    if (confirmMove) {
      onAdvanceStage(confirmMove.job, confirmMove.targetStage);
      setConfirmMove(null);
    }
  };

  // Date formatting helper: dd mmm yy (e.g. 18 Dec 24)
  const formatDateDdMmmYy = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = String(date.getFullYear()).slice(-2);
    return `${day} ${month} ${year}`;
  };

  // Horizontal Color-Coded Progress Bar:
  // In Interview or Closed stage: displays just a green tick.
  // In active stages: displays the bar and just the exact days (e.g. 0d, 3d, 6d) without '/ 9d+'.
  const renderElapsedTimeProgressBar = (job: JobApplication) => {
    if (job.stage === 'interview' || job.stage === 'closed') {
      return (
        <div className="flex items-center gap-1 py-0.5" title="SLA Cleared">
          <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center border border-emerald-300">
            <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
          </div>
        </div>
      );
    }

    const elapsedDays = typeof job.slaDaysIntakeToSubmit === 'number' 
      ? job.slaDaysIntakeToSubmit 
      : Math.max(0, Math.floor((Date.now() - new Date(job.intakeDate).getTime()) / (1000 * 60 * 60 * 24)));

    // Fill percent on 0-9+ days scale (max 9 days = 100%)
    const clampedDays = Math.min(Math.max(elapsedDays, 0), 9);
    const percentWidth = Math.max(Math.round((clampedDays / 9) * 100), 12);

    let barColor = 'bg-emerald-500';
    let trackBg = 'bg-emerald-100';
    let textColor = 'text-emerald-700';

    if (elapsedDays >= 5) {
      barColor = 'bg-rose-500 animate-pulse';
      trackBg = 'bg-rose-100';
      textColor = 'text-rose-700 font-extrabold';
    } else if (elapsedDays >= 2) {
      barColor = 'bg-amber-500';
      trackBg = 'bg-amber-100';
      textColor = 'text-amber-800 font-bold';
    }

    return (
      <div className="flex items-center gap-2 py-0.5" title={`Elapsed Intake to Submission: ${elapsedDays} days`}>
        <div className={`w-16 sm:w-20 h-2 rounded-full ${trackBg} overflow-hidden p-0.5 flex items-center`}>
          <div
            className={`h-full ${barColor} rounded-full transition-all duration-300`}
            style={{ width: `${percentWidth}%` }}
          />
        </div>
        <span className={`text-[10px] font-semibold ${textColor}`}>
          {elapsedDays}d
        </span>
      </div>
    );
  };

  // Helper to compute card styling: Stage 3 dynamic background based on Networking Status
  const getCardBackgroundStyle = (job: JobApplication) => {
    if (job.stage === 'submitted') {
      if (job.networkingStatus === 'outreach_sent') {
        return 'bg-blue-50/80 border-blue-200 hover:border-blue-400';
      }
      if (job.networkingStatus === 'replied') {
        return 'bg-emerald-50/80 border-emerald-200 hover:border-emerald-400';
      }
      if (job.networkingStatus === 'referral_secured') {
        return 'bg-amber-50/90 border-amber-300 ring-1 ring-amber-200 hover:border-amber-400';
      }
    }
    return 'bg-white border-slate-200 hover:border-indigo-400';
  };

  // Helper to indicate networking status (WITHOUT the word "Networking:")
  const renderNetworkingTag = (status: NetworkingStatus) => {
    if (status === 'no_contact') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
          <UserX className="w-3 h-3 text-rose-500" />
          No Contact
        </span>
      );
    }
    if (status === 'replied') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Replied & Conversing
        </span>
      );
    }
    if (status === 'referral_secured') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100/90 text-amber-900 border border-amber-300">
          <CheckCircle2 className="w-3 h-3 text-amber-600" />
          Referral Secured
        </span>
      );
    }
    if (status === 'outreach_sent') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
          <Send className="w-3 h-3 text-blue-600" />
          Outreach Sent
        </span>
      );
    }
    if (status === 'contact_identified') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
          <Send className="w-3 h-3 text-amber-600" />
          Contact Identified
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
        <Send className="w-3 h-3 text-indigo-500" />
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="p-4 sm:p-6 pb-24 md:pb-12 max-w-[1680px] mx-auto">
      {/* Kanban Board Grid */}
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
                    triggerStageAdvance(job, stage.key);
                  }
                }
              }}
              className={`flex flex-col rounded-2xl p-3 border transition-all min-h-[560px] ${
                isOver
                  ? 'bg-indigo-50/80 border-indigo-400 ring-2 ring-indigo-200'
                  : 'bg-slate-100/80 border-slate-200/80'
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-200">
                <div>
                  <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                    {stage.label}
                  </h3>
                  <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                    {stage.description}
                  </p>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white text-slate-700 shadow-sm border border-slate-200">
                  {stageApps.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
                {stageApps.length === 0 ? (
                  <div className="text-center py-12 px-4 border-2 border-dashed border-slate-200 rounded-xl text-xs text-slate-400">
                    Drag role here or intake new job
                  </div>
                ) : (
                  stageApps.map((job) => {
                    const isPostSubmission = job.stage === 'submitted' || job.stage === 'interview' || job.stage === 'closed';
                    const dateLabel = isPostSubmission ? 'Applied' : 'Intake';
                    const dateValue = isPostSubmission && job.submittedDate 
                      ? formatDateDdMmmYy(job.submittedDate) 
                      : formatDateDdMmmYy(job.intakeDate);

                    return (
                      <div
                        key={job.id}
                        draggable
                        onDragStart={(e) => { e.dataTransfer.setData('text/plain', job.id); setDraggedJobId(job.id); }}
                        onClick={() => onSelectJob(job)}
                        className={`group rounded-xl p-3.5 shadow-sm hover:shadow-md border transition-all cursor-grab active:cursor-grabbing relative select-none ${
                          getCardBackgroundStyle(job)
                        } ${
                          job.slaStatus === 'red' && job.stage !== 'interview' && job.stage !== 'closed' ? 'ring-1 ring-rose-400' : ''
                        }`}
                      >
                        {/* Top Bar: Drag Handle, Platform and Priority */}
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <div className="flex items-center gap-1.5">
                            <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500" />
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 border border-slate-200/80 text-slate-600">
                              {job.jobPortal}
                            </span>
                          </div>

                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              job.priority === 'urgent'
                                ? 'bg-purple-100 text-purple-700'
                                : job.priority === 'high'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {job.priority}
                          </span>
                        </div>

                        {/* Job Title: full text without truncation */}
                        <h4 className="font-bold text-sm text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">
                          {job.title}
                        </h4>

                        {/* Organization & Match % paired together right after Job Title */}
                        <div className="flex items-center justify-between gap-2 mt-1.5 pt-0.5">
                          <p className="text-xs text-slate-600 flex items-center gap-1 font-semibold truncate">
                            <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{job.organization}</span>
                          </p>

                          <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 shrink-0">
                            {job.matchScore}% Match
                          </span>
                        </div>

                        {/* Color-Coded Progress Bar (or green tick if cleared) & Date Line */}
                        <div className="mt-2.5 flex items-center justify-between gap-1">
                          {renderElapsedTimeProgressBar(job)}
                          <span className="text-[10px] font-medium text-slate-500 shrink-0" title={`${dateLabel} Date`}>
                            {dateLabel}: {dateValue}
                          </span>
                        </div>

                        {/* Status tag without 'Networking:' word */}
                        <div className="mt-2">
                          {renderNetworkingTag(job.networkingStatus)}
                        </div>

                        {/* Stage Specific Action Shortcuts */}
                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5">
                          {/* Stage 1: Review Match */}
                          {stage.key === 'intake' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onOpenReviewMatch) {
                                  onOpenReviewMatch(job);
                                } else {
                                  onSelectJob(job);
                                }
                              }}
                              className="flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-colors"
                            >
                              <Search className="w-3 h-3" />
                              Review Match
                            </button>
                          )}

                          {/* Stage 2: Customize Profile with Google Doc icon placed immediately adjacent */}
                          {stage.key === 'customize' && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenTailor(job);
                                }}
                                className="flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-md transition-colors border border-amber-200/60"
                              >
                                <FileEdit className="w-3 h-3" />
                                Customize Profile
                              </button>

                              {/* Google Doc Icon placed immediately beside Customize Profile */}
                              <button
                                type="button"
                                title="Open tailored Google Doc directly"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const docUrl = job.tailoredGoogleDocUrl || 'https://docs.google.com/document/create';
                                  window.open(docUrl, '_blank');
                                }}
                                className="p-1 rounded-md bg-white hover:bg-indigo-50 text-indigo-600 border border-slate-200 flex items-center justify-center transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5 text-indigo-600" />
                              </button>
                            </div>
                          )}

                          {/* Stage 3: Submit & Network (Without Gmail icon) */}
                          {stage.key === 'submitted' && (
                            <div className="flex items-center gap-1">
                              <button
                                title="Open Submission & Outreach Hub"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenOutreach(job);
                                }}
                                className="flex items-center gap-1 text-xs font-semibold text-blue-800 bg-blue-100 hover:bg-blue-200/80 px-2.5 py-1 rounded-md transition-colors"
                              >
                                <Send className="w-3 h-3" />
                                Submit & Network
                              </button>
                              <button
                                title="Add Weekly Follow-Up to Google Calendar"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAddToGoogleCalendar(job, 'followup');
                                }}
                                className="p-1 rounded-md bg-white hover:bg-slate-100 text-indigo-600 border border-slate-200"
                              >
                                <Calendar className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}

                          {/* Stage 4: Prep with Voice */}
                          {stage.key === 'interview' && (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenInterview(job);
                                }}
                                className="flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-800 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-md transition-colors border border-purple-200/60"
                              >
                                <GraduationCap className="w-3 h-3" />
                                Prep with Voice
                              </button>
                              <button
                                title="Export STAR Stories to Google Sheets"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onExportToGoogleSheets(job);
                                }}
                                className="p-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/60"
                              >
                                <FileSpreadsheet className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}

                          {stage.key === 'closed' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenCloseRetro(job);
                              }}
                              className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-md"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {job.outcome === 'offer' ? 'Offer Comp' : 'Post-Mortem'}
                            </button>
                          )}

                          {/* Stage Advance Arrow */}
                          {stage.key !== 'closed' && (
                            <button
                              title="Advance to next stage"
                              onClick={(e) => {
                                e.stopPropagation();
                                const nextStageMap: Record<PipelineStage, PipelineStage> = {
                                  intake: 'customize',
                                  customize: 'submitted',
                                  submitted: 'interview',
                                  interview: 'closed',
                                  closed: 'closed'
                                };
                                triggerStageAdvance(job, nextStageMap[stage.key]);
                              }}
                              className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-indigo-600 ml-auto"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Advance Confirmation Modal (Interview or Closed) */}
      {confirmMove && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Advance to {confirmMove.targetStage.toUpperCase()}?
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Are you sure you want to move <strong>{confirmMove.job.title}</strong> at <strong>{confirmMove.job.organization}</strong> to <strong>{confirmMove.targetStage.toUpperCase()}</strong>?
                </p>
                <p className="text-xs text-emerald-700 font-semibold mt-2">
                  ✓ Moving to this stage will stop and clear any SLA breach warnings for this application.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setConfirmMove(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAndAdvance}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md"
              >
                Yes, Move & Clear SLA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
