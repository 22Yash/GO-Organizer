import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  FileX,
  Image,
  Package,
  AlertTriangle,
  CheckCircle,
  Clock,
  Search,
  Download,
  Loader2,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { generatePdfReport } from "../utils/generatePdfReport";
import { isDemo, getCurrentUser } from "../demo/demoMode";
import { demoActivities, demoScanResult } from "../demo/sampleData";
import { apiFetch, decodeValidToken } from "../utils/api";
import ErrorBanner from "../components/common/ErrorBanner";

const ScanReport = () => {
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [scanResult, setScanResult] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const { state } = useLocation();
  const { repo } = state || {};
  const navigate = useNavigate();

  const demo = isDemo();
  const user = getCurrentUser();
  const token = demo ? null : localStorage.getItem('token');
  const decodedToken = demo ? null : decodeValidToken(token);
  const userId = demo ? user?.userId : decodedToken?.userId || user?.userId;

  useEffect(() => {
    if (demo) {
      setHistory(demoActivities);
      setHistoryLoading(false);
      return;
    }

    if (!userId) {
      setHistoryLoading(false);
      return;
    }

    apiFetch(`/api/dashboard/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        setHistory(data.recentActivity || []);
      })
      .catch((err) => {
        console.error("⚠️ Failed to load history:", err);
        setError(err.message || "Failed to load scan history.");
      })
      .finally(() => {
        setHistoryLoading(false);
      });
  }, [demo, userId]);

  const handleStartScan = async () => {
    setError('');
    setLoading(true);

    if (demo) {
      try {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        setScanResult(demoScanResult);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      const res = await apiFetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoName: repo.name,
          repoOwner: repo.owner.login,
          cloneUrl: repo.clone_url,
        }),
      });
      const data = await res.json();
      setScanResult(data);
    } catch (err) {
      console.error('❌ Scan failed:', err);
      setError(err.message || 'Scan failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    const blob = new Blob([JSON.stringify(scanResult, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${repo.name}-scan-report.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const scanCategories = [
    { icon: FileX, label: 'Unused Files', key: 'unusedFiles', enabled: !!scanResult },
    { icon: Search, label: 'Unused Imports', key: 'unusedImports', enabled: !!scanResult },
    { icon: Image, label: 'Unused Assets', key: 'unusedAssets', enabled: false },
    { icon: Package, label: 'Duplicate Files', key: 'duplicateFiles', enabled: false },
    { icon: AlertTriangle, label: 'Large Files', key: 'largeFiles', enabled: false },
    { icon: CheckCircle, label: 'Security Scan', key: 'securityIssues', enabled: false },
  ];

  if (!repo) {
    return (
      <div className="p-4 sm:p-6 max-w-3xl mx-auto">
        <h2 className="text-xl font-bold text-red-600 mb-2">No repository selected</h2>
        <p className="text-gray-600 mb-4">Please return to the dashboard and select a repository to scan.</p>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        <ErrorBanner
          message={error}
          onDismiss={() => setError('')}
          className="mb-6"
        />

        {/* Header */}
        <div className="flex items-center gap-3 sm:gap-4 mb-6">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-gray-200 rounded-lg shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Repository Cleanup</h1>
            <p className="text-gray-600 text-sm sm:text-base break-words">
              Analyzing: <span className="font-medium">{repo.name}</span>
            </p>
          </div>
        </div>

        {/* Repo Info */}
        <div className="bg-white rounded-xl shadow-sm border p-4 sm:p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold break-words">{repo.name}</h2>
                <p className="text-gray-600 text-sm">
                  Last scanned: {scanResult ? 'Just now' : 'Not yet'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Scan Controls */}
        <div className="bg-white rounded-xl shadow-sm border p-4 sm:p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Cleanup Scan</h3>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {scanResult && (
                <>
                  <button
                    type="button"
                    onClick={downloadReport}
                    className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-900 flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      generatePdfReport({
                        repoName: repo.name,
                        scanType: "Full Scan",
                        issuesFound: scanResult.issues?.length || 0,
                        issues: scanResult.issues || [],
                        createdAt: new Date().toISOString(),
                      })
                    }
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download Report
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={handleStartScan}
                disabled={loading}
                className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2 text-sm cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? 'Scanning...' : 'Start Deep Scan'}</span>
              </button>
            </div>
          </div>

          {/* Indeterminate scan progress */}
          {loading && (
            <div className="mb-4" role="status" aria-live="polite">
              <div className="flex items-center gap-2 text-sm text-gray-700 mb-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
                <span>Cloning and analysing... this can take up to a minute</span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full w-1/2 bg-blue-500 rounded-full animate-pulse" />
              </div>
            </div>
          )}

          {/* Scan cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {scanCategories.map((option) => (
              <div
                key={option.key}
                onClick={() => option.enabled && setActiveCategory(option.key)}
                className={`p-4 border rounded-lg transition-colors ${
                  option.enabled
                    ? 'border-green-200 bg-green-50 hover:bg-green-100 cursor-pointer'
                    : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-50'
                }`}
              >
                <option.icon
                  className={`w-5 h-5 mb-2 ${
                    option.enabled ? 'text-green-600' : 'text-gray-400'
                  }`}
                />
                <p
                  className={`font-medium ${
                    option.enabled ? 'text-green-900' : 'text-gray-500'
                  }`}
                >
                  {option.label}
                </p>
              </div>
            ))}
          </div>

          {/* Selected Category Output */}
          {activeCategory && (
            <div className="bg-white border rounded-lg p-4">
              <h4 className="text-md font-semibold text-gray-800 mb-2">
                {scanCategories.find(c => c.key === activeCategory)?.label}
              </h4>
              {!scanResult ? (
                <p className="text-gray-500">Run a scan to see results.</p>
              ) : scanResult[activeCategory]?.length === 0 ? (
                <p className="text-green-600">✅ No issues found.</p>
              ) : (
                <ul className="list-disc pl-5 space-y-1 max-h-64 overflow-y-auto text-sm text-gray-700 break-all">
                  {scanResult[activeCategory].map((item, index) => (
                    <li key={index}>
                      {typeof item === 'string'
                        ? item
                        : item.file +
                          (item.description
                            ? ` — ${item.description}`
                            : item.unusedImports?.length
                              ? ` — Unused: ${item.unusedImports.join(', ')}`
                              : '')}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Scan History */}
        <div className="bg-white rounded-xl shadow-sm border p-4 sm:p-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Scan History</h3>
          {historyLoading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-14 bg-gray-100 rounded-lg" />
              <div className="h-14 bg-gray-100 rounded-lg" />
            </div>
          ) : (
            <div className="space-y-3">
              {history.length === 0 ? (
                <p className="text-sm text-gray-500">No scans yet.</p>
              ) : (
                history.map((scan, index) => (
                  <div
                    key={index}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 break-words">
                          {scan.scanType || scan.type}
                          {scan.file || scan.repoName ? ` — ${scan.file || scan.repoName}` : ''}
                        </p>
                        <p className="text-sm text-gray-500">
                          {scan.createdAt
                            ? new Date(scan.createdAt).toLocaleString()
                            : scan.timeAgo}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {scan.issuesFound != null ? (
                        <>
                          <p className="font-medium text-gray-900">{scan.issuesFound} issues</p>
                          <p className="text-sm text-green-600">Completed</p>
                        </>
                      ) : (
                        <p className="text-sm font-medium text-gray-700 capitalize">
                          {scan.status || 'Completed'}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScanReport;
