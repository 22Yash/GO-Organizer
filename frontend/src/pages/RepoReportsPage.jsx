// /pages/RepoReportsPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isDemo, getCurrentUser } from '../demo/demoMode';
import { demoActivities } from '../demo/sampleData';
import { generatePdfReport } from '../utils/generatePdfReport';
import { apiFetch } from '../utils/api';

const RepoReportsPage = () => {
  const [repos, setRepos] = useState([]);
  const demo = isDemo();
  const userId = getCurrentUser()?.userId;
  const navigate = useNavigate();

  useEffect(() => {
    if (demo) {
      setRepos(demoActivities);
      return;
    }

    if (!userId) return;

    apiFetch(`/api/dashboard/${userId}`)
      .then(res => res.json())
      .then(data => setRepos(data.activities || []))
      .catch(err => console.error("Error loading repos:", err));
  }, [demo, userId]);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Your Repositories & Reports</h1>
      {repos.length === 0 ? (
        <p>No repositories scanned yet.</p>
      ) : (
        <div className="space-y-4">
          {repos.map((repo, index) => (
            <div key={index} className="border p-4 rounded-lg flex justify-between items-center">
              <div>
                <p className="text-lg font-semibold">{repo.repoName}</p>
                <p className="text-sm text-gray-500">
                  Scanned on {new Date(repo.createdAt).toLocaleString()} — {repo.issuesFound} issues
                </p>
              </div>
              <div className="space-x-3">
                <button
                  className="text-blue-600 hover:underline"
                  onClick={() =>
                    demo
                      ? navigate('/scan-details', {
                          state: {
                            files: repo.issues?.map((i) => i.file) || [],
                            repoName: repo.repoName,
                          },
                        })
                      : navigate(`/report/${repo._id}`)
                  }
                >
                  View Online
                </button>
                {demo ? (
                  <button
                    type="button"
                    onClick={() =>
                      generatePdfReport({
                        repoName: repo.repoName,
                        scanType: repo.scanType,
                        issuesFound: repo.issuesFound,
                        issues: repo.issues,
                        createdAt: repo.createdAt,
                      })
                    }
                    className="text-green-600 hover:underline"
                  >
                    Download PDF
                  </button>
                ) : (
                  <a
                    href={`${import.meta.env.VITE_API_URL}/api/report/pdf/${repo._id}`}
                    className="text-green-600 hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Download PDF
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RepoReportsPage;
