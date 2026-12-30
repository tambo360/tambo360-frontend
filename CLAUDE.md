# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The project's commands, architecture, offline-first rules, and domain gotchas live in `AGENTS.md` (single source of truth, kept up to date). Import it:

@AGENTS.md

## Quick reference

- Package manager is **pnpm**; dev/build force `--webpack`. There is no test runner — verify with `pnpm lint`, `npx tsc --noEmit` (must stay clean), and `pnpm build` (which does NOT fail on TS/ESLint errors).
- Commits must follow conventional format (`feat(scope): ...`), enforced by commitlint via Husky.
- The `README.md` is the unmodified create-next-app template; ignore it.
