import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAuthStorage, decodeValidToken } from '../utils/api';

const Welcome = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const tokenFromURL = new URLSearchParams(window.location.search).get("token");
    const savedToken = localStorage.getItem("token");

    if (tokenFromURL) {
      const decoded = decodeValidToken(tokenFromURL);
      if (decoded) {
        localStorage.setItem("token", tokenFromURL);
        localStorage.setItem("user", JSON.stringify(decoded));
        navigate("/dashboard");
      } else {
        clearAuthStorage();
        navigate("/");
      }
    } else if (savedToken) {
      const decoded = decodeValidToken(savedToken);
      if (decoded) {
        navigate("/dashboard");
      } else {
        clearAuthStorage();
        navigate("/");
      }
    } else {
      navigate("/");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col justify-center items-center text-gray-700">
      <h2 className="text-lg font-semibold mb-2">Processing authentication...</h2>
      <p className="text-sm text-gray-500">Please wait while we redirect you to your dashboard.</p>
    </div>
  );
};

export default Welcome;
