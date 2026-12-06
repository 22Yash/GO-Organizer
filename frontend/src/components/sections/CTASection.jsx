import React from 'react';
import { useNavigate } from 'react-router-dom';
import { startDemo } from '../../demo/demoMode';

const CTASection = () => {
  const navigate = useNavigate();

  const handleTryDemo = () => {
    startDemo();
    navigate('/dashboard');
  };

  return (
    <section id="blog" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-green-500 to-blue-600">
      <div className="max-w-4xl mx-auto text-center text-white">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Audit Your Codebase?</h2>
        <p className="text-lg sm:text-xl mb-8 opacity-90">
          Connect your GitHub account or launch Demo Mode to explore sample scan reports.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full sm:w-auto bg-white text-green-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Sign in with GitHub
          </button>
          <button
            type="button"
            onClick={handleTryDemo}
            className="w-full sm:w-auto border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            Try Demo Mode
          </button>
        </div>
        <p className="mt-4 text-sm opacity-80">Free &amp; open source • No credit card required</p>
      </div>
    </section>
  );
};

export default CTASection;
