# Privacy Policy

**Project:** MD-AutoPersianWrite  
**Last reviewed:** 2026-12-10  
**Scope:** Desktop Electron application and browser/PWA version.

MD-AutoPersianWrite is primarily a local Markdown editor. This policy explains the network connections visible in the current application source and the choices that cause document data to leave the device.

## Local documents and settings

- Files opened from the local file system are read and saved at the paths selected by the user.
- The desktop application does not send local document contents to a project-operated application server.
- The update reminder stores version and reminder timestamps in browser local storage. It does not store document contents there.
- Local documents remain in the storage location selected by the user unless the user explicitly chooses a cloud provider or another external destination.

## Optional Google Drive integration

Google Drive is an optional cloud workspace provider.

- The user explicitly initiates the Google Drive connection and completes Google's OAuth consent flow.
- The application obtains an access token from Google Identity Services and keeps the current token in application memory for the active session.
- When the user browses or changes a Google Drive workspace, the application sends the corresponding list, read, create, copy, move, rename, update, or delete requests directly to Google Drive APIs.
- Document data sent to Google Drive is sent to Google's service, not to a project-operated MD-AutoPersianWrite server.
- Google account data and files are subject to Google's own terms and privacy policy: https://policies.google.com/privacy

Disconnecting Google Drive clears the in-memory access token and unregisters the cloud workspace provider for the current application session.

## Automatic update checks

While the application is running, it periodically requests the public GitHub Releases API endpoint:

https://api.github.com/repos/Aparsa40/MD-AutoPersianWrite/releases/latest

This request checks whether a newer stable release exists. It does not include the user's Markdown document contents or Google Drive access token. As with ordinary HTTPS requests, GitHub may receive network and request metadata such as the requester's IP address, time, and user-agent information. GitHub's privacy policy applies: https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement

The current application does not download or install updates silently; the user chooses whether to open the release download link.

## Website and PWA hosting

The browser/PWA version is served through the project's configured hosting provider. Normal web requests to that host may be processed in accordance with the host's privacy and operational logging practices. Vercel's privacy policy is available at https://vercel.com/legal/privacy-policy.

## Analytics and telemetry

The current project source and declared application dependencies do not describe a first-party analytics or telemetry service operated by the project. This statement is limited to the current implementation and will be updated if telemetry or additional data collection is introduced.

## Third-party services

When the user chooses to use an integrated third-party service, that service's own privacy terms apply. The currently documented external services include:

- Google Identity Services and Google Drive.
- GitHub Releases API and GitHub-hosted release downloads.
- The hosting provider used for the browser/PWA deployment.

## Changes to this policy

This policy will be updated when the application's data flows, integrations, or hosting arrangements materially change. The current version is maintained in the public source repository.
