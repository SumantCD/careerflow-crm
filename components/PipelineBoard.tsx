import React, { useState } from 'react';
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
              className={`flex flex-col rounded-2xl p-3 border transition-all min-h-[560px] ${
                isOver ? 'bg-indigo-50/80 border-indigo-400 ring-2 ring-indigo-200' : 'bg-slate-100/80 border-slate-200/80'
              }`}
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
                      className={`group bg-white rounded-xl p-3.5 shadow-sm hover:shadow-md border border-slate-200 hover:border-indigo-400 transition-all cursor-grab active:cursor-grabbing relative select-none ${
                        job.slaStatus === 'red' ? 'ring-1 ring-rose-400' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <div className="flex items-center gap-1">
                          <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500" />
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{job.jobPortal}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            job.priority === 'urgent' ? 'bg-purple-100 text-purple-700' : job.priority === 'high' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                          }`}>{job.priority}</span>
                          <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">{job.matchScore}%</span>
                        </div>
                      </div>

                      <h4 className="font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">{job.title}</h4>
                      <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5 font-medium">
                        <Building2 className="w-3 h-3 text-slate-400" />
                        {job.organization}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-1">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          job.slaStatus === 'red' ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse' :
                          job.slaStatus === 'yellow' ? 'bg-amber-100 text-amber-800 border-amber-300' :
                          'bg-emerald-100 text-emerald-800 border-emerald-300'
                        }`}>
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
};