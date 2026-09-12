import fs from "node:fs";
import path from "node:path";

const targetArg = process.argv[2] ?? "apps/frontend/src";
const root = process.cwd();
const targetPath = path.resolve(root, targetArg);
const supportedExtensions = new Set([".js", ".jsx", ".ts", ".tsx"]);
const ignoredDirectories = new Set([
  ".git",
  ".next",
  ".turbo",
  "dist",
  "build",
  "coverage",
  "node_modules",
]);

const spacingPxToClass = new Map([
  [0, "0"],
  [1, "px"],
  [2, "0.5"],
  [4, "1"],
  [6, "1.5"],
  [8, "2"],
  [10, "2.5"],
  [12, "3"],
  [14, "3.5"],
  [16, "4"],
  [20, "5"],
  [24, "6"],
  [28, "7"],
  [32, "8"],
  [36, "9"],
  [40, "10"],
  [44, "11"],
  [48, "12"],
  [56, "14"],
  [64, "16"],
  [80, "20"],
  [96, "24"],
  [112, "28"],
  [128, "32"],
  [144, "36"],
  [160, "40"],
  [176, "44"],
  [192, "48"],
  [208, "52"],
  [224, "56"],
  [240, "60"],
  [256, "64"],
  [288, "72"],
  [320, "80"],
  [384, "96"],
]);

const spacingUtilities = [
  "basis",
  "gap",
  "gap-x",
  "gap-y",
  "h",
  "inset",
  "inset-x",
  "inset-y",
  "left",
  "m",
  "max-h",
  "max-w",
  "mb",
  "me",
  "min-h",
  "min-w",
  "ml",
  "mr",
  "ms",
  "mt",
  "mx",
  "my",
  "p",
  "pb",
  "pe",
  "pl",
  "pr",
  "ps",
  "pt",
  "px",
  "py",
  "right",
  "size",
  "space-x",
  "space-y",
  "top",
  "translate-x",
  "translate-y",
  "w",
];

const utilityPattern = spacingUtilities
  .sort((a, b) => b.length - a.length)
  .map((utility) => utility.replaceAll("-", "\\-"))
  .join("|");
const classPattern = new RegExp(
  "(?<className>(?:(?:[^\\s\"'`{}:]+):)*(?<negative>-?)(?<utility>" +
    utilityPattern +
    ")-\\[(?<value>\\d+)px\\])",
  "g"
);

const findings = [];

for (const filePath of walk(targetPath)) {
  const source = fs.readFileSync(filePath, "utf8");
  for (const match of source.matchAll(classPattern)) {
    const value = Number(match.groups.value);
    const canonicalValue = spacingPxToClass.get(value);
    if (!canonicalValue) {
      continue;
    }

    const className = match.groups.className;
    const utility = `${match.groups.negative}${match.groups.utility}`;
    const canonicalClass = className.replace(
      `${utility}-[${value}px]`,
      `${utility}-${canonicalValue}`
    );
    const location = getLocation(source, match.index ?? 0);

    findings.push({
      filePath,
      line: location.line,
      column: location.column,
      className,
      canonicalClass,
    });
  }
}

if (findings.length > 0) {
  console.error("Tailwind canonical class issues found:");
  for (const finding of findings) {
    console.error(
      `${path.relative(root, finding.filePath)}:${finding.line}:${finding.column} ` +
        `${finding.className} can be written as ${finding.canonicalClass}`
    );
  }
  process.exit(1);
}

function* walk(currentPath) {
  const stat = fs.statSync(currentPath);

  if (stat.isFile()) {
    if (supportedExtensions.has(path.extname(currentPath))) {
      yield currentPath;
    }
    return;
  }

  for (const entry of fs.readdirSync(currentPath, { withFileTypes: true })) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) {
      continue;
    }
    yield* walk(path.join(currentPath, entry.name));
  }
}

function getLocation(source, index) {
  const before = source.slice(0, index);
  const lines = before.split(/\r\n|\n|\r/);
  return {
    line: lines.length,
    column: lines.at(-1).length + 1,
  };
}
