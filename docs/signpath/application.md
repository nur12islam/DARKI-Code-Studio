# SignPath Foundation application — prepared answers

Reference copy for <https://signpath.org/apply>. Do not invent coverage, users or
download numbers. Personal fields (legal name, monitored email) are entered only
by the maintainer.

## Project fields

| Field | Value |
| --- | --- |
| Project Name | DARKI Code Studio |
| Repository URL | https://github.com/nur12islam/DARKI-Code-Studio |
| Homepage URL | https://cs.darki.online |
| Download URL | https://github.com/nur12islam/DARKI-Code-Studio/releases |
| Category | **Developer Tools** |
| Maintainer Type | **Individual maintainer(s)** |
| Company Name | *(leave blank — not a registered company)* |

The project has a public v0.2.0 Windows release. SignPath integration is
prepared, but the project has not yet been accepted and no SignPath-signed
installer has been published.

## Tagline

An open-source Windows AI coding workspace with visible, approval-gated agent actions.

## Description

DARKI Code Studio is an open-source Windows desktop workspace, maintained by
DARKI (N.I), that brings an AI coding agent into a developer's real project. The
agent can inspect files, propose exact diffs, run checks and help publish to
GitHub, with its actions surfaced through reviewable diffs and approval prompts.
Protected repository paths and secret files stay blocked even in auto-edit mode,
and credentials are protected with OS-level encryption. The project is
MIT-licensed and built for developers who want practical AI assistance without
giving up control of their code.

## Reputation

DARKI Code Studio is a newly released, independently maintained open-source
project, so it does not yet have press coverage or large download numbers. The
trust case is transparency and reproducible builds:

- Complete MIT-licensed source and history: <https://github.com/nur12islam/DARKI-Code-Studio>
- The current draft release pipeline runs lint, unit tests, production build
  and Windows packaging in GitHub Actions: <https://github.com/nur12islam/DARKI-Code-Studio/actions>
- Public release downloads (new CI artifacts include SHA-256 manifests): <https://github.com/nur12islam/DARKI-Code-Studio/releases>
- Security model and code-signing policy: <https://github.com/nur12islam/DARKI-Code-Studio/blob/main/docs/CODE_SIGNING.md>
- Project homepage (the improved browser workspace is in a draft pull request): <https://cs.darki.online>

## Maintainer type

Individual maintainer(s).

## Build system

**GitHub Actions** (dropdown value). Builds run from source on every push and
tag: `npm ci`, ESLint, unit tests, production build, then electron-builder
packages the NSIS installer. Tagged builds publish to GitHub Releases. Signing
details:
<https://github.com/nur12islam/DARKI-Code-Studio/blob/main/docs/CODE_SIGNING.md>

## Primary discovery channel

**AI / LLM tools** (dropdown value).

Exact source (optional field):

> AI coding assistant research into open-source Windows code signing.

## Consent checkboxes

- Agree to the SignPath Foundation Code of Conduct and understand that
  certificates are issued in SignPath Foundation's name.
- Agree to allow SignPath to store and process personal data.

## Remaining personal fields

- First name — maintainer's legal first name.
- Last name — maintainer's legal last name.
- Email — a mailbox the maintainer actually monitors (not the GitHub noreply
  address used on commits).
