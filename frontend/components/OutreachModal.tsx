import React, { useState } from 'react';
import { JobApplication, FollowUpReminder, Contact } from '../types';
import { generateTwentyWordPitches } from '../services/gemini';
import { 
  X, 
  Send, 
  Sparkles, 
  Copy, 
  Calendar, 
  Clock, 
  UserCheck, 
  Check, 
  Bell, 
  RefreshCw, 
  Plus,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';

interface OutreachModalProps {
  job: JobApplication;
  contacts: Contact[];
  onClose: () => void;
  onBackToStageTile?: () => void;
  onUpdateJob: (updated: Partial<JobApplication>) => void;
}

export const OutreachModal: React.FC<OutreachModalProps> = ({
  job,
  contacts,
  onClose,
  onBackToStageTile,
  onUpdateJob
}) => {
  const [pitches, setPitches] = useState<string[]>(job.twentyWordPitches || []);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [reminders, setReminders] = useState<FollowUpReminder[]>(job.reminders || []);
  const [selectedContactId, setSelectedContactId] = useState<string>(job.hiringManagerId || '');
  const [networkingStatus, setNetworkingStatus] = useState(
    job.networkingStatus === 'no_contact' || job.networkingStatus === 'contact_identified'
      ? 'outreach_sent'
      : job.networkingStatus
  );

  // Filter contacts for this company or role
  const orgContacts = contacts.filter(
    (c) => c.organization.toLowerCase() === job.organization.toLowerCase()
  );

  const handleGeneratePitches = async () => {
    setIsGenerating(true);
    try {
      const generated = await generateTwentyWordPitches(
        job.title,
        job.organization,
        'Hiring Team / Lead Recruiter',
        job.keyRequirements?.[0] || 'Technical leadership'
      );
      setPitches(generated);
      onUpdateJob({ twentyWordPitches: generated });
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyPitch = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleAddWeeklyReminder = () => {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    const newReminder: FollowUpReminder = {
      id: `rem-${Date.now()}`,
      scheduledDate: nextWeek.toISOString().split('T')[0],
      messageDraft: `Hi! Following up on my submission for ${job.title} at ${job.organization}. Still strongly keen on contributing!`,
      status: 'pending'
    };

    const updated = [...reminders, newReminder];
    setReminders(updated);
    onUpdateJob({ reminders: updated });
  };

  // Toggle reminder status between 'pending' and 'sent' (clears Daily Action Center immediately)
  const handleToggleReminderStatus = (reminderId: string) => {
    const updated = reminders.map((r) => {
      if (r.id === reminderId) {
        const nextStatus: FollowUpReminder['status'] = r.status === 'pending' ? 'sent' : 'pending';
        return { ...r, status: nextStatus };
      }
      return r;
    });
    setReminders(updated);
    onUpdateJob({ reminders: updated });
  };

  const handleSaveAndMarkSubmitted = () => {
    onUpdateJob({
      stage: 'submitted',
      submittedDate: job.submittedDate || new Date().toISOString(),
      networkingStatus: networkingStatus,
      hiringManagerId: selectedContactId,
      reminders: reminders,
      twentyWordPitches: pitches
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            {onBackToStageTile && (
              <button
                type="button"
                onClick={onBackToStageTile}
                className="p-2 rounded-xl bg-white hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors shadow-sm"
                title="Back to Role Stage Tile"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
                  <Send className="w-5 h-5" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Submit & Network Hub
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Targeted &lt;20-word attention snaps, hiring manager contacts, and automated weekly follow-ups.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-200 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* Contact Attribution */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
              Link Hiring Manager / Organization Contact
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={selectedContactId}
                onChange={(e) => setSelectedContactId(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">-- No specific contact selected --</option>
                {orgContacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.role} - {c.type})
                  </option>
                ))}
              </select>

              <select
                value={networkingStatus}
                onChange={(e) => setNetworkingStatus(e.target.value as any)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no_contact">🔴 No Contact / No Response</option>
                <option value="contact_identified">🟡 Contact Identified</option>
                <option value="outreach_sent">🔵 Outreach Sent</option>
                <option value="replied">🟢 Replied & Conversing</option>
                <option value="referral_secured">⭐ Referral Secured</option>
              </select>
            </div>
          </div>

          {/* AI 20-Word Snaps */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  20-Word Attention Snaps (LinkedIn & Email)
                </h3>
                <p className="text-xs text-slate-500">
                  Engineered to fit on mobile notification previews with instant hook.
                </p>
              </div>

              <button
                onClick={handleGeneratePitches}
                disabled={isGenerating}
                className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                {pitches.length > 0 ? 'Generate More' : 'Generate Snaps'}
              </button>
            </div>

            {isGenerating ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Crafting ultra-concise 20-word attention hooks...
              </div>
            ) : pitches.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-slate-300 rounded-xl">
                <p className="text-xs text-slate-500 mb-2">No pitch snaps generated yet.</p>
                <button
                  onClick={handleGeneratePitches}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                >
                  Generate AI Snaps
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pitches.map((pitch, idx) => {
                  const wordCount = pitch.trim().split(/\s+/).length;
                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm transition-all flex flex-col justify-between"
                    >
                      <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                        "{pitch}"
                      </p>
                      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          wordCount <= 20 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {wordCount} words
                        </span>
                        <button
                          onClick={() => handleCopyPitch(pitch, idx)}
                          className="flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          {copiedIndex === idx ? 'Copied' : 'Copy Snap'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Automated Weekly Reminders */}
          <div className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-amber-600" />
                  Weekly Follow-Up Reminders & Tasks
                </h3>
                <p className="text-xs text-slate-500">
                  Mark as Complete to remove this item from the Daily Action Center.
                </p>
              </div>

              <button
                onClick={handleAddWeeklyReminder}
                className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                <Plus className="w-3.5 h-3.5" />
                Add +7 Day Reminder
              </button>
            </div>

            {reminders.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No scheduled follow-up reminders yet.</p>
            ) : (
              <div className="space-y-2">
                {reminders.map((rem) => {
                  const isPending = rem.status === 'pending';
                  return (
                    <div key={rem.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span className="font-bold text-slate-800 shrink-0">{rem.scheduledDate}</span>
                        <span className="text-slate-600 truncate max-w-xs">"{rem.messageDraft}"</span>
                      </div>

                      {/* Complete / Pending Status Toggle Button */}
                      <button
                        type="button"
                        onClick={() => handleToggleReminderStatus(rem.id)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors shrink-0 ${
                          isPending
                            ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                            : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300'
                        }`}
                        title="Click to toggle Complete status (clears Action Center)"
                      >
                        {isPending ? (
                          <>
                            <Clock className="w-3 h-3 text-amber-700" />
                            <span>Pending (Click to Complete)</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                            <span>Complete ✓</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {onBackToStageTile && (
              <button
                type="button"
                onClick={onBackToStageTile}
                className="px-3.5 py-2 rounded-xl text-slate-700 font-semibold hover:bg-slate-200 text-xs sm:text-sm flex items-center gap-1.5 border border-slate-300 bg-white shadow-sm transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Stage Tile</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-700 font-semibold hover:bg-slate-200 text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAndMarkSubmitted}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-200 transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Save & Update Status
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
