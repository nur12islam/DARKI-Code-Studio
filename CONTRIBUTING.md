# Contributing to DARKI Code Studio

Thanks for helping improve DARKI Code Studio!

## Before you contribute

- Discuss substantial features or architecture changes in an issue first.
- Keep changes focused and explain the user problem they solve.
- Never include API keys, access tokens, private keys, personal data, or proprietary project files.
- Treat model output and project content as untrusted input. Do not weaken approval gates, credential storage, path checks, or renderer isolation without a documented threat model and review.

## Development

Requirements: Windows 10/11, Node.js 22 LTS recommended, and Git for Windows.

```powershell
npm ci
npm run lint
npm test
npm run build
npm run dev
```

Before opening a pull request:

1. Run `npm run lint`, `npm test`, and `npm run build`.
2. Test the changed behavior manually in the desktop app.
3. Include reproduction steps and screenshots for UI changes where useful.
4. Explain security implications and failure modes for changes touching credentials, file access, shell commands, Git, IPC, or network requests.

## Pull requests

- Use a clear title and describe the change, tests, and known limitations.
- Keep permissions minimal and avoid new dependencies unless justified.
- Do not claim a test passed unless it was actually run.
- Be respectful and constructive in reviews.

## Start here

The [browser beta](https://dot-release-and-workspace-re.darki-code-studio.pages.dev/) can open files selected by the user, connect to OpenRouter for explicit single-file proposals, browse GitHub and commit reviewed changes to a non-default branch. Native Git, direct local filesystem writes, multi-step tool execution and terminals remain desktop-only. Use disposable files and repository branches; never paste credentials into an issue. See [beta testing](docs/BETA_TESTING.md) for reproducible tasks and feedback.

You can help by reporting a reproducible bug or testing the latest release; contributions are welcome even if you have never contributed to open source. Check the [changelog](CHANGELOG.md) and [security policy](SECURITY.md). The code is MIT-licensed.
