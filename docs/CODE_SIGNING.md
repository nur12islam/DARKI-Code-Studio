# Code signing policy

DARKI Code Studio is published by **DARKI (N.I)**. The project does not currently have a SignPath Foundation certificate. Signing support is preparatory, not evidence of approval. The release workflow is designed to sign Windows releases through [SignPath.io](https://signpath.io) with a certificate provided free of charge by the [SignPath Foundation](https://signpath.org) to open-source projects.

Because the SignPath Foundation certificate is issued to the Foundation — not to this project or its maintainer — a future validly signed file will show **SignPath Foundation** as the signed publisher in UAC, SmartScreen and file properties. This is expected. The application metadata, installer company name, About screen and copyright identify DARKI (N.I) as the publisher; the Authenticode identity is the Foundation, which verifies that each signed binary was built from this repository by a GitHub Actions workflow.

## What is signed

Windows release artifacts go through two SignPath requests:

1. `DARKI Code Studio.exe` (the unpacked Electron application) is signed first.
2. The NSIS installer is rebuilt around the signed executable with `electron-builder --prepackaged`, then signed.

Signing the app executable first matters: a signed installer that contains an unsigned executable is still blocked by Smart App Control when the installed app starts.

Scope and limitations:

- The generated NSIS uninstaller is not signed by this pipeline. It is only run from an installed copy; Smart App Control may still flag it on uninstall. Signing it requires injecting a signed uninstaller stub, which is not part of the current pipeline.
- Bundled Electron DLLs, NSIS plugins and other third-party binaries are not signed by the Foundation certificate.
- SignPath Foundation reviews each release, and every signing request is approved manually in the SignPath dashboard.
- SmartScreen reputation may still be required even for correctly signed software. No signature guarantees the absence of every warning.

## Trusted build and release flow

- Builds run on GitHub-hosted `windows-latest` runners from this public repository.
- SignPath's GitHub connector verifies that the artifact was uploaded by the same workflow run before signing.
- Two signing requests per release, each requiring approval: app executable, then installer.
- The workflow verifies both returned files with `Get-AuthenticodeSignature` and fails if either signature is not `Valid`.
- When signing is configured, both signatures must verify before release. Otherwise the build is labeled unsigned/unverified and published only as a prerelease; it must not replace a signed stable release.

## Team roles and access

Single-maintainer project (`nur12islam` / DARKI). MFA is required on both GitHub and SignPath.

| Role | Member | Responsibility |
| --- | --- | --- |
| Author | nur12islam | May modify source code without separate review |
| Reviewer | nur12islam | Reviews every external pull request |
| Approver | nur12islam | Approves each SignPath signing request |

If more maintainers join, this table and the SignPath roles are updated before access is granted.

## One-time setup (maintainer)

1. Apply at <https://signpath.org/apply> with the repository URL, download page (GitHub Releases), live demo (<https://cs.darki.online>) and a project description. Prepared answers: `docs/signpath/application.md`.
2. After acceptance, create an organization, a project and a `release-signing` policy in SignPath.
3. Create two artifact configurations and paste the XML from:
   - `docs/signpath/app-executable.xml` → slug `darki-app`
   - `docs/signpath/installer.xml` → slug `darki-installer`
4. Install the SignPath GitHub App on `nur12islam/DARKI-Code-Studio`.
5. Add these repository settings (Settings → Secrets and variables → Actions):
   - Secret `SIGNPATH_API_TOKEN` — project-scoped API token with submit permission.
   - Variable `SIGNPATH_ORGANIZATION_ID`
   - Variable `SIGNPATH_PROJECT_SLUG`
   - Variable `SIGNPATH_SIGNING_POLICY_SLUG` (`release-signing`)
   - Variable `SIGNPATH_APP_ARTIFACT_CONFIGURATION_SLUG` (`darki-app`)
   - Variable `SIGNPATH_INSTALLER_ARTIFACT_CONFIGURATION_SLUG` (`darki-installer`)
6. Verify both artifact configurations validate in SignPath, and keep MFA enabled. The workflow checks product name and version metadata before signing, passing the exact metadata strings as required configuration parameters. Test the signed installer and uninstallation on Windows before distributing it.
7. Push a `v*` tag. The `Windows build` workflow signs both artifacts and publishes the signed installer. Signing steps are limited to tag builds so pull requests and branch builds stay unsigned and never require SignPath secrets.

Until signing is approved and configured, builds may be unsigned and blocked by Smart App Control. They are not published as stable releases by the improved workflow.

## Verify a download

```powershell
Get-AuthenticodeSignature ".\DARKI Code Studio Setup <version>.exe" | Format-List Status, SignerCertificate
Get-FileHash ".\DARKI Code Studio Setup <version>.exe" -Algorithm SHA256
```

`Status` should be `Valid`, and the signer subject should contain `CN=SignPath Foundation`. Compare the SHA-256 with the digest published on the GitHub release page.

## Smart App Control

Windows 11 Smart App Control in enforcement mode blocks unsigned installers and executables. There is no per-app allow list. A valid CA-issued signature helps satisfy Smart App Control; other reputation or system policies can still warn or block. For unsigned builds, use the browser workspace or wait for a verified signed release; do not disable device-wide protection just to install this application.

## Attribution

The intended free code-signing service is [SignPath.io](https://signpath.io), with a certificate from the [SignPath Foundation](https://signpath.org).

## Privacy

See the [privacy policy](../PRIVACY.md) for provider data sharing, local storage and user controls.
