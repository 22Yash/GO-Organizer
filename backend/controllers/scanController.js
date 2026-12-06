const simpleGit = require('simple-git');
const fs = require('fs-extra');
const globby = require('globby');
const path = require('path');
const os = require('os');
const getUnusedImports = require('../controllers/unusedImportScanner');
const { detectUnusedFiles } = require('../controllers/unusedFileScanner');
const CleanupActivity = require('../modles/CleanupActivity');

const GITHUB_CLONE_URL_REGEX = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(\.git)?$/;
const CLONE_TIMEOUT_MS = 60000;

const startScan = async (req, res) => {
  const { repoName, cloneUrl } = req.body;
  const userId = req.userId;

  if (!repoName || !cloneUrl) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  if (!GITHUB_CLONE_URL_REGEX.test(cloneUrl)) {
    return res.status(400).json({ error: "Invalid GitHub repository URL" });
  }

  console.log("🛠️ Received scan request for repo:", repoName);
  const tempDir = path.join(os.tmpdir(), `repo-scan-${Date.now()}`);
  const abortController = new AbortController();
  const cloneTimer = setTimeout(() => abortController.abort(), CLONE_TIMEOUT_MS);

  try {
    // ✅ Step 1: Prepare & Clone Repo
    await fs.ensureDir(tempDir);
    const git = simpleGit({ abort: abortController.signal });
    console.log("📦 Cloning repo into:", tempDir);
    await git.clone(cloneUrl, tempDir, ['--depth', '1']);
    clearTimeout(cloneTimer);

    // ✅ Step 2: Find Source Files
    const filePaths = await globby(['**/*.{js,jsx,ts,tsx}'], {
      cwd: tempDir,
      gitignore: true,
      ignore: [
        'node_modules/**',
        '**/*.d.ts',
        '**/__tests__/**',
        '**/*.test.*',
        '**/*.spec.*',
        'dist/**',
        'build/**',
        'coverage/**',
        '.next/**',
        'out/**',
      ],
    });

    console.log(`🔍 Found ${filePaths.length} files to scan`);

    // ✅ Step 3: Detect Unused Imports
    const importStats = { skippedFiles: 0 };
    const unusedImportResults = await getUnusedImports(filePaths, tempDir, importStats);
    console.log(`🧹 Found ${unusedImportResults.length} files with unused imports`);

    // ✅ Step 4: Detect Unused Files
    const unusedFiles = await detectUnusedFiles(tempDir);
    console.log(`🗃️ Found ${unusedFiles.length} unused files`);

    // ✅ Step 5: Build Issue Report
    const issues = [];

    unusedImportResults.forEach((item) => {
      item.unusedImports.forEach((name) => {
        issues.push({
          file: item.file,
          type: "Unused Import",
          severity: "Low",
          description: `"${name}" is imported but never used.`,
        });
      });
    });

    unusedFiles.forEach(filePath => {
      issues.push({
        file: filePath,
        type: "Unused File",
        severity: "Medium",
        description: "This file is not imported anywhere in the project.",
      });
    });

    console.log(`📋 Total issues detected: ${issues.length}`);

    // ✅ Step 6: Save to MongoDB
    await CleanupActivity.create({
      userId,
      repoName,
      scanType: "Full Scan",
      issuesFound: issues.length,
      issues,
    });

    console.log("✅ Scan report saved to DB");

    // ✅ Step 7: Return response
    res.status(200).json({
      message: "Scan complete",
      fileCount: filePaths.length,
      skippedFiles: importStats.skippedFiles,
      unusedImports: unusedImportResults,
      unusedFiles,
      issues,
    });

  } catch (err) {
    console.error("❌ Scan error:", err);
    return res.status(500).json({ error: "Scan failed." });
  } finally {
    clearTimeout(cloneTimer);
    await fs.remove(tempDir).catch((cleanupErr) => {
      console.error("⚠️ Temp cleanup error:", cleanupErr);
    });
    console.log("🧽 Temp folder cleaned");
  }
};

module.exports = { startScan };
