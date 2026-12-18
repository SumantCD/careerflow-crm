import React, { useState } from 'react';
import { UserCareerProfile } from '../types';
import { X, FileText, Check, Sparkles, User, Briefcase } from 'lucide-react';

interface MasterResumeModalProps {
  profile: UserCareerProfile;
  onClose: () => void;
  onSaveProfile: (updatedProfile: UserCareerProfile) => void;
}

export const MasterResumeModal: React.FC<MasterResumeModalProps> = ({
  profile,
  onClose,
  onSaveProfile
}) => {
  const [fullName, setFullName] = useState(profile.fullName || '');
  const [headline, setHeadline] = useState(profile.headline || '');
  const [yearsExperience, setYearsExperience] = useState(profile.yearsExperience || 6);
  const [targetRoles, setTargetRoles] = useState(profile.targetRoles.join(', '));
  const [resumeText, setResumeText] = useState(profile.masterResumeText || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserCareerProfile = {
      ...profile,
      fullName: fullName.trim(),
      headline: headline.trim(),
      yearsExperience: Number(yearsExperience),
      targetRoles: targetRoles.split(',').map((r) => r.trim()).filter(Boolean),
      masterResumeText: resumeText.trim()
    };
    onSaveProfile(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 border border-slate-200 max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Baseline Resume & Master Profile
              </h2>
              <p className="text-xs text-slate-500">
                Paste your real resume text here. All AI intake matching, ATS checks, and tailored drafts anchor strictly to this baseline.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Your Full Name</label>
              <input
                required
                type="text"
                placeholder="e.g. Alex Vance"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white text-slate-900"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Professional Headline</label>
              <input
                required
                type="text"
                placeholder="e.g. Staff Full Stack Engineer"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Years of Experience</label>
              <input
                type="number"
                min={0}
                max={50}
                value={yearsExperience}
                onChange={(e) => setYearsExperience(Number(e.target.value))}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white text-slate-900"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Target Roles (comma-separated)</label>
              <input
                type="text"
                placeholder="Staff Engineer, Lead Architect, Engineering Manager"
                value={targetRoles}
                onChange={(e) => setTargetRoles(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white text-slate-900"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-600" />
                Raw Master Resume Text (Work History, Projects, Skills)
              </label>
              <span className="text-[11px] text-slate-400">
                {resumeText.length} characters
              </span>
            </div>
            <textarea
              rows={12}
              required
              placeholder="Paste your complete resume here with your real bullet points, impact metrics, companies, and technologies..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 p-3.5 bg-white text-slate-800 font-mono leading-relaxed"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Tip: Include your exact project names, metrics, and bullet points. Gemini uses this as ground truth and will never fabricate external jobs.
            </p>
          </div>

          <div className="pt-3 border-t flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Save Baseline Resume
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
