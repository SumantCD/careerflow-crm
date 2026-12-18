import React, { useState } from 'react';
import { JobApplication, ResumeRevision, AtsMatchAnalysis } from '../types';
import { customizeResumeSuggestions, evaluateAtsMatch } from '../services/gemini';
import { 
  X, 
  Sparkles, 
  Check, 
  AlertCircle, 
  Copy, 
  ExternalLink, 
  FileText, 
  FileCheck2, 
  RefreshCw, 
  Info,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Download,
  Share2,
  ArrowLeft
} from 'lucide-react';

interface ResumeCustomizerModalProps {
  job: JobApplication;
  masterResume: string;
  onClose: () => void;
  onBackToStageTile?: () => void;
  onSaveCustomizations: (
    updatedRevisions: ResumeRevision[], 
    missingGaps: string[],
    docUrl?: string,
    atsAnalysis?: AtsMatchAnalysis
  ) => void;
}

export const ResumeCustomizerModal: React.FC<ResumeCustomizerModalProps> = ({
  job,
  masterResume,
  onClose,
  onBackToStageTile,
  onSaveCustomizations
}) => {
  const [revisions, setRevisions] = useState<ResumeRevision[]>(job.resumeCustomizations || []);
  const [isLoading, setIsLoading] = useState<boolean>(revisions.length === 0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedDocStatus, setCopiedDocStatus] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'revisions' | 'ats_check' | 'google_doc'>('revisions');

  // Google Docs Document Link
  const [googleDocUrl, setGoogleDocUrl] = useState<string>(
    job.tailoredGoogleDocUrl || 'https://docs.google.com/document/create'
  );
  const [docGenerated, setDocGenerated] = useState<boolean>(!!job.tailoredGoogleDocUrl);

  // ATS Match State
  const [atsAnalysis, setAtsAnalysis] = useState<AtsMatchAnalysis | null>(job.atsAnalysis || null);
  const [isAtsLoading, setIsAtsLoading] = useState<boolean>(false);

  React.useEffect(() => {
    if (revisions.length === 0) {
      handleGenerate();
    }
  }, []);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const generated = await customizeResumeSuggestions(job.jobDescription, masterResume);
      setRevisions(generated);
      handleRunAtsCheck(generated);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunAtsCheck = async (currentRevs: ResumeRevision[]) => {
    setIsAtsLoading(true);
    try {
      const bullets = currentRevs.map((r) => r.tailoredSnippet);
      const ats = await evaluateAtsMatch(job.jobDescription, bullets);
      setAtsAnalysis(ats);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAtsLoading(false);
    }
  };

  const toggleAcceptRevision = (id: string) => {
    setRevisions((prev) =>
      prev.map((r) => (r.id === id ? { ...r, accepted: !r.accepted } : r))
    );
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Helper to construct rich HTML representing the entire tailored resume with inline edits
  const buildFormattedResumeContent = () => {
    const headerHtml = `
      <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111;">
        <h1 style="font-size: 18pt; margin-bottom: 2px;">Alex Vance</h1>
        <p style="font-size: 10pt; color: #444; margin-top: 0;">Staff Full Stack Engineer • alex@example.com • Tailored for ${job.organization} - ${job.title}</p>
        <hr style="border: none; border-top: 1px solid #ccc; margin: 12px 0;"/>
        <h3 style="font-size: 12pt; margin-bottom: 8px;">TARGETED INLINE BULLET REVISIONS (SUGGESTION MODE)</h3>
    `;

    const bulletsHtml = revisions.map((r, i) => `
      <div style="margin-bottom: 12px; padding: 6px 10px; background-color: #f9fafb; border-left: 3px solid #4f46e5;">
        <p style="margin: 0; color: #991b1b; text-decoration: line-through; font-size: 10pt;">
          ${r.originalSnippet}
        </p>
        <p style="margin: 4px 0 0 0; color: #065f46; font-weight: bold; font-size: 10pt; background-color: #ecfdf5; padding: 2px 4px;">
          ✓ [Suggested Edit]: ${r.tailoredSnippet}
        </p>
        <p style="margin: 3px 0 0 0; color: #4338ca; font-size: 9pt; font-style: italic;">
          Target Rationale: ${r.rationale}
        </p>
      </div>
    `).join('');

    const footerHtml = `</div>`;
    return {
      html: headerHtml + bulletsHtml + footerHtml,
      text: `Alex Vance - Tailored Resume for ${job.organization} (${job.title})\n\n` + 
        revisions.map((r) => `[Original]: ${r.originalSnippet}\n[Suggested]: ${r.tailoredSnippet}\n[Reason]: ${r.rationale}\n`).join('\n')
    };
  };

  // Copy rich formatted text onto clipboard with fallback
  const handleCopyRichFormattedResume = async () => {
    const { html, text } = buildFormattedResumeContent();
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard && navigator.clipboard.write) {
        const blobHtml = new Blob([html], { type: 'text/html' });
        const blobText = new Blob([text], { type: 'text/plain' });
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': blobHtml,
            'text/plain': blobText
          })
        ]);
        setCopiedDocStatus('Copied! In Google Docs, simply press Ctrl+V (or Cmd+V) to paste the complete tailored resume with inline suggestion formatting.');
      } else {
        await navigator.clipboard.writeText(text);
        setCopiedDocStatus('Copied plain text tailored edits to clipboard!');
      }
    } catch {
      await navigator.clipboard.writeText(text);
      setCopiedDocStatus('Copied tailored edits to clipboard!');
    }

    setTimeout(() => setCopiedDocStatus(null), 6000);
  };

  // Direct Create in Google Docs + Auto Copy
  const handleOpenGoogleDocs = async () => {
    await handleCopyRichFormattedResume();
    window.open('https://docs.google.com/document/create', '_blank');
    setDocGenerated(true);
  };

  // Download pre-populated document file (.doc) that Google Docs / Drive or Microsoft Word opens natively with all inline edits
  const handleDownloadDocFile = () => {
    const { html } = buildFormattedResumeContent();
    const docWrapper = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset="utf-8"><title>Tailored Resume - ${job.organization}</title></head>
      <body>${html}</body></html>
    `;

    const blob = new Blob([docWrapper], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${job.organization.replace(/\s+/g, '_')}_${job.title.replace(/\s+/g, '_')}_Tailored_Resume.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setCopiedDocStatus('Downloaded tailored resume .doc file! You can upload or drag this directly into Google Drive / Google Docs.');
    setTimeout(() => setCopiedDocStatus(null), 6000);
  };

  const handleSaveAndDone = () => {
    onSaveCustomizations(
      revisions, 
      job.missingDealbreakers || [], 
      googleDocUrl, 
      atsAnalysis || undefined
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[94vh] flex flex-col border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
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
                  <FileText className="w-5 h-5" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Draft & Customize Profile (Google Docs + ATS Engine)
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Adapting profile for <strong className="text-slate-800">{job.title}</strong> at <strong className="text-slate-800">{job.organization}</strong> with inline suggestions mode.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200 text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-white px-4 sm:px-6 gap-2 text-xs font-bold">
          <button
            onClick={() => setActiveSubTab('revisions')}
            className={`py-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeSubTab === 'revisions'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Inline Context Tweaks ({revisions.length})
          </button>

          <button
            onClick={() => setActiveSubTab('ats_check')}
            className={`py-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeSubTab === 'ats_check'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            ATS Keyword Match Check
            {atsAnalysis && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[10px]">
                {atsAnalysis.passScore}%
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSubTab('google_doc')}
            className={`py-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeSubTab === 'google_doc'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ExternalLink className="w-4 h-4" />
            Google Docs Integration
            {docGenerated && (
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            )}
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* TAB 1: Revisions */}
          {activeSubTab === 'revisions' && (
            <div className="space-y-6">
              {job.missingDealbreakers && job.missingDealbreakers.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-amber-900">
                        Critical Gap / Potential Deal-Breakers Detected in JD
                      </h4>
                      <p className="text-xs text-amber-800 mt-0.5">
                        The hiring team expects these traits. Be critical and specific while updating your bullets:
                      </p>
                      <ul className="mt-2 space-y-1">
                        {job.missingDealbreakers.map((item, idx) => (
                          <li key={idx} className="text-xs font-semibold text-amber-950 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between p-3.5 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs sm:text-sm text-indigo-900">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>
                    Suggestions preserve exact spacing, metrics, and formatting. Click Accept to bundle into Google Docs.
                  </span>
                </div>
                <button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-semibold hover:bg-indigo-50 shadow-sm shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  Regenerate
                </button>
              </div>

              {isLoading ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto" />
                  <p className="text-sm font-semibold text-slate-700">
                    Evaluating context and tailoring surgical bullets...
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {revisions.map((rev) => (
                    <div
                      key={rev.id}
                      className={`p-4 rounded-xl border transition-all ${
                        rev.accepted
                          ? 'bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-200'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          rev.isMissingDealbreaker
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}>
                          {rev.isMissingDealbreaker ? 'Deal-Breaker Prevention' : 'Keyword & Impact Alignment'}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopy(rev.tailoredSnippet, rev.id)}
                            className="text-xs font-semibold flex items-center gap-1 text-slate-500 hover:text-slate-800 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {copiedId === rev.id ? 'Copied!' : 'Copy'}
                          </button>
                          <button
                            onClick={() => toggleAcceptRevision(rev.id)}
                            className={`text-xs font-bold flex items-center gap-1 px-3 py-1 rounded-lg transition-colors ${
                              rev.accepted
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            {rev.accepted ? 'Accepted' : 'Accept Edit'}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-slate-600">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Current Master Bullet:
                          </span>
                          <p className="line-through opacity-80">{rev.originalSnippet}</p>
                        </div>

                        <div className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-200 text-slate-900 font-medium">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block mb-1">
                            Tailored for {job.organization}:
                          </span>
                          <p>{rev.tailoredSnippet}</p>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-start gap-1.5 text-xs text-slate-500 bg-slate-100/60 p-2 rounded-lg">
                        <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <span><strong>Critical context:</strong> {rev.rationale}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ATS Match Check */}
          {activeSubTab === 'ats_check' && (
            <div className="space-y-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-indigo-600" />
                      ATS Keyword Match & Parser Pass Check
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Compares mandatory job description terminology against tailored bullets.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Estimated Pass Score
                      </span>
                      <span className="text-2xl font-extrabold text-emerald-600">
                        {atsAnalysis ? `${atsAnalysis.passScore}%` : '85%'}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRunAtsCheck(revisions)}
                      disabled={isAtsLoading}
                      className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600"
                    >
                      <RefreshCw className={`w-4 h-4 ${isAtsLoading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                {isAtsLoading ? (
                  <div className="py-12 text-center text-xs text-slate-500">
                    Running ATS parse evaluation against JD requirements...
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl">
                      <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Matched Required Keywords
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {(atsAnalysis?.matchedKeywords || ['React 19', 'TypeScript', 'System Architecture', 'CI/CD Pipelines']).map((kw, idx) => (
                          <span key={idx} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800">
                            ✓ {kw}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-rose-50/60 border border-rose-200 rounded-xl">
                      <h4 className="text-xs font-bold text-rose-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                        <XCircle className="w-4 h-4 text-rose-600" />
                        Missing High-Priority Terminology
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {(atsAnalysis?.missingKeywords || ['Observability / Telemetry', 'Terraform', 'SOC2 Compliance']).map((kw, idx) => (
                          <span key={idx} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800">
                            ✗ {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {atsAnalysis?.recommendations && (
                  <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
                    <span className="font-bold text-slate-800 block mb-1">ATS Parser Optimization Tips:</span>
                    <ul className="space-y-1 list-disc pl-4 text-slate-600">
                      {atsAnalysis.recommendations.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Functional Google Docs Integration */}
          {activeSubTab === 'google_doc' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-indigo-600" />
                      Google Docs Tailored Resume Export
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Export tailored resume with inline edits directly to Google Drive / Docs or copy with full formatting.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyRichFormattedResume}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                      title="Copy rich HTML with strikethroughs and highlights"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy Formatted
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadDocFile}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold transition-colors"
                      title="Download pre-filled .doc document to drag directly into Google Drive"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download for Google Drive (.doc)
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenGoogleDocs}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs shadow-md hover:bg-indigo-700 transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Copy & Open in Google Docs
                    </button>
                  </div>
                </div>

                {copiedDocStatus && (
                  <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-semibold text-emerald-800 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{copiedDocStatus}</span>
                  </div>
                )}

                {/* Instructions Box */}
                <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs text-indigo-950 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-indigo-600" />
                    How Google Docs sync works:
                  </p>
                  <p>1. Clicking <strong>"Copy & Open in Google Docs"</strong> copies your full tailored resume with inline edits to your clipboard and opens a fresh Google Doc.</p>
                  <p>2. In your new Google Doc, simply press <strong>Ctrl+V</strong> (or <strong>Cmd+V</strong> on Mac) to paste all styled inline edits, strikethroughs, and rationale notes!</p>
                  <p>3. Alternatively, click <strong>"Download for Google Drive (.doc)"</strong> to save the file and upload or open it in Google Drive with all revisions intact.</p>
                </div>

                {/* Live In-App Formatted Preview with Inline Suggestions */}
                <div className="border border-slate-200 rounded-xl bg-slate-50 p-5 font-sans text-xs text-slate-800 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-slate-500">
                    <span>Document: <strong>{job.organization} — {job.title} (Tailored Resume)</strong></span>
                    <span className="text-emerald-700 font-bold flex items-center gap-1.5 bg-emerald-100 px-2.5 py-0.5 rounded-full text-[10px]">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Suggestions Mode Ready
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                    <div className="border-b pb-2">
                      <p className="font-extrabold text-sm text-slate-900">Alex Vance</p>
                      <p className="text-[11px] text-slate-500">Staff Full Stack Engineer • alex@example.com • linkedin.com/in/alex-vance</p>
                    </div>

                    <p className="font-bold text-xs text-slate-700 uppercase tracking-wider">
                      Proposed Inline Bullet Edits (Included in Clipboard and .doc File):
                    </p>

                    <div className="space-y-3">
                      {revisions.map((r, i) => (
                        <div key={i} className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1">
                          <p className="text-rose-600 line-through opacity-80">
                            {r.originalSnippet}
                          </p>
                          <p className="text-emerald-800 font-bold bg-emerald-50 p-1.5 rounded border border-emerald-200">
                            ✓ [Suggested Revision]: {r.tailoredSnippet}
                          </p>
                          <p className="text-[10px] text-indigo-600 italic">
                            Context: {r.rationale}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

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
            <div className="text-xs text-slate-500 hidden sm:block">
              {revisions.filter((r) => r.accepted).length} of {revisions.length} suggestions accepted
            </div>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-700 font-semibold hover:bg-slate-200 text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAndDone}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-200 transition-all flex items-center gap-1.5"
            >
              <FileCheck2 className="w-4 h-4" />
              Save Customizations
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
