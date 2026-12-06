import React from 'react';

const FeaturesSection = () => {
  const features = [
    {
      icon: "🔍",
      title: "Unused Import Detection",
      description: "Babel AST scope analysis finds unused JavaScript and TypeScript imports while respecting JSX components and type imports.",
      bgColor: "bg-red-100 dark:bg-red-900/30",
      delay: "0s"
    },
    {
      icon: "🎨",
      title: "Unused Image & Asset Detection",
      description: "Scans JS, TS, HTML, CSS, SCSS, JSON, and Markdown to flag unreferenced PNG, JPG, SVG, WebP, and icon files.",
      bgColor: "bg-green-100 dark:bg-green-900/30",
      delay: "0.5s"
    },
    {
      icon: "📊",
      title: "Scan History Dashboard",
      description: "Review scanned repositories, issue severities, and recent scan history saved per account.",
      bgColor: "bg-indigo-100 dark:bg-indigo-900/30",
      delay: "1s"
    },
    {
      icon: "📄",
      title: "PDF & JSON Reports",
      description: "Export structured cleanup reports with severity breakdown using jsPDF or download raw JSON results.",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
      delay: "1.5s"
    },
    {
      icon: "🔒",
      title: "GitHub OAuth Integration",
      description: "Sign in with GitHub to browse your repositories and run on-demand repository scans.",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
      delay: "2s"
    },
    {
      icon: "🧪",
      title: "Login-Free Demo Mode",
      description: "Try the full dashboard, simulated repository scan, and PDF export in one click without signing in.",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
      delay: "2.5s"
    }
  ];

  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-800">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Core Features</h2>
          <p className="text-xl text-gray-600 dark:text-gray-300">Focused static analysis for cleaner repositories</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white dark:bg-gray-900 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow animate-float" style={{animationDelay: feature.delay}}>
              <div className={`w-12 h-12 ${feature.bgColor} rounded-lg flex items-center justify-center mb-4`}>
                <span className="text-2xl">{feature.icon}</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
