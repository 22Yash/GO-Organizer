import React from 'react';
import { useNavigate } from 'react-router-dom';
import { startDemo } from '../../demo/demoMode';

const PricingSection = () => {
  const navigate = useNavigate();

  const handleTryDemo = () => {
    startDemo();
    navigate('/dashboard');
  };

  return (
    <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Free &amp; Open Source</h2>
          <p className="text-xl text-gray-600 dark:text-gray-300">No subscriptions, no paywalls</p>
        </div>

        <div className="bg-white dark:bg-gray-900 p-8 rounded-xl shadow-xl border-2 border-green-500">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
            <div>
              <h3 className="text-2xl font-bold">Open Source</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">MIT Licensed</p>
            </div>
            <div className="text-4xl font-bold">$0<span className="text-lg text-gray-500">/forever</span></div>
          </div>

          <ul className="space-y-3 mb-8 text-gray-700 dark:text-gray-300">
            <li className="flex items-center space-x-2">
              <span className="text-green-500">✓</span>
              <span>Unused JS, JSX, and TS import scanning</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="text-green-500">✓</span>
              <span>Unused image and asset file detection</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="text-green-500">✓</span>
              <span>Downloadable PDF and JSON cleanup reports</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="text-green-500">✓</span>
              <span>Instant login-free Demo Mode</span>
            </li>
          </ul>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg font-semibold transition-colors cursor-pointer"
            >
              Sign in with GitHub
            </button>
            <button
              type="button"
              onClick={handleTryDemo}
              className="flex-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 py-3 px-4 rounded-lg font-semibold transition-colors cursor-pointer"
            >
              Try Demo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
