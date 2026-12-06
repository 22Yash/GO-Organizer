const fs = require("fs");
const path = require("path");
const { parse } = require("@babel/parser");
const traverse = require("@babel/traverse").default;

const PARSER_OPTIONS = {
  sourceType: "module",
  errorRecovery: true,
  plugins: [
    "jsx",
    "typescript",
    "decorators-legacy",
    "classProperties",
    "dynamicImport",
    "optionalChaining",
    "nullishCoalescingOperator",
  ],
};

const getRootIdentifierName = (node) => {
  let current = node;
  while (current) {
    if (current.type === "Identifier") return current.name;
    if (current.type === "JSXIdentifier") return current.name;
    if (current.type === "TSQualifiedName") {
      current = current.left;
    } else if (current.type === "JSXMemberExpression") {
      current = current.object;
    } else if (current.type === "MemberExpression") {
      current = current.object;
    } else {
      return null;
    }
  }
  return null;
};

const getUnusedImports = async (filePaths, rootDir, stats) => {
  const results = [];
  let skippedFiles = 0;

  for (const relPath of filePaths) {
    const normalizedRelPath = relPath.replace(/\\/g, "/");
    const absPath = path.join(rootDir, relPath);
    let code;

    try {
      code = fs.readFileSync(absPath, "utf-8");
    } catch {
      skippedFiles += 1;
      continue;
    }

    let ast;
    try {
      ast = parse(code, PARSER_OPTIONS);
      if (Array.isArray(ast.errors) && ast.errors.length > 0) {
        skippedFiles += 1;
        continue;
      }
    } catch {
      skippedFiles += 1;
      continue;
    }

    const typeAndJsxUsed = new Set();
    const candidateImports = [];

    try {
      traverse(ast, {
        TSTypeReference(astPath) {
          const name = getRootIdentifierName(astPath.node.typeName);
          if (name) typeAndJsxUsed.add(name);
        },
        TSQualifiedName(astPath) {
          const name = getRootIdentifierName(astPath.node.left);
          if (name) typeAndJsxUsed.add(name);
        },
        TSTypeQuery(astPath) {
          const name = getRootIdentifierName(astPath.node.exprName);
          if (name) typeAndJsxUsed.add(name);
        },
        TSExpressionWithTypeArguments(astPath) {
          const name = getRootIdentifierName(astPath.node.expression);
          if (name) typeAndJsxUsed.add(name);
        },
        JSXOpeningElement(astPath) {
          const name = getRootIdentifierName(astPath.node.name);
          if (name && /^[A-Z_$]/.test(name)) {
            typeAndJsxUsed.add(name);
          }
        },
        ImportDeclaration(astPath) {
          if (astPath.node.importKind === "type") return;
          if (!astPath.node.specifiers || astPath.node.specifiers.length === 0) {
            return;
          }

          for (const spec of astPath.node.specifiers) {
            if (spec.importKind === "type") continue;
            const localName = spec.local && spec.local.name;
            if (!localName) continue;
            const binding = astPath.scope.getBinding(localName);
            candidateImports.push({ localName, binding });
          }
        },
      });
    } catch {
      skippedFiles += 1;
      continue;
    }

    const unused = [];
    for (const { localName, binding } of candidateImports) {
      const isReferencedInCode =
        binding &&
        (binding.referenced ||
          (Array.isArray(binding.referencePaths) &&
            binding.referencePaths.length > 0));

      if (!isReferencedInCode && !typeAndJsxUsed.has(localName)) {
        unused.push(localName);
      }
    }

    if (unused.length > 0) {
      results.push({
        file: normalizedRelPath,
        unusedImports: unused,
      });
    }
  }

  if (stats && typeof stats === "object") {
    stats.skippedFiles = skippedFiles;
  }

  return results;
};

module.exports = getUnusedImports;
