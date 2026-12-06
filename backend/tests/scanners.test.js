const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const globby = require("globby");

const getUnusedImports = require("../controllers/unusedImportScanner");
const { detectUnusedFiles } = require("../controllers/unusedFileScanner");

const FIXTURE_DIR = path.join(__dirname, "fixtures", "sample-repo");

describe("Repository scanners", () => {
  it("detects unused imports accurately while respecting JSX, TS types, side-effect imports, and syntax errors", async () => {
    const filePaths = await globby(["**/*.{js,jsx,ts,tsx}"], {
      cwd: FIXTURE_DIR,
      gitignore: true,
      ignore: [
        "node_modules/**",
        "**/*.d.ts",
        "**/__tests__/**",
        "**/*.test.*",
        "**/*.spec.*",
        "dist/**",
        "build/**",
        "coverage/**",
        ".next/**",
        "out/**",
      ],
    });

    const stats = { skippedFiles: 0 };
    const results = await getUnusedImports(filePaths, FIXTURE_DIR, stats);
    const sorted = [...results].sort((a, b) => a.file.localeCompare(b.file));

    assert.equal(stats.skippedFiles, 1);
    assert.deepStrictEqual(sorted, [
      {
        file: "src/App.jsx",
        unusedImports: ["UnusedModal", "unusedHelper"],
      },
      {
        file: "src/typesConsumer.ts",
        unusedImports: ["UnusedTypeVal"],
      },
    ]);
  });

  it("detects unused assets accurately without false positives from relative paths, public/, template literals, or substring collisions", async () => {
    const unusedFiles = await detectUnusedFiles(FIXTURE_DIR);
    const sorted = [...unusedFiles].sort();

    assert.deepStrictEqual(sorted, [
      "src/assets/hero-bg.png",
      "src/assets/unused-icon.svg",
    ]);
  });
});
