# Privacy policy

DARKI Code Studio is an open-source, bring-your-own-key coding workspace maintained by DARKI (N.I). This policy describes the current source, including the proposed v0.2.1 changes; older builds may behave differently.

## Local data

The desktop app stores settings, project history, chat messages, and optional task briefs on the device. API keys and GitHub tokens saved by the application are encrypted using Electron's OS-backed secure storage. Chat content is not encrypted by that mechanism. Project code stays in the selected local workspace unless a user-initiated feature transfers it. The browser workspace reads only files or folders selected by the user, keeps edits in memory, and downloads a separate copy. It does not send project contents to a hosted editor. Browser OpenRouter keys and GitHub tokens are held only in memory and cleared on disconnect or reload; they are not stored in browser storage. The user may authorize OpenRouter using a short-lived PKCE connection or enter a limited key. A browser cannot offer the same protection as OS-backed desktop credential storage.

## Network services

- **Google Gemini or OpenRouter:** When you connect a provider to discover models or verify a key, or send a chat request, the application contacts that provider. Prompts, chat history, project paths, relevant file contents, tool results, and other context needed for the request may be transmitted. OpenRouter may route requests to its underlying model providers, including fallback models when you enable fallback. In the browser, only the current request and the selected file when you explicitly attach it are sent; an AI response is a proposal, never a command executed automatically. The provider's data use, retention, training and billing terms apply. See [Gemini API terms](https://ai.google.dev/gemini-api/terms), [Google privacy policy](https://policies.google.com/privacy), and [OpenRouter privacy policy](https://openrouter.ai/privacy).
- **GitHub and Git remotes:** Connecting your account or using Git/GitHub network actions sends the required credentials or request data to the service, and authorized pushes transfer commits. In the browser, repository reads use the GitHub REST API, and GitHub receives the revised file and commit message only after an explicit commit to a non-default branch. The browser never automatically commits AI output. See [GitHub privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
- **Commands and project previews:** Approved shell commands and trusted project development servers run code that may access files or the network. Review them and their dependencies first. Previewed project content may itself make network requests.
- **Website hosting:** Cloudflare hosts the browser application and may process ordinary connection and request metadata to operate the website. See [Cloudflare privacy policy](https://www.cloudflare.com/privacypolicy/).

The application does not implement its own background product analytics or a central repository of user code. Third-party services operate under their own policies. Do not send private keys, sensitive personal information or confidential projects to a provider whose terms you have not reviewed.

## Your controls

You can use local file editing without connecting an AI provider. Choose a provider and model explicitly, disable fallback routing in Settings, review tool actions, remove saved keys or tokens through Settings, and delete individual chat histories. Uninstall via Windows Settings > Apps > Installed apps > DARKI Code Studio > Uninstall. Your source projects are separate from the installer; if you also want to remove local settings and chat data, back up anything you need and remove the application's user-data directory after closing the app. Settings shows the settings path.

To report a privacy concern privately, use the contact route in the repository's [security instructions](SECURITY.md), rather than posting credentials or personal data in an issue. [Source repository](https://github.com/nur12islam/DARKI-Code-Studio).
