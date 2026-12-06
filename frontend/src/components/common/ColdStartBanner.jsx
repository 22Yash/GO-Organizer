import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { subscribeColdStart } from "../../utils/api";

const ColdStartBanner = () => {
  const [wakingUp, setWakingUp] = useState(false);

  useEffect(() => {
    return subscribeColdStart(setWakingUp);
  }, []);

  if (!wakingUp) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-[70] flex items-center gap-2.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900 shadow-lg"
    >
      <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
      <span>Waking up the server (free hosting can take up to ~50s)...</span>
    </div>
  );
};

export default ColdStartBanner;
