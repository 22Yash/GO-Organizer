// /pages/RepoReportsPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { isDemo, getCurrentUser } from '../demo/demoMode';
import { demoActivities } from '../demo/sampleData';
import { generatePdfReport } from '../utils/generatePdfReport';
import { apiFetch } from '../utils/api';
import ErrorBanner from '../components/common/ErrorBanner';

const RepoReportsPage = () => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const demo = isDemo();
  const userId = getCurrentUser()?.userId;
  const navigate = useNavigate();

  useEffect(() => {
    if (demo) {
      setRepos(demoActivities);
      setLoading(false);
      return;
    }

    if (!userId) {
      setLoading(false);
      return;
    }

    apiFetch(`/api/reports/user-repos/${userId}`)
      .then((res) => res.json())
      .then((data) => setRepos(Array.isArray(data) ? data : data.recentActivity || []))
      .catch((err) => {
        console.error('Error loading repos:', err);
        setError(err.message || 'Failed to load reports.');
      })
      .finally(() => setLoading(false));
  }, [demo, userId]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <ErrorBanner
          message={error}
          onDismiss={() => setError('')}
          className="mb-4"
        />

        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-gray-200 rounded-lg shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Your Repositories &amp; Reports
          </h1>
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 border rounded-lg bg-white" />
            ))}
          </div>
        ) : repos.length === 0 ? (
          <p className="text-gray-500">No repositories scanned yet.</p>
        ) : (
          <div className="space-y-4">
            {repos.map((repo, index) => (
              <div
                key={repo._id || index}
                className="border p-4 rounded-lg bg-white flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="text-lg font-semibold text-gray-900 break-words">
                    {repo.repoName}
                  </p>
                  <p className="text-sm text-gray-500">
                    Scanned on {new Date(repo.createdAt).toLocaleString()} — {repo.issuesFound} issues
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    generatePdfReport({
                      repoName: repo.repoName,
                      scanType: repo.scanType || 'Full Scan',
                      issuesFound: repo.issuesFound ?? (repo.issues?.length || 0),
                      issues: repo.issues || [],
                      createdAt: repo.createdAt,
                    })
                  }
                  className="self-start sm:self-auto shrink-0 bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 text-sm cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RepoReportsPage;
