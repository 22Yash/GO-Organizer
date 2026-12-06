import React, { useEffect, useState } from 'react';
import { Download, ArrowLeft } from 'lucide-react';
import { generatePdfReport } from '../utils/generatePdfReport';
import { useNavigate } from 'react-router-dom';
import { isDemo, getCurrentUser } from '../demo/demoMode';
import { demoActivities } from '../demo/sampleData';
import { apiFetch } from '../utils/api';
import ErrorBanner from '../components/common/ErrorBanner';

const AllRepositories = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const demo = isDemo();
  const user = getCurrentUser();
  const userId = user?.userId;
  const navigate = useNavigate();

  useEffect(() => {
    if (demo) {
      setReports(demoActivities);
      setLoading(false);
      return;
    }

    const fetchReports = async () => {
      try {
        setError('');
        const res = await apiFetch(`/api/reports/user-repos/${userId}`);
        const data = await res.json();
        setReports(data);
      } catch (err) {
        console.error('Error fetching repo reports:', err);
        setError(err.message || 'Failed to load repository reports.');
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchReports();
    } else {
      setLoading(false);
    }
  }, [demo, userId]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto">
        <ErrorBanner
          message={error}
          onDismiss={() => setError('')}
          className="mb-4"
        />

        <div className="flex items-center gap-3 sm:gap-4 mb-6">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-gray-200 rounded-lg shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Repository Reports
          </h1>
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="p-4 border rounded-lg bg-white h-20"
              />
            ))}
          </div>
        ) : reports.length === 0 ? (
          <p className="text-gray-500">No scanned repositories yet.</p>
        ) : (
          <div className="space-y-4">
            {reports.map((report, idx) => (
              <div
                key={idx}
                className="p-4 border rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white shadow-sm"
              >
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-gray-900 break-words">
                    {report.repoName}
                  </h2>
                  <p className="text-sm text-gray-500">
                    Issues: <span className="font-medium">{report.issuesFound}</span> | Scanned at:{' '}
                    {new Date(report.createdAt).toLocaleString()}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    generatePdfReport({
                      repoName: report.repoName,
                      scanType: report.scanType,
                      issuesFound: report.issuesFound,
                      issues: report.issues,
                      createdAt: report.createdAt,
                    })
                  }
                  className="self-start sm:self-auto shrink-0 bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 text-sm cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download Report
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllRepositories;
