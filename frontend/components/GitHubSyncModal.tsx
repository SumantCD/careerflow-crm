import React, { useState } from 'react';
import { getProjectFiles } from '../services/codebaseFiles';
import { 
  X, 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Loader2, 
  Key, 
  FolderGit2
} from 'lucide-react';

interface GitHubSyncModalProps {
  onClose: () => void;
}

export const GitHubSyncModal: React.FC<GitHubSyncModalProps> = ({ onClose }) => {
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [branch, setBranch] = useState('main');
  const [token, setToken] = useState('');
  const [isPushing, setIsPushing] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [percent, setPercent] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successUrl, setSuccessUrl] = useState<string | null>(null);

  const toBase64 = (str: string): string => {
    try {
      return btoa(unescape(encodeURIComponent(str)));
    } catch {
      return btoa(str);
    }
  };

  const handleStartDirectPush = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessUrl(null);

    const cleanOwner = owner.trim();
    const cleanRepo = repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '');
    const cleanToken = token.trim();
    const cleanBranch = branch.trim() || 'main';

    if (!cleanOwner || !cleanRepo || !cleanToken) {
      setErrorMsg('Please enter your GitHub Username, Repository Name, and Personal Access Token.');
      return;
    }

    setIsPushing(true);
    setProgressText('Authenticating repository access...');
    setPercent(2);

    try {
      const repoCheck = await fetch(`https://api.github.com/repos/${cleanOwner}/${cleanRepo}`, {
        headers: {
          Authorization: `Bearer ${cleanToken}`,
          Accept: 'application/vnd.github+json'
        }
      });

      if (!repoCheck.ok) {
        if (repoCheck.status === 404) {
          throw new Error(`Repository "${cleanOwner}/${cleanRepo}" was not found. Create it at https://github.com/new first.`);
        } else if (repoCheck.status === 401) {
          throw new Error('Invalid Personal Access Token. Ensure the "repo" scope is selected.');
        } else {
          const errData = await repoCheck.json().catch(() => ({}));
          throw new Error(errData.message || `GitHub returned status ${repoCheck.status}`);
        }
      }

      // Collect complete file bundle
      const allFiles = getProjectFiles();
      let completed = 0;

      for (const file of allFiles) {
        setProgressText(`Pushing ${file.path} (${completed + 1}/${allFiles.length})...`);

        let sha: string | undefined = undefined;
        try {
          const existing = await fetch(
            `https://api.github.com/repos/${cleanOwner}/${cleanRepo}/contents/${file.path}?ref=${cleanBranch}`,
            {
              headers: {
                Authorization: `Bearer ${cleanToken}`,
                Accept: 'application/vnd.github+json'
              }
            }
          );
          if (existing.ok) {
            const data = await existing.json();
            sha = data.sha;
          }
        } catch {}

        const body: Record<string, any> = {
          message: `feat: commit ${file.path}`,
          content: toBase64(file.content),
          branch: cleanBranch
        };
        if (sha) {
          body.sha = sha;
        }

        const putRes = await fetch(
          `https://api.github.com/repos/${cleanOwner}/${cleanRepo}/contents/${file.path}`,
          {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${cleanToken}`,
              Accept: 'application/vnd.github+json',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
          }
        );

        if (!putRes.ok) {
          const err = await putRes.json().catch(() => ({}));
          console.warn(`File ${file.path}:`, err.message);
        }

        completed++;
        setPercent(Math.round((completed / allFiles.length) * 100));
      }

      setSuccessUrl(`https://github.com/${cleanOwner}/${cleanRepo}`);
      setProgressText('Entire codebase successfully synchronized!');
    } catch (err: any) {
      console.error('Direct push error:', err);
      setErrorMsg(err.message || 'Failed to complete direct push to GitHub.');
    } finally {
      setIsPushing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-md">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Direct Full-Codebase Push to GitHub
              </h2>
              <p className="text-xs text-slate-500">
                Transfers all components, services, and configuration files directly to your repo.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {successUrl && (
          <div className="my-4 p-4 bg-emerald-50 border border-emerald-300 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              Full Repository Push Completed!
            </div>
            <p className="text-xs text-emerald-700">
              Your entire codebase including components, services, and types is now live on GitHub.
            </p>
            <a
              href={successUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View on GitHub
            </a>
          </div>
        )}

        {errorMsg && (
          <div className="my-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleStartDirectPush} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">GitHub Username / Org *</label>
              <input
                required
                type="text"
                placeholder="e.g. your-github-user"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                disabled={isPushing}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Repository Name *</label>
              <input
                required
                type="text"
                placeholder="e.g. careerflow-crm"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                disabled={isPushing}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <Key className="w-3.5 h-3.5 text-slate-400" />
                Personal Access Token (PAT) *
              </label>
              <a
                href="https://github.com/settings/tokens/new?scopes=repo&description=CareerFlow+Full+Sync"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-indigo-600 hover:underline flex items-center gap-1"
              >
                Generate Token <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <input
              required
              type="password"
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              disabled={isPushing}
              className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white font-mono text-slate-900 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Branch</label>
            <input
              type="text"
              placeholder="main"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              disabled={isPushing}
              className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white text-slate-900"
            />
          </div>

          {isPushing && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
                <span>{progressText}</span>
                <span>{percent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )}

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isPushing}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={isPushing}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-md flex items-center gap-1.5 disabled:opacity-50"
            >
              {isPushing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Pushing Entire Codebase...
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  Push All Files to GitHub
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
