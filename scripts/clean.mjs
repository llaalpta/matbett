import { rmSync } from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const targets = process.argv.slice(2);

if (targets.length === 0) {
  console.error("Usage: node scripts/clean.mjs <path> [path...]");
  process.exit(1);
}

for (const target of targets) {
  const resolvedTarget = path.resolve(cwd, target);

  rmSync(resolvedTarget, {
    force: true,
    recursive: true,
  });
}
