# Help test DARKI Code Studio

DARKI Code Studio is an early-stage open-source coding workspace focused on understandable, reviewed changes. This is an invitation to test real workflows, not a request for stars or endorsements.

**[Open the browser beta](https://dot-release-and-workspace-re.darki-code-studio.pages.dev/)** (see [draft PR #1](https://github.com/nur12islam/DARKI-Code-Studio/pull/1) for the deployed commit and test evidence). No install required. The production site and published Windows v0.2.0 installer are separate; the beta is not a stable release.

## 1. Five-minute browser test (no account or key)

- Open the beta on your phone or desktop. Does Explorer / Editor / AI Coding / GitHub navigation make sense?
- Choose Files and open a disposable .txt or .js file. Edit one line, download a copy, and verify the original is unchanged.
- In GitHub, enter `nur12islam/DARKI-Code-Studio` with the Branch and token fields empty. Open README.md or package.json. Confirm the default branch is read-only.
- If GitHub reports a request limit, wait until the indicated time; local editing still works. Do not repeatedly retry or change accounts just to bypass a limit. Report any confusing or inaccessible interface, slow interaction, or unexpected error.

## 2. A real AI proposal (optional)

- Use only a disposable file without credentials or private code. Open AI Coding, choose Connect OpenRouter, and authorize in OpenRouter's own tab. Return with the authorization code in the app and choose Complete connection. Alternatively use a limited key you already control.
- Check your provider's cost and expiry before authorizing. The default model is `openrouter/free`; free-model availability and rate limits can vary. Do not enable paid models for a test unless you choose to.
- Create a disposable README containing `Status: Pending`, open it in Editor and select Send selected file. Ask: "Change only Status: Pending to Status: Verified. Keep all other content identical."
- Review the proposed edit; reject changes outside the request. Apply to editor, then download the edited copy. Confirm the original remains untouched.
- Clear the key and revoke temporary credentials after testing. Never share a key, code, private file or raw provider response containing personal information.

## 3. Optional GitHub commit test

- Use your own disposable repository with a non-default branch named `smoke/code-studio` and an existing README.md containing `Status: Pending`. Leave the default branch unchanged.
- Create a short-lived fine-grained GitHub token for only that repository, Contents read/write. Paste it only into the app's GitHub panel; do not include it in feedback.
- Open the repository and test branch, select README.md, repeat the AI edit above, apply to editor, then choose Review commit. Compare original and edited text. Enter a message and explicitly confirm Commit to review branch.
- Verify the linked commit in GitHub and that the default branch still has its original contents. Report the commit link only if you are comfortable sharing it.
- Disconnect & clear token; revoke the test token in GitHub. Never test writes on an important project.

## 4. Windows testers

The [draft branch Windows CI artifact](https://github.com/nur12islam/DARKI-Code-Studio/actions/runs/51812975957) is unsigned and for evaluation, not a release. Check hashes and signature status where provided. Do not disable SmartScreen or Smart App Control to install or run it. If your device blocks it, report that and use the browser test instead. If permitted by your normal device policy, test on a disposable project: open, ask for a small edit, review it, decline an unrelated write, apply an approved edit, and verify no excluded files change; then uninstall normally.

## Report useful feedback

[Open a GitHub issue](https://github.com/nur12islam/DARKI-Code-Studio/issues/new) (or share feedback directly with the maintainer). Include only non-sensitive information:

- Browser/OS, device, and beta URL or build version
- Task attempted; expected result; actual result; pass/fail/not tested
- What would have made the task easier?
- Reproduction steps and a redacted screenshot if useful
- Whether you would use it again, and why

Don't share credentials, private code, account details, or private repository links. Use the [security policy](../SECURITY.md) for security concerns.

## Maintainer release gates

- [x] Branch CI at a3fc6cd: 20 automated tests, lint, audits and Windows packaging passed.
- [x] Browser preview: real public repository read and syntax highlighting checked in a desktop browser.
- [ ] Actual provider inference, reviewed branch commit and mobile-device usability verified by a human.
- [ ] Clean Windows install / launch / uninstall without weakening system protections.
- [ ] Review reproducible beta feedback and resolve release-blocking bugs.
- [ ] Publish a verified release only after the maintainer approves; label unsigned artifacts accurately.
- [ ] Record authentic external feedback/contributors/usage over time before reapplying for Foundation signing. No fabricated metrics or incentives for positive reviews.

A successful internal smoke test is not independent adoption. Record actual outcomes; don't claim users, downloads, or approvals that have not been verified.
