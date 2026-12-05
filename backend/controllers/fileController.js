const fs = require("fs-extra");
const path = require("path");
const os = require("os");
const glob = require("glob");

const SCAN_BASE_DIR = path.resolve(os.tmpdir());
const SCAN_DIR_PREFIX = /^repo-scan-[^\\/]+$/;

const resolveAllowedScanPath = (rawPath) => {
  if (typeof rawPath !== "string" || !rawPath.trim()) {
    return { error: "Path is required" };
  }

  if (rawPath.includes("..")) {
    return { error: "Invalid path: '..' is not allowed" };
  }

  const candidate = path.isAbsolute(rawPath)
    ? path.resolve(rawPath)
    : path.resolve(SCAN_BASE_DIR, rawPath);

  const relative = path.relative(SCAN_BASE_DIR, candidate);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
    return { error: "Access denied: path outside allowed scan directory" };
  }

  const segments = relative.split(path.sep);
  if (segments.length < 2 || !SCAN_DIR_PREFIX.test(segments[0])) {
    return { error: "Access denied: path must reside inside a scan folder" };
  }

  return {
    resolvedPath: candidate,
    scanDir: path.join(SCAN_BASE_DIR, segments[0]),
    relativeFile: segments.slice(1).join("/"),
  };
};

// Preview file content
exports.getFilePreview = async (req, res) => {
  const { path: filePath } = req.query;
  const resolved = resolveAllowedScanPath(filePath);

  if (resolved.error) {
    return res.status(400).json({ error: resolved.error });
  }

  try {
    const exists = await fs.pathExists(resolved.resolvedPath);
    if (!exists) {
      return res.status(404).json({ error: "File not found" });
    }

    const stat = await fs.stat(resolved.resolvedPath);
    if (!stat.isFile()) {
      return res.status(400).json({ error: "Requested path is not a file" });
    }

    const realScanDir = await fs.realpath(resolved.scanDir);
    const realFile = await fs.realpath(resolved.resolvedPath);
    const realRel = path.relative(realScanDir, realFile);
    if (!realRel || realRel.startsWith("..") || path.isAbsolute(realRel)) {
      return res.status(400).json({ error: "Access denied: invalid symlink target" });
    }

    const content = await fs.readFile(realFile, "utf-8");
    return res.send(content);
  } catch (err) {
    return res.status(500).json({ error: "Unable to read file", details: err.message });
  }
};

// Basic impact analysis (who references this file)
exports.getImpactAnalysis = async (req, res) => {
  const { file } = req.query;
  const resolved = resolveAllowedScanPath(file);

  if (resolved.error) {
    return res.status(400).json({ error: resolved.error });
  }

  try {
    const scanDirExists = await fs.pathExists(resolved.scanDir);
    const fileExists = await fs.pathExists(resolved.resolvedPath);
    if (!scanDirExists || !fileExists) {
      return res.status(404).json({ error: "File not found" });
    }

    const files = await new Promise((resolve, reject) => {
      glob("**/*.js", { cwd: resolved.scanDir, absolute: true, nodir: true }, (err, matches) => {
        if (err) reject(err);
        else resolve(matches || []);
      });
    });

    const referencedBy = [];
    for (const f of files) {
      const content = await fs.readFile(f, "utf-8");
      if (content.includes(resolved.relativeFile) || content.includes(path.basename(resolved.resolvedPath))) {
        referencedBy.push(path.relative(resolved.scanDir, f).replace(/\\/g, "/"));
      }
    }

    return res.json({
      references: referencedBy.length,
      referencedBy,
    });
  } catch (err) {
    return res.status(500).json({ error: "Error scanning files", details: err.message });
  }
};
