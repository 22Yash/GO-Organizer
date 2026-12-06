import React, { useState } from 'react';
import ThemeToggle from "../../components/common/ThemeToggle";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { startDemo } from "../../demo/demoMode";

const Navbar = ({ isDark, toggleTheme, scrolled, scrollToSection }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleTryDemo = () => {
    setMenuOpen(false);
    startDemo();
    navigate("/dashboard");
  };

  const handleNavClick = (sectionId) => {
    setMenuOpen(false);
    scrollToSection(sectionId);
  };

  return (
    <nav className={`fixed top-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 z-50 transition-shadow ${scrolled ? 'shadow-lg' : ''}`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-2">
          <div className="flex items-center space-x-2 min-w-0">
            <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-sm">GO</span>
            </div>
            <span className="text-sm sm:text-xl font-bold truncate">GitHub Organizer</span>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <button type="button" onClick={() => handleNavClick('features')} className="hover:text-green-500 transition-colors cursor-pointer">Features</button>
            <button type="button" onClick={() => handleNavClick('pricing')} className="hover:text-green-500 transition-colors cursor-pointer">Pricing</button>
            <button type="button" onClick={() => handleNavClick('about')} className="hover:text-green-500 transition-colors cursor-pointer">About</button>
            <button type="button" onClick={() => handleNavClick('blog')} className="hover:text-green-500 transition-colors cursor-pointer">Blog</button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="hidden sm:block">
              <ThemeToggle isDark={isDark} toggleTheme={toggleTheme} />
            </div>
            <button
              type="button"
              onClick={handleTryDemo}
              className="border border-orange-500 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              Try Demo
            </button>
            <Link
              to="/login"
              className="bg-green-500 hover:bg-green-600 text-white px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
            >
              Sign In
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-800 py-3 space-y-2">
            <button type="button" onClick={() => handleNavClick('features')} className="block w-full text-left px-2 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800">Features</button>
            <button type="button" onClick={() => handleNavClick('pricing')} className="block w-full text-left px-2 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800">Pricing</button>
            <button type="button" onClick={() => handleNavClick('about')} className="block w-full text-left px-2 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800">About</button>
            <button type="button" onClick={() => handleNavClick('blog')} className="block w-full text-left px-2 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800">Blog</button>
            <div className="flex items-center justify-between pt-2 px-2 border-t border-gray-200 dark:border-gray-800">
              <ThemeToggle isDark={isDark} toggleTheme={toggleTheme} />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTryDemo}
                  className="border border-orange-500 text-orange-600 px-3 py-1.5 rounded-lg text-sm font-medium"
                >
                  Try Demo
                </button>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
