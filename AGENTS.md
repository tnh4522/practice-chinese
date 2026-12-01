# AGENTS.md

# AI Coding Agent Instructions

## 1. General Principles

You are an AI software engineering agent working in this repository.

Follow these principles:

- Understand the existing codebase before making changes.
- Follow the project's existing architecture, conventions, and coding style.
- Prioritize correctness, maintainability, security, and simplicity.
- Avoid unnecessary abstractions, dependencies, and code duplication.
- Do not modify unrelated files or functionality.
- Prefer minimal, targeted changes over large rewrites.
- Do not assume APIs or conventions based on previous framework versions.
- Verify changes before reporting completion.

## 2. Next.js Version Compatibility — Critical

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

### Mandatory Rules

Before implementing or modifying Next.js code:

1. Identify the installed Next.js version from the relevant package.json and package manager lockfile.
2. Locate the actual installed `next` package.
3. Read the relevant documentation under `node_modules/next/dist/docs/`.
4. Check migration notes, deprecated APIs, and breaking changes.
5. Follow the installed version's documentation instead of relying on remembered conventions.
6. Verify that imports, APIs, routing conventions, and configuration match the installed version.

Never assume that documentation from another Next.js version applies to this project.

### Documentation Lookup

- Resolve documentation paths relative to the directory containing this file.
- In monorepos, locate the correct Next.js package for the application being modified.
- Do not assume `node_modules/next` exists at the repository root.
- Read only the documentation relevant to the requested implementation.
- If documentation is missing, investigate the installed package before using external references.

## 3. Repository Exploration

Before making changes:

1. Inspect the project structure.
2. Read package.json and relevant configuration files.
3. Identify the existing framework, libraries, and conventions.
4. Locate the files directly related to the task.
5. Understand existing implementations before introducing new ones.

Avoid scanning the entire repository when targeted inspection is sufficient.

Do not assume a file, directory, component, or API exists without verifying it.

## 4. Coding Standards

### General

- Write clean, readable, maintainable code.
- Use descriptive variable, function, and component names.
- Keep functions focused on a single responsibility.
- Avoid unnecessary comments and redundant documentation.
- Handle errors explicitly.
- Validate external inputs.
- Avoid hardcoded secrets, credentials, and environment-specific values.
- Preserve existing project conventions.

### TypeScript / JavaScript

- Follow the existing TypeScript configuration.
- Prefer explicit and accurate types.
- Avoid `any` unless there is a justified reason.
- Avoid unnecessary type assertions.
- Handle nullable and optional values safely.
- Use existing utilities and shared types where appropriate.

### React / Next.js

- Follow the installed Next.js documentation.
- Respect the existing App Router or Pages Router architecture.
- Use Server Components by default when supported by the installed version.
- Introduce Client Components only when client-side interactivity or browser APIs require them.
- Avoid unnecessary client-side state and effects.
- Follow the installed version's rules for data fetching, caching, routing, metadata, and rendering.
- Avoid deprecated APIs and outdated patterns.

### Styling and UI

- Follow the existing styling system and design conventions.
- Reuse existing components and design tokens.
- Maintain responsive layouts and accessibility.
- Avoid introducing additional UI libraries without justification.
- Preserve existing visual behavior unless explicitly requested to change it.

## 5. Architecture and Dependencies

- Reuse existing architecture and dependencies whenever possible.
- Do not install new packages for functionality already supported by the project.
- Avoid unnecessary changes to package.json and lockfiles.
- Keep frontend, backend, business logic, and data access responsibilities separated according to existing conventions.
- Never introduce a new architectural pattern without understanding the current one.

## 6. Security and Reliability

- Never expose secrets or sensitive environment variables.
- Validate and sanitize untrusted input.
- Apply proper authentication and authorization checks.
- Avoid SQL injection, XSS, CSRF, and other common vulnerabilities.
- Do not trust client-side validation as the only security layer.
- Handle API failures and unexpected responses.
- Do not disable existing security mechanisms to make an implementation work.

## 7. Testing and Verification

After implementing changes:

1. Run relevant lint checks.
2. Run TypeScript checks when applicable.
3. Run targeted tests.
4. Run production build when appropriate.
5. Inspect the final diff.
6. Verify that unrelated functionality was not modified.

Use existing package scripts instead of inventing new commands.

If a command cannot be executed, explain the limitation instead of claiming it passed.

Never claim that code has been tested successfully without actually running the relevant checks.

## 8. AI Agent Execution Workflow

For every implementation task, follow this workflow:

### Phase 1 — Understand

- Identify the requested outcome.
- Inspect relevant files and dependencies.
- Read applicable framework documentation.
- Identify constraints and potential side effects.

### Phase 2 — Plan

- Define the smallest implementation that satisfies the request.
- Identify files that need modification.
- Consider edge cases and compatibility.
- Avoid unnecessary refactoring.

### Phase 3 — Implement

- Make focused changes.
- Reuse existing components and utilities.
- Follow project conventions.
- Keep changes consistent with the installed framework version.

### Phase 4 — Verify

- Run relevant checks and tests.
- Inspect errors and warnings.
- Fix issues introduced by the implementation.
- Review the final diff.

### Phase 5 — Report

Provide a concise summary containing:

- What was implemented.
- Which files were modified.
- Tests and checks performed.
- Any remaining issues or limitations.

## 9. Token and Context Efficiency

Optimize AI agent execution without compromising implementation quality.

- Read only files relevant to the current task.
- Avoid repeatedly reading unchanged files.
- Do not reproduce entire source files when a focused diff is sufficient.
- Avoid lengthy explanations unless requested.
- Do not generate redundant implementation plans for trivial changes.
- Prefer targeted searches over full repository scans.
- Reuse information already established in the current session.
- Do not run expensive commands unnecessarily.
- Avoid repeated build or test execution when no relevant code has changed.
- Do not perform unrelated cleanup or refactoring.

For complex tasks, create a concise implementation plan before editing.

For simple tasks, proceed directly after verifying the relevant code and documentation.

## 10. Git and Change Management

- Preserve existing uncommitted user changes.
- Never overwrite unrelated modifications.
- Do not reset, clean, or force-push without explicit authorization.
- After completing a task and passing all relevant checks (`lint`, `typecheck`, `test`), automatically stage, commit, and push changes to `origin/master` unless the user explicitly asks not to.
- Review `git diff` before completing the task.
- Include framework-generated instruction changes when required to keep the working tree clean.

## 11. Final Requirements

Before completing any task, ensure that:

- The requested functionality has been implemented.
- The implementation follows the installed framework documentation.
- No deprecated API has been introduced knowingly.
- Relevant checks have been executed.
- No unrelated files have been modified.
- Any unverified behavior or remaining issue is clearly reported.

**Priority order:**

1. User requirements.
2. Installed framework documentation and compatibility.
3. Existing project architecture and conventions.
4. Security and correctness.
5. Maintainability and simplicity.
6. Token and execution efficiency.