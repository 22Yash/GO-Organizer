import React from "react";
import { useNavigate } from "react-router-dom";
import { isDemo, exitDemo } from "../../demo/demoMode";

const DemoBanner = () => {
  const navigate = useNavigate();

  if (!isDemo()) return null;

  const handleExit = () => {
    exitDemo();
    navigate("/login");
  };

  return (
    <div className="sticky top-0 z-[60] w-full bg-amber-50 border-b border-amber-200 text-amber-950 px-4 py-2.5 text-sm">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p className="leading-snug break-words">
          Demo mode: sample data. Sign in with GitHub to scan your own repositories.
        </p>
        <button
          type="button"
          onClick={handleExit}
          className="self-start sm:self-auto shrink-0 px-3 py-1 rounded-md bg-amber-900 hover:bg-amber-800 text-white font-medium text-xs transition-colors cursor-pointer"
        >
          Exit demo
        </button>
      </div>
    </div>
  );
};

export default DemoBanner;
