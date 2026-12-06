import React from 'react';
import { useNavigate } from 'react-router-dom';
import { startDemo } from '../../demo/demoMode';

const HeroSection = () => {
  const navigate = useNavigate();

  const handleWatchDemo = () => {
    startDemo();
    navigate('/dashboard');
  };

  return (
    <section className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h1 className="text-3xl sm:text-5xl md:text-8xl font-bold mb-6 leading-tight">
            <span className="gradient-text text-3xl sm:text-4xl md:text-[50px]">Clean Up Your</span><br/>
            <span className="text-gray-900 text-4xl sm:text-6xl md:text-[80px] dark:text-white">GitHub Repositories</span><br/>
            <span className="text-green-500 text-3xl sm:text-5xl md:text-[50px] mt-[10px] inline-block">With Confidence</span>
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-gray-600 dark:text-gray-300 mt-[20px] mb-8 max-w-3xl mx-auto">
            Scan your GitHub repositories to find unused image files and unused JavaScript or TypeScript imports, then export detailed PDF reports.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all transform hover:scale-105 animate-glow cursor-pointer"
            >
              🚀 Start Scanning Now - Free
            </button>
            <button
              type="button"
              onClick={handleWatchDemo}
              className="w-full sm:w-auto border-2 border-gray-300 dark:border-gray-600 hover:border-green-500 px-8 py-4 rounded-lg font-semibold text-lg transition-colors cursor-pointer"
            >
              📺 Try Interactive Demo
            </button>
          </div>

          <div className="text-sm text-gray-500 dark:text-gray-400">
            ✨ Free &amp; open source • 🔒 GitHub OAuth • 📄 Instant PDF &amp; JSON reports
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
