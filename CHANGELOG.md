# Changelog

## Unreleased

- Replace preloaded browser demo with an honest local-file workspace that opens, searches, edits and downloads user-selected text files.
- Add guided desktop onboarding, read-only planning shortcut, visible unsaved-file warning, run summaries and direct diff review.
- Preserve newer disk/editor changes during workspace refresh and project switches; improve cancellation and approval feedback.
- Update Vite and compatible transitive dependencies to resolve identified development-tool advisories.

- Preserve literal text in AI edits and reject ambiguous replacements.
- Recheck reviewed file changes and undo snapshots so newer edits are not silently discarded.
- Refuse implicit file replacement by rename, and limit automated deletion to existing UTF-8 text files.
- Add release integrity checks, SHA-256 manifests and explicit signature status; unsigned tagged builds are prereleases.
- Add contribution templates and grouped dependency-update review.

## v0.2.1 (source version; not yet released)

- Add publisher identity and a two-stage optional SignPath signing workflow.
- Document the live browser demo, signing setup and Windows release workflow.

## [v0.2.0](https://github.com/nur12islam/DARKI-Code-Studio/releases/tag/v0.2.0) — 2026-12-08

- Introduce the Obsidian workspace interface with integrated editor, agent, approvals, Git, preview, and terminal.
- Harden project path handling, Git operations, IPC, previews and workspace trust.
- Add automated Windows build, lint and tests.
