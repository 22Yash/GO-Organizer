const path = require("path");
const fs = require("fs-extra");
const globby = require("globby");

const ASSET_EXT_PATTERN = "(?:png|jpe?g|svg|gif|webp|ico|avif)";

const ignorePatterns = [
  "favicon",
  "logo192",
  "logo512",
  "android-chrome",
  "apple-touch",
];

const SOURCE_IGNORES = [
  "node_modules/**",
  "dist/**",
  "build/**",
  ".next/**",
  "out/**",
  "coverage/**",
];

const REGEX_IMPORT = /import\s+(?:[^'"]+?\s+from\s+)?['"]([^'"\n]+)['"]/g;
const REGEX_DYNAMIC_IMPORT = /import\(\s*['"]([^'"\n]+)['"]\s*\)/g;
const REGEX_REQUIRE = /require\(\s*['"]([^'"\n]+)['"]\s*\)/g;
const REGEX_CSS_URL = /url\(\s*['"]?([^'"()\s]+)['"]?\s*\)/gi;
const REGEX_SRC_HREF = /\b(?:src|href)\s*=\s*['"]([^'"\n]+)['"]/gi;
const REGEX_SRCSET = /\bsrcset\s*=\s*['"]([^'"\n]+)['"]/gi;
const REGEX_IMAGE_SET = /image-set\(\s*([^)]+)\)/gi;
const REGEX_QUOTED_ASSET = new RegExp(
  `['"]([^'"\\n]+\\.${ASSET_EXT_PATTERN}(?:[?#][^'"\\n]*)?)['"]`,
  "gi"
);
const REGEX_TEMPLATE_ASSET = new RegExp(
  "`([^`\\n]*?)\\$\\{[^}]+\\}[^`\\n]*?\\." +
    ASSET_EXT_PATTERN +
    "(?:[?#][^`\\n]*)?`",
  "gi"
);

const toPosix = (p) => p.replace(/\\/g, "/");

