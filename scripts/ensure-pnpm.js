const userAgent = process.env.npm_config_user_agent || "";

if (!userAgent.includes("pnpm/")) {
  console.error(
    "This repository uses pnpm only. Run dependency commands with pnpm, not npm.",
  );
  process.exit(1);
}
