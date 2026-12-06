export const demoRepos = [
  {
    id: 101,
    name: "react-commerce-ui",
    description:
      "Modern e-commerce storefront built with React, Vite, and Tailwind CSS",
    owner: { login: "demo-user" },
    clone_url: "https://github.com/demo-user/react-commerce-ui.git",
  },
  {
    id: 102,
    name: "devfolio-dashboard",
    description:
      "Developer portfolio and analytics dashboard with interactive charts",
    owner: { login: "demo-user" },
    clone_url: "https://github.com/demo-user/devfolio-dashboard.git",
  },
  {
    id: 103,
    name: "taskflow-client",
    description:
      "Kanban task manager SPA with drag-and-drop boards and dark mode",
    owner: { login: "demo-user" },
    clone_url: "https://github.com/demo-user/taskflow-client.git",
  },
];

export const demoScanResult = {
  message: "Scan complete",
  fileCount: 38,
  skippedFiles: 0,
  unusedImports: [
    {
      file: "src/components/Navbar.jsx",
      unusedImports: ["useEffect", "Search"],
    },
    {
      file: "src/pages/ProductList.jsx",
      unusedImports: ["useMemo"],
    },
    {
      file: "src/pages/Checkout.jsx",
      unusedImports: ["formatDate"],
    },
    {
      file: "src/utils/cartHelpers.js",
      unusedImports: ["TAX_RATE"],
    },
  ],
  unusedFiles: [
    "src/assets/legacy-hero-banner.png",
    "src/assets/promo-badge-old.svg",
    "src/assets/unused-avatar-placeholder.jpg",
    "src/assets/winter-sale-bg.webp",
  ],
  issues: [
    {
      file: "src/components/Navbar.jsx",
      type: "Unused Import",
      severity: "Low",
      description: '"useEffect" is imported but never used.',
    },
    {
      file: "src/components/Navbar.jsx",
      type: "Unused Import",
      severity: "Low",
      description: '"Search" is imported but never used.',
    },
    {
      file: "src/pages/ProductList.jsx",
      type: "Unused Import",
      severity: "Low",
      description: '"useMemo" is imported but never used.',
    },
    {
      file: "src/pages/Checkout.jsx",
      type: "Unused Import",
      severity: "Low",
      description: '"formatDate" is imported but never used.',
    },
    {
      file: "src/utils/cartHelpers.js",
      type: "Unused Import",
      severity: "Low",
      description: '"TAX_RATE" is imported but never used.',
    },
    {
      file: "src/assets/legacy-hero-banner.png",
      type: "Unused File",
      severity: "Medium",
      description: "This file is not imported anywhere in the project.",
    },
    {
      file: "src/assets/promo-badge-old.svg",
      type: "Unused File",
      severity: "Medium",
      description: "This file is not imported anywhere in the project.",
    },
    {
      file: "src/assets/unused-avatar-placeholder.jpg",
      type: "Unused File",
      severity: "Medium",
      description: "This file is not imported anywhere in the project.",
    },
    {
      file: "src/assets/winter-sale-bg.webp",
      type: "Unused File",
      severity: "Medium",
      description: "This file is not imported anywhere in the project.",
    },
  ],
};

export const demoActivities = [
  {
    _id: "demo-act-1",
    userId: "demo-user",
    repoName: "react-commerce-ui",
    scanType: "Full Scan",
    issuesFound: demoScanResult.issues.length,
    issues: demoScanResult.issues,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "demo-act-2",
    userId: "demo-user",
    repoName: "devfolio-dashboard",
    scanType: "Full Scan",
    issuesFound: 3,
    issues: [
      {
        file: "src/components/ChartCard.jsx",
        type: "Unused Import",
        severity: "Low",
        description: '"Tooltip" is imported but never used.',
      },
      {
        file: "src/assets/old-cover.png",
        type: "Unused File",
        severity: "Medium",
        description: "This file is not imported anywhere in the project.",
      },
      {
        file: "src/assets/draft-logo.svg",
        type: "Unused File",
        severity: "Medium",
        description: "This file is not imported anywhere in the project.",
      },
    ],
    createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "demo-act-3",
    userId: "demo-user",
    repoName: "taskflow-client",
    scanType: "Full Scan",
    issuesFound: 1,
    issues: [
      {
        file: "src/hooks/useBoardFilter.js",
        type: "Unused Import",
        severity: "Low",
        description: '"useCallback" is imported but never used.',
      },
    ],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const demoDashboard = {
  totalRepos: 3,
  cleanupsDone: 3,
  warnings: 2,
  criticalIssues: 0,
  recentActivity: [
    {
      type: "Full Scan",
      file: "react-commerce-ui",
      timeAgo: "2 hours ago",
      status: "warning",
    },
    {
      type: "Full Scan",
      file: "devfolio-dashboard",
      timeAgo: "1 days ago",
      status: "warning",
    },
    {
      type: "Full Scan",
      file: "taskflow-client",
      timeAgo: "3 days ago",
      status: "success",
    },
  ],
  repoHealth: {
    healthy: 1,
    warnings: 2,
    critical: 0,
  },
};

export const demoFilePreviews = {
  "src/components/Navbar.jsx": `import React, { useState, useEffect } from "react";
import { ShoppingBag, Search } from "lucide-react";

export default function Navbar({ cartCount }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="flex items-center justify-between px-6 py-4">
      <span className="font-bold">ShopLite</span>
      <button onClick={() => setOpen(!open)}>
        <ShoppingBag className="w-5 h-5" /> ({cartCount})
      </button>
    </header>
  );
}`,
  "src/pages/ProductList.jsx": `import React, { useState, useMemo } from "react";

export default function ProductList({ items = [] }) {
  const [query, setQuery] = useState("");
  const filtered = items.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase())
  );
  return <div>{filtered.length} products</div>;
}`,
};
