# DARKI Code Studio

[![Windows build](https://github.com/nur12islam/DARKI-Code-Studio/actions/workflows/windows-build.yml/badge.svg)](https://github.com/nur12islam/DARKI-Code-Studio/actions/workflows/windows-build.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A Windows-first desktop AI coding workspace built with Electron, React, TypeScript, Vite, Monaco Editor, Zustand, simple-git and Google Gemini (`gemini-3.8-flash` by default, with optional OpenRouter). Published by **DARKI (N.I)**.

v0.2 rebuilds the entire interface on a cohesive "Obsidian" design system: activity bar, workspace explorer, command palette, agent chat with approval cards, source control, GitHub panel, Monaco editor, terminal and a live preview — all wired to a single zustand store. The architecture notes live in [`docs/REDESIGN.md`](docs/REDESIGN.md).

![DARKI Code Studio](docs/screenshots/demo.png)

**[Download releases](https://github.com/nur12islam/DARKI-Code-Studio/releases)** · **[Try the current browser beta](https://dot-release-and-workspace-re.darki-code-studio.pages.dev/)** · **[Report a bug](https://github.com/nur12islam/DARKI-Code-Studio/issues/new/choose)**

**Release status:** The current published Windows release is [v0.2.0](https://github.com/nur12islam/DARKI-Code-Studio/releases/tag/v0.2.0). The new features below are in [draft PR #1](https://github.com/nur12islam/DARKI-Code-Studio/pull/1), not a stable release. The browser beta is separate from the production domain. The Foundation has not issued a certificate. Do not disable Windows protections to install unsigned builds.

**Try it without installing:** [Beta test guide and feedback checklist](docs/BETA_TESTING.md). A real task is more useful than a star.

The browser workspace opens files you explicitly select and allows you to edit and download a local copy. The browser also supports OpenRouter AI explanations and reviewed single-file proposals, GitHub repository browsing and explicit reviewed commits on non-default branches. Native Git, autonomous tool execution, direct Gemini credentials, and shell commands remain in the desktop application. This project is early-stage; verify a release's signature and test with a disposable project before opening important code.

## Development branch capabilities

- **Desktop shell** — secure Electron window: context isolation, no renderer Node, typed preload IPC bridge (`window.studio`).
- **Task brief** — optional persistent goal, boundaries and acceptance checks per chat, included with each new AI request.
- **Workspace** — open folder / recent projects / new project scaffolds (React + Vite, static site, Node script, blank), hierarchical explorer with create/rename/delete and live filtering, project-wide text search with jump-to-line.
- **Editor** — Monaco with multi-tab editing, dirty markers, Ctrl+S save, breadcrumbs, current model and Ln/Col status, per-language theming.
- **Agent chat** — streamed Gemini/OpenRouter responses, function/tool calls with visible timeline results (list/read/write/delete/command/git), multi-chat sessions per project persisted locally, token usage readout, code blocks with Copy and "Apply to file" (overwrite-aware) actions.
- **Approvals** — Allow/Deny cards for every write/delete/command/commit/push/branch/pull/PR action, approval modes (always ask / auto-edit / read-only), three-minute timeout, exact diffs before any change.
- **Git & GitHub** — live status (branch, ahead/behind, changed files), unified diff viewer, suggested commit messages, commit and push, pull, branch create/switch, token-based GitHub identity check, repository list, clone, create and pull requests.
- **Preview** — sandboxed static preview of the project, plus managed dev-server lifecycle with viewport presets and server logs.
- **Terminal & logs** — PowerShell terminal with quick commands and process exit codes, plus a scrollable activity log feed.
- **Command palette** — Ctrl+K for files and commands; `>` for commands only.
- **Settings** — providers & model discovery, agent behaviour (fallbacks, temperature, approval mode), editor preferences, Git & GitHub token management and an About section with security notes.
- **Security** — encrypted credential storage via Electron safeStorage (plaintext storage refused), path/traversal/symlink validation, secret-file checks before AI commits, prompt-injection hardening guidance, no secrets ever returned to the renderer.

## Browser workspace

Open the [current browser beta](https://dot-release-and-workspace-re.darki-code-studio.pages.dev/) to choose a real local project folder. The production site at https://cs.darki.online still serves its previous deployment. Browse and search supported text filenames, read or edit a selected file, and download an edited copy. Files stay in the browser unless you explicitly attach one to an AI request or commit to GitHub. OpenRouter authorization uses PKCE with short-lived user-controlled credentials held only in memory. A repository-scoped fine-grained GitHub token is optional for private reading and required for reviewed writes. No demo responses, hidden uploads, or automatic commits. The original files are not modified.

The native desktop app is required for multi-step tool-using AI agents, native Git, terminals and preview servers.

Build the lightweight browser workspace with npm run build:web, then npx vite preview.

### Deploying to Cloudflare Pages

The browser workspace runs on the Cloudflare Pages project `darki-code-studio` with the custom domain **https://cs.darki.online**. Redeploy with:

```bash
npm run build:web
npx wrangler pages deploy dist --project-name darki-code-studio --branch main
```

`wrangler login` is required once. To let Cloudflare build from GitHub instead, connect the repository in the Pages dashboard and use these settings:

- **Framework preset**: Vite (or set manually — see below)
- **Build command**: `npm run build:web`
- **Build output directory**: `dist`
- **Node version**: 22 or newer (set `NODE_VERSION=22` in the Pages environment variables)
- **Optional but recommended**: `ELECTRON_SKIP_BINARY_DOWNLOAD=1` — the Pages build only needs the renderer bundle, so this skips Electron's ~100 MB binary download

`vite.config.ts` uses a relative `base`, so `dist/` also works from any subpath or preview URL.

## Requirements

- Windows 10/11 (desktop app)
- Node.js 22 LTS or newer
- Git for Windows
- Google Gemini API key (recommended/default provider)
- Optional: OpenRouter API key, GitHub Personal Access Token

## Run from source (desktop)

```bash
git clone https://github.com/nur12islam/DARKI-Code-Studio.git
cd DARKI-Code-Studio
npm ci
npm run lint
npm test
npm run dev
```

## Build a Windows installer

```bash
npm run build      # type-checks renderer + electron, bundles dist/ and dist-electron/
npm run dist       # electron-builder NSIS target -> release/
```

The NSIS installer is written to `release/` (assisted installer, lets you choose the install directory).

Pushing a `v*` tag (for example `git tag v0.2.1 && git push origin v0.2.1`) runs the `Windows build` workflow, which lints, tests, builds, packages the NSIS installer and publishes it to a GitHub Release.

### Code signing policy

The release workflow supports signing through [SignPath.io](https://signpath.io) with a certificate from the [SignPath Foundation](https://signpath.org), once the project is approved and configured. The workflow signs the app executable first, rebuilds the installer around it, then signs the installer — a signed installer containing an unsigned executable would still be blocked.

If approved and correctly signed in the future, Windows will show **SignPath Foundation** as the Authenticode publisher because the Foundation owns the free open-source certificate. The app itself is published by **DARKI (N.I)**, which is used in the installer metadata, copyright and About screen.

Signing is enabled for tagged builds once the repository settings in [`docs/CODE_SIGNING.md`](docs/CODE_SIGNING.md) are configured. The improved pipeline publishes a tagged build as stable only when the installer has a valid signature and the tag is not a prerelease. Every newly published installer includes an SHA-256 manifest and a signature-status file; older releases may not have these. Unsigned builds may be blocked and are for evaluation only.

Privacy: Read the [privacy policy](PRIVACY.md) before connecting an external AI provider. The app sends request context to the selected provider. Optional model fallback is disabled by default.

### Uninstall

Use Windows Settings → Apps → Installed apps → DARKI Code Studio → Uninstall. Your source projects are stored separately. See the privacy policy for optional local-data cleanup.

### Smart App Control

Windows 11 Smart App Control in enforcement mode blocks unsigned installers and executables, and has no per-app allow list. Use a signed release, or use the browser workspace. See [`docs/CODE_SIGNING.md`](docs/CODE_SIGNING.md) for verification commands and details.

## Build the web version

```bash
npm run build:web
npx vite preview   # local preview of dist/
```

For the hosted demo, see **Deploying to Cloudflare Pages** above.

`vite.config.ts` uses a relative `base`, so `dist/` can be served from any subpath.

## Configure credentials

1. Open **Settings → Providers** and save your Gemini (or OpenRouter) key; supported models are discovered automatically.
2. Optional **Settings → Git & GitHub**: save a personal access token to enable GitHub actions.
3. Pick a model in the top bar and start chatting.

Keys are encrypted with the OS credential store and are never returned to the renderer (only a `••••last4` hint). If OS encryption is unavailable, the app refuses to store credentials.

## Safety

- Every agent write, delete, command, commit, push, branch switch, pull and PR request requires explicit approval by default; requests time out as denied. Command approvals use a native OS dialog (`dialog.showMessageBox`) so the renderer cannot spoof command execution.
- Review exact diffs and commands before approving. Approved commands can modify files or access the network.
- AI write tools block `.git/`, `.github/`, and common secret file patterns such as `.env` and private keys, and `simple-git` disables `core.fsmonitor` and repository hooks.
- Starting a project's `package.json` dev server requires explicit Workspace Trust confirmation via a native dialog.
- Main process owns the active project root; path validation blocks parent traversal and symlinks during project and preview operations, and the static preview server enforces `Host` validation without wildcard CORS.
- Never commit API keys, tokens, or private keys.

## Known limitations

Early-stage software: preview console capture, full clone/pull conflict handling, undo history across restarts and full Electron E2E tests are still open. The browser workspace uses OpenRouter for explicitly requested AI coding and GitHub API for repository operations; it cannot execute native commands or run the desktop agent loop.

## License

Licensed under the [MIT License](LICENSE). See [Contributing](CONTRIBUTING.md), [Security policy](SECURITY.md) and [Changelog](CHANGELOG.md).
