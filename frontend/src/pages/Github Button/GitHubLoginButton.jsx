// src/components/GitHubLoginButton.jsx
import React, { useState } from "react";

const GitHubLoginButton = ({ text = "Continue with GitHub", disabled = false }) => {
  const [connecting, setConnecting] = useState(false);

  const handleLogin = () => {
    if (!disabled && !connecting) {
      setConnecting(true);
      window.location.href = "https://go-organizer.onrender.com/api/auth/github"; // your OAuth route
    }
  };

  return (
    <div>
      <button
        type="button"
        className="github-btn"
        onClick={handleLogin}
        disabled={disabled || connecting}
      >
        <img
          src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"
          alt="GitHub"
        />
        {connecting ? "Connecting..." : text}
      </button>
      {connecting && (
        <p className="mt-2 text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-md px-3 py-2 text-left">
          Waking up the server (free hosting can take up to ~50s)...
        </p>
      )}
    </div>
  );
};

export default GitHubLoginButton;
