import { useState, useEffect, useRef } from "react";
import {
  Plus,
  Search,
  FileText,
  CheckCircle,
  AlertTriangle,
  Clock,
  User,
  LogOut,
  Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { isDemo, exitDemo, getCurrentUser } from "../demo/demoMode";
import { demoDashboard, demoRepos } from "../demo/sampleData";
import { apiFetch, clearAuthStorage, decodeValidToken } from "../utils/api";
import ErrorBanner from "../components/common/ErrorBanner";

const Dashboard = () => {
  const navigate = useNavigate();
  const [repos, setRepos] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reposLoading, setReposLoading] = useState(false);
  const [error, setError] = useState("");
  const dropdownRef = useRef(null);

  const demo = isDemo();
  const token = demo ? null : localStorage.getItem("token");
  const decodedToken = demo ? null : decodeValidToken(token);
  const user = getCurrentUser();
  const userId = demo ? user?.userId || "demo-user" : decodedToken?.userId || null;

  const username = user?.githubUsername;

  useEffect(() => {
    if (demo) {
      setDashboardData(demoDashboard);
      setLoading(false);
      return;
    }

    if (!token || !userId) {
      clearAuthStorage();
      navigate("/");
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setError("");
        const res = await apiFetch(`/api/dashboard/${userId}`);
        const data = await res.json();
        setDashboardData(data);
      } catch (err) {
        console.error("Failed to fetch dashboard summary:", err);
        setError(err.message || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [demo, navigate, token, userId]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchRepositories = async () => {
    setError("");
    if (demo) {
      setRepos(demoRepos);
      setShowDropdown(true);
      return;
    }

    if (!token || !user) {
      setError("Please sign in to browse your repositories.");
      return;
    }

    setReposLoading(true);
    try {
      const res = await apiFetch("/api/github/repos");
      const data = await res.json();
      setRepos(data.repos || []);
      setShowDropdown(true);
    } catch (err) {
      console.error("Error fetching repos", err);
      setError(err.message || "Failed to fetch GitHub repositories.");
    } finally {
      setReposLoading(false);
    }
  };

  const handleLogout = () => {
    if (demo) {
      exitDemo();
      navigate("/login");
      return;
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleCleanUp = () => {
    if (!selectedRepo) {
      setError("Please select a repository first.");
      return;
    }

    navigate("/scanreport", {
      state: { repo: selectedRepo },
    });
  };

  const statsData = dashboardData
    ? [
        {
          title: "Total Repositories",
          value: dashboardData.totalRepos,
          change: null,
          color: "bg-green-50 border-green-200",
          textColor: "text-green-800",
          changeColor: "text-green-600",
        },
        {
          title: "Cleanups Done",
          value: dashboardData.cleanupsDone,
          change: null,
          color: "bg-blue-50 border-blue-200",
          textColor: "text-blue-800",
          changeColor: "text-blue-600",
        },
        {
          title: "Warnings",
          value: dashboardData.warnings,
          change: "Needs attention",
          color: "bg-yellow-50 border-yellow-200",
          textColor: "text-yellow-800",
          changeColor: "text-yellow-600",
        },
        {
          title: "Critical Issues",
          value: dashboardData.criticalIssues,
          change: "Fix immediately",
          color: "bg-red-50 border-red-200",
          textColor: "text-red-800",
          changeColor: "text-red-600",
        },
      ]
    : [];

  const recentActivities =
    dashboardData?.recentActivity?.map((act) => {
      let icon = CheckCircle;
      let color = "text-green-600";

      if (act.status === "warning") {
        icon = AlertTriangle;
        color = "text-yellow-600";
      } else if (act.status === "danger") {
        icon = Clock;
        color = "text-red-600";
      }

      return {
        icon,
        color,
        title: act.type,
        subtitle: act.file,
        time: act.timeAgo,
      };
    }) || [];

  const totalHealth =
    (dashboardData?.repoHealth?.healthy || 0) +
    (dashboardData?.repoHealth?.warnings || 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-sm">GO</span>
            </div>
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
              GitHub Organizer
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="flex items-center space-x-2 text-gray-700 bg-gray-100 rounded-lg px-2.5 py-1">
              <User className="w-4 h-4 shrink-0" />
              <span className="font-medium text-sm truncate max-w-[140px]">
                {username || "User"}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center space-x-1 text-red-600 hover:text-red-700 font-medium text-sm cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <ErrorBanner
          message={error}
          onDismiss={() => setError("")}
          className="mb-6"
        />

        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 break-words">
            Welcome back, {username || "User"}
          </h2>
          <p className="text-gray-600 text-sm sm:text-base">
            Signed in as <span className="font-semibold">{username || "User"}</span>. Here&apos;s a quick overview of your repository scans:
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" aria-busy="true">
            <div className="lg:col-span-2 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-24 rounded-lg border border-gray-200 bg-white p-4 animate-pulse"
                  >
                    <div className="h-3 w-24 bg-gray-200 rounded mb-3" />
                    <div className="h-6 w-12 bg-gray-200 rounded" />
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse space-y-4">
                <div className="h-5 w-36 bg-gray-200 rounded" />
                <div className="h-12 bg-gray-100 rounded" />
                <div className="h-12 bg-gray-100 rounded" />
              </div>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 h-64 animate-pulse space-y-3">
              <div className="h-5 w-32 bg-gray-200 rounded" />
              <div className="h-11 bg-gray-100 rounded-lg" />
              <div className="h-11 bg-gray-100 rounded-lg" />
              <div className="h-11 bg-gray-100 rounded-lg" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Stats Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statsData.map((stat, index) => (
                  <div
                    key={index}
                    onClick={() => {
                      if (stat.title === "Total Repositories")
                        navigate("/repositories");
                    }}
                    className={`border ${stat.color} p-4 rounded-lg shadow-sm cursor-pointer hover:shadow-md transition`}
                  >
                    <h3 className={`text-sm font-medium ${stat.textColor}`}>
                      {stat.title}
                    </h3>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {stat.value}
                    </p>
                    {stat.change && (
                      <p className={`text-sm mt-1 ${stat.changeColor}`}>
                        {stat.change}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Recent Activity Section */}
              <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Recent Activity
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigate("/repositories")}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    View all
                  </button>
                </div>

                {recentActivities.length === 0 ? (
                  <p className="text-sm text-gray-500 py-4">
                    No scans yet. Pick a repository to run your first scan.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {recentActivities.map((activity, index) => {
                      const IconComponent = activity.icon;
                      return (
                        <div
                          key={index}
                          className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-150"
                        >
                          <IconComponent
                            className={`w-5 h-5 ${activity.color} mt-0.5 shrink-0`}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="font-medium text-gray-900">
                                {activity.title}
                              </span>
                              <span className="text-gray-500">-</span>
                              <span className="font-mono text-sm text-gray-700 break-all">
                                {activity.subtitle}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500 mt-1">
                              ({activity.time})
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={fetchRepositories}
                    disabled={reposLoading}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    {reposLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    <span>Start New Cleanup</span>
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={fetchRepositories}
                      disabled={reposLoading}
                      className="w-full bg-gray-100 hover:bg-gray-200 disabled:opacity-60 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      {reposLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Search className="w-4 h-4" />
                      )}
                      <span>
                        {reposLoading ? "Loading Repositories..." : "Browse Repositories"}
                      </span>
                    </button>

                    {showDropdown && (
                      <div
                        ref={dropdownRef}
                        className="absolute z-10 mt-2 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                      >
                        {repos.length === 0 ? (
                          <div className="p-3 text-gray-500 text-sm">
                            No repositories found
                          </div>
                        ) : (
                          <>
                            {repos.map((repo) => (
                              <div
                                key={repo.id}
                                className="p-3 hover:bg-gray-100 cursor-pointer text-sm border-b last:border-b-0"
                                onClick={() => {
                                  setSelectedRepo(repo);
                                  setShowDropdown(false);
                                }}
                              >
                                <div className="font-medium break-words">{repo.name}</div>
                                <div className="text-xs text-gray-500 break-words">
                                  {repo.description || "No description"}
                                </div>
                              </div>
                            ))}
                            <div
                              className="text-center py-2 bg-gray-100 hover:bg-gray-200 cursor-pointer text-sm text-gray-700"
                              onClick={() => setShowDropdown(false)}
                            >
                              Cancel
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {selectedRepo && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm text-gray-700 break-words">
                        Selected Repo:{" "}
                        <span className="font-semibold">
                          {selectedRepo.name}
                        </span>
                      </p>
                      <button
                        type="button"
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 cursor-pointer"
                        onClick={handleCleanUp}
                      >
                        Clean Up Repository
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => navigate("/repositories")}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>View Reports</span>
                  </button>
                </div>
              </div>

              {dashboardData && (
                <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Repository Health
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                      <span className="text-gray-700">
                        {dashboardData.repoHealth.healthy} Healthy
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{
                          width: `${
                            totalHealth > 0
                              ? (dashboardData.repoHealth.healthy / totalHealth) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>

                    <div className="flex items-center space-x-2 mt-4">
                      <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0" />
                      <span className="text-gray-700">
                        {dashboardData.repoHealth.warnings} Warnings
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-yellow-500 h-2 rounded-full"
                        style={{
                          width: `${
                            totalHealth > 0
                              ? (dashboardData.repoHealth.warnings / totalHealth) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
