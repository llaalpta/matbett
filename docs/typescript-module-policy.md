# TypeScript Module Policy

## Scope

This document defines how MatBett TypeScript projects choose module resolution.
It exists to keep development, build output, and runtime behavior aligned.

## Node ESM Packages

The following projects compile TypeScript to JavaScript that is imported or
executed directly by Node.js:

- `packages/shared`
- `packages/api`
- `apps/backend`

These projects must extend `tsconfig.node-esm.json`.

Rules:

- Use `module: "NodeNext"` and `moduleResolution: "NodeNext"`.
- Keep package-level `"type": "module"`.
- Use `.js` extensions in relative TypeScript imports that point to emitted
  JavaScript files.
- Do not use TypeScript-only path aliases in code that is emitted and executed
  by Node.js, unless a production runtime resolver or bundler is introduced.
- Verify production startup with `pnpm --filter backend start` after
  `pnpm build`.

Reasoning:

- Node ESM does not resolve extensionless relative imports such as
  `./context`.
- Node does not read `tsconfig.json` path aliases at runtime.
- `moduleResolution: "bundler"` can hide issues that only appear when running
  `node dist/...`.
- `NodeNext` makes TypeScript validate the same module contract that Node will
  use at runtime.

## Frontend

`apps/frontend` is a Next.js application and keeps `moduleResolution:
"bundler"`.

Reasoning:

- Next.js owns module bundling and route compilation.
- The frontend can keep the `@/*` alias because it is consumed by the Next
  toolchain, not by Node running emitted files directly.

## Runtime Check

When changing module settings, imports, package exports, or backend startup,
run:

```bash
pnpm clean
pnpm build
pnpm --filter backend start
```

Then verify:

```bash
curl http://localhost:3001/health
```

The expected response is:

```json
{ "ok": true }
```
