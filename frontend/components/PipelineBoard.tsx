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
  Mail, 
  FileSpreadsheet, 
  GripVertical,
  UserCheck,
  MessageSquare,
  AlertTriangle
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
  onEditContactNotes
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

  // Helper to compute SLA badge
  const renderSlaBadge = (job: JobApplication) => {
    let colorClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
    let label = 'SLA Normal';

    if (job.stage === 'interview' || job.stage === 'closed') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          SLA Cleared
        </span>
      );
    }

    if (job.slaStatus === 'red') {
      colorClass = 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse';
      label = `SLA Breached (>5d)`;
    } else if (job.slaStatus === 'yellow') {
      colorClass = 'bg-amber-100 text-amber-800 border-amber-300';
      label = `SLA Warning (2-5d)`;
    } else {
      label = `SLA Normal (≤2d)`;
    }

    return (
      <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${colorClass}`}>
        <Clock className="w-3 h-3" />
        {label}
      </span>
    );
  };

  // Helper to indicate networking status
  const renderNetworkingTag = (status: NetworkingStatus) => {
    if (status === 'no_contact') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
          <UserX className="w-3 h-3 text-rose-500" />
          No Contact / Silent
        </span>
      );
    }
    if (status === 'replied') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
          <Mail className="w-3 h-3 text-blue-600" />
          Email Replied!
        </span>
      );
    }
    if (status === 'referral_secured') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Referral Secured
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
                    // Find linked contact for this application
                    const linkedContact = contacts.find(
                      (c) => c.id === job.associatedContactId || c.id === job.hiringManagerId
                    );
                    const notesCount = (job.contactNotes || []).length + (linkedContact?.notesList || []).length;

                    return (
                      <div
                        key={job.id}
                        draggable
                        onDragStart={(e) => { e.dataTransfer.setData('text/plain', job.id); setDraggedJobId(job.id); }}
                        onClick={() => onSelectJob(job)}
                        className={`group bg-white rounded-xl p-3.5 shadow-sm hover:shadow-md border border-slate-200 hover:border-indigo-400 transition-all cursor-grab active:cursor-grabbing relative select-none ${
                          job.slaStatus === 'red' && job.stage !== 'interview' && job.stage !== 'closed' ? 'ring-1 ring-rose-400' : ''
                        }`}
                      >
                        {/* Drag Handle & Top Badges */}
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <div className="flex items-center gap-1">
                            <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500" />
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {job.jobPortal}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {/* Priority */}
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

                            {/* Match Score */}
                            <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                              {job.matchScore}%
                            </span>
                          </div>
                        </div>

                        {/* Job Title & Company */}
                        <h4 className="font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                          {job.title}
                        </h4>
                        <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5 font-medium">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          {job.organization}
                        </p>

                        {/* Associated Contact Row on Tile */}
                        <div 
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditContactNotes(job);
                          }}
                          className="mt-2.5 p-2 bg-slate-50 hover:bg-slate-100/80 rounded-lg border border-slate-200/80 flex items-center justify-between gap-2 text-xs transition-colors"
                          title="Click to view or update contact notes"
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            <UserCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span className="font-semibold text-slate-800 truncate">
                              {linkedContact ? linkedContact.name : job.hiringManagerName || 'Add Contact'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 text-slate-500 font-bold shrink-0 text-[11px]">
                            <MessageSquare className="w-3 h-3 text-slate-400" />
                            <span>{notesCount}</span>
                          </div>
                        </div>

                        {/* SLA Alert Line */}
                        <div className="mt-2.5 flex items-center justify-between gap-1">
                          {renderSlaBadge(job)}
                          <span className="text-[10px] text-slate-400">
                            {new Date(job.intakeDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </span>
                        </div>

                        {/* Networking indicator */}
                        <div className="mt-2">
                          {renderNetworkingTag(job.networkingStatus)}
                        </div>

                        {/* Stage Specific Action Shortcuts */}
                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5">
                          {stage.key === 'intake' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenTailor(job);
                              }}
                              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-md transition-colors"
                            >
                              <FileEdit className="w-3 h-3" />
                              Customize Docs
                            </button>
                          )}

                          {stage.key === 'customize' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenTailor(job);
                              }}
                              className="flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-2 py-1 rounded-md transition-colors"
                            >
                              <FileEdit className="w-3 h-3" />
                              ATS Check
                            </button>
                          )}

                          {stage.key === 'submitted' && (
                            <div className="flex items-center gap-1">
                              <button
                                title="Check Gmail for replies from logged contacts"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onCheckGmailReplies(job);
                                }}
                                className="flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-md"
                              >
                                <Mail className="w-3 h-3" />
                                Check Gmail
                              </button>
                              <button
                                title="Add Weekly Follow-Up to Google Calendar"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAddToGoogleCalendar(job, 'followup');
                                }}
                                className="flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-1.5 py-1 rounded-md"
                              >
                                <Calendar className="w-3 h-3 text-indigo-600" />
                              </button>
                            </div>
                          )}

                          {stage.key === 'interview' && (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenInterview(job);
                                }}
                                className="flex items-center gap-1 text-xs font-semibold text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-1 rounded-md transition-colors"
                              >
                                <GraduationCap className="w-3 h-3" />
                                Voice Mock
                              </button>
                              <button
                                title="Export STAR Stories to Google Sheets"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onExportToGoogleSheets(job);
                                }}
                                className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-1.5 py-1 rounded-md"
                              >
                                <FileSpreadsheet className="w-3 h-3" />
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