const stripQueryAndHash = (ref) => ref.split(/[?#]/)[0].trim();

const isExternalOrData = (ref) =>
  /^(?:https?:|data:|blob:|mailto:|tel:|\/\/)/i.test(ref);

const resolveReferencePaths = (sourceFile, rawRef) => {
  const cleaned = toPosix(stripQueryAndHash(rawRef));
  if (!cleaned || isExternalOrData(cleaned)) return [];

  if (cleaned.startsWith("./") || cleaned.startsWith("../")) {
    const dir = path.posix.dirname(toPosix(sourceFile));
    const resolved = path.posix.normalize(path.posix.join(dir, cleaned));
    if (resolved.startsWith("../") || resolved === "..") return [];
    return [resolved.replace(/^\.\//, "")];
  }

  if (cleaned.startsWith("/")) {
    const trimmed = cleaned.replace(/^\/+/, "");
    if (!trimmed) return [];
    return [trimmed, `public/${trimmed}`];
  }

  const candidates = [cleaned];
  if (cleaned.startsWith("@/") || cleaned.startsWith("~/")) {
    candidates.push(cleaned.slice(2));
  }
  return candidates;
};

const resolveFolderPrefixes = (sourceFile, rawPrefix) => {
  const cleaned = toPosix(rawPrefix).trim();
  if (!cleaned || isExternalOrData(cleaned)) return [];

  const lastSlash = cleaned.lastIndexOf("/");
  if (lastSlash === -1) return [];
  const folderPart = cleaned.slice(0, lastSlash);
  if (!folderPart) return [];

  if (folderPart.startsWith("./") || folderPart.startsWith("../")) {
    const dir = path.posix.dirname(toPosix(sourceFile));
    const resolved = path.posix.normalize(path.posix.join(dir, folderPart));
    if (!resolved || resolved === "." || resolved.startsWith("..")) return [];
    return [resolved.replace(/^\.\//, "").replace(/\/+$/, "")];
  }

  if (folderPart.startsWith("/")) {
    const trimmed = folderPart.replace(/^\/+/, "").replace(/\/+$/, "");
    if (!trimmed) return [];
    return [trimmed, `public/${trimmed}`];
  }

  const normalized = folderPart.replace(/\/+$/, "");
  const candidates = [normalized];
  if (normalized.startsWith("@/") || normalized.startsWith("~/")) {
    candidates.push(normalized.slice(2));
  }
  return candidates;
};

const extractMatches = (content, regex) => {
  const values = [];
  for (const match of content.matchAll(regex)) {
    const captured = match.slice(1).find((group) => group !== undefined);
    if (captured) values.push(captured);
  }
  return values;
};

const detectUnusedFiles = async (repoPath) => {
  const resolvedReferences = new Set();
  const dynamicFolderPrefixes = new Set();

  const codeFiles = await globby(
    ["**/*.{js,jsx,ts,tsx,html,css,scss,json,md}"],
    {
      cwd: repoPath,
      gitignore: true,
      ignore: SOURCE_IGNORES,
    }
  );

  for (const file of codeFiles) {
    const sourcePosix = toPosix(file);
    const fullPath = path.join(repoPath, file);
    let content;
    try {
      content = await fs.readFile(fullPath, "utf8");
    } catch {
      continue;
    }

    const rawRefs = [
      ...extractMatches(content, REGEX_IMPORT),
      ...extractMatches(content, REGEX_DYNAMIC_IMPORT),
      ...extractMatches(content, REGEX_REQUIRE),
      ...extractMatches(content, REGEX_CSS_URL),
      ...extractMatches(content, REGEX_SRC_HREF),
      ...extractMatches(content, REGEX_QUOTED_ASSET),
    ];

    for (const srcsetVal of extractMatches(content, REGEX_SRCSET)) {
      for (const part of srcsetVal.split(",")) {
        const urlToken = part.trim().split(/\s+/)[0];
        if (urlToken) rawRefs.push(urlToken);
      }
    }

    for (const imageSetBody of extractMatches(content, REGEX_IMAGE_SET)) {
      for (const quoted of extractMatches(imageSetBody, /['"]([^'"\n]+)['"]/g)) {
        rawRefs.push(quoted);
      }
    }

    for (const rawRef of rawRefs) {
      for (const resolved of resolveReferencePaths(sourcePosix, rawRef)) {
        resolvedReferences.add(resolved);
      }
    }

    for (const prefix of extractMatches(content, REGEX_TEMPLATE_ASSET)) {
      for (const folder of resolveFolderPrefixes(sourcePosix, prefix)) {
        dynamicFolderPrefixes.add(folder);
      }
    }
  }

  const assetFiles = await globby(
    ["**/*.{png,jpg,jpeg,svg,gif,webp,ico,avif}"],
    {
      cwd: repoPath,
      gitignore: true,
      ignore: SOURCE_IGNORES,
    }
  );

  const unusedFiles = [];
  const refsArray = [...resolvedReferences];
  const foldersArray = [...dynamicFolderPrefixes];

  for (const file of assetFiles) {
    const normalizedFile = toPosix(file);

    if (
      ignorePatterns.some((pattern) =>
        normalizedFile.toLowerCase().includes(pattern)
      )
    ) {
      continue;
    }

    const matchesExactOrSegment = refsArray.some(
      (ref) => normalizedFile === ref || normalizedFile.endsWith(`/${ref}`)
    );

    const assetDir = path.posix.dirname(normalizedFile);
    const matchesDynamicFolder = foldersArray.some(
      (folder) =>
        assetDir === folder ||
        assetDir.startsWith(`${folder}/`) ||
        assetDir.endsWith(`/${folder}`)
    );

    if (!matchesExactOrSegment && !matchesDynamicFolder) {
      unusedFiles.push(normalizedFile);
    }
  }

  return unusedFiles;
};

module.exports = { detectUnusedFiles };
