import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { Light as SyntaxHighlighter } from "react-syntax-highlighter";
import js from "react-syntax-highlighter/dist/esm/languages/hljs/javascript";
import { docco } from "react-syntax-highlighter/dist/esm/styles/hljs";
import { isDemo } from "../demo/demoMode";
import { demoFilePreviews, demoScanResult } from "../demo/sampleData";
import { apiFetch } from "../utils/api";

SyntaxHighlighter.registerLanguage("javascript", js);

const ScanDetails = () => {
  const { state } = useLocation(); // expecting { files: [...], repoName: 'xyz' }
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState("");
  const [previewError, setPreviewError] = useState("");
  const [impact, setImpact] = useState([]);

  const demo = isDemo();

  const handleSelectFile = async (filePath) => {
    setSelectedFile(filePath);
    setPreviewError("");

    if (demo) {
      setFileContent(
        demoFilePreviews[filePath] ||
          `// Demo preview for ${filePath}\n// Sample static analysis artifact (no backend call made).`
      );
      setImpact([]);
      return;
    }

    try {
      const previewRes = await apiFetch(`/api/file/preview?path=${encodeURIComponent(filePath)}`);
      const code = await previewRes.text();
      setFileContent(code);

      try {
        const impactRes = await apiFetch(`/api/file/impact?file=${encodeURIComponent(filePath)}`);
        const impactData = await impactRes.json();
        setImpact(impactData.referencedBy || []);
      } catch {
        setImpact([]);
      }
    } catch (err) {
      console.error("Failed to load preview/impact", err);
      setFileContent("");
      setImpact([]);
      setPreviewError("Preview unavailable");
    }
  };

  const files =
    state?.files ||
    (demo ? demoScanResult.issues.map((issue) => issue.file) : []);

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left - File Tree */}
      <div className="bg-white border p-4 rounded-lg">
        <h3 className="font-semibold text-lg mb-2">Unused Files</h3>
        <ul className="space-y-2 text-sm">
          {files.map((f, i) => (
            <li
              key={i}
              onClick={() => handleSelectFile(f)}
              className="cursor-pointer hover:text-blue-600 truncate"
            >
              📄 {f}
            </li>
          ))}
        </ul>
      </div>

      {/* Right - Preview + Impact */}
      <div className="lg:col-span-2 space-y-4">
        {selectedFile ? (
          <>
            <div className="bg-white p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-2">
                Code Preview: <span className="text-blue-600">{selectedFile.split("/").pop()}</span>
              </h4>
              {previewError ? (
                <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3">
                  {previewError}
                </p>
              ) : (
                <SyntaxHighlighter language="javascript" style={docco} showLineNumbers>
                  {fileContent}
                </SyntaxHighlighter>
              )}
            </div>

            <div className="bg-white p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-2">Referenced In:</h4>
              {impact.length === 0 ? (
                <p className="text-green-600 text-sm">✅ This file is not referenced anywhere.</p>
              ) : (
                <ul className="list-disc pl-6 text-sm text-gray-700">
                  {impact.map((ref, i) => (
                    <li key={i}>{ref}</li>
                  ))}
                </ul>
              )}
            </div>
          </>
        ) : (
          <p className="text-gray-500">Select a file to view preview and impact analysis.</p>
        )}
      </div>
    </div>
  );
};

export default ScanDetails;
