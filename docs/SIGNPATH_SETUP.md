# SignPath Foundation setup and application checklist

**Repository:** https://github.com/Aparsa40/MD-AutoPersianWrite  
**Application page:** https://signpath.org/apply.html  
**Terms:** https://signpath.org/terms  
**Status:** Repository preparation only; application and acceptance have not been completed.

## 1. Before applying

The repository now contains the core public-facing materials and a Windows CI build path. The following eligibility checks still require maintainer confirmation:

- Confirm that the MIT license applies to all project components and that there is no commercial dual-licensing.
- Review direct and transitive dependency licenses, bundled assets, fonts, icons, installer scripts, and any other redistributed files. The presence of a root LICENSE file does not by itself prove that every bundled component is compatible.
- Confirm that all code and build scripts are maintained by the project team and that no proprietary component is included.
- Confirm the public download page describes the Windows desktop application's functionality and makes the installer freely available.
- Confirm MFA is enabled for every person who can access the GitHub repository or SignPath.
- Confirm the team roles in CODE_SIGNING_POLICY.md match the people who will actually author, review, and approve changes.
- Review the privacy policy against the current implementation and all third-party integrations.

SignPath Foundation makes the final eligibility decision. Repository preparation does not guarantee acceptance.

## 2. Submit the application

Open https://signpath.org/apply.html and provide:

| Field | Value |
| --- | --- |
| Project | MD-AutoPersianWrite |
| Repository | https://github.com/Aparsa40/MD-AutoPersianWrite |
| License | MIT |
| Platform | Windows x64 |
| Distribution | GitHub Releases |
| Download page | https://github.com/Aparsa40/MD-AutoPersianWrite/releases |
| Artifact | NSIS installer: MD-AutoPersianWrite Setup <version>.exe |

Suggested project description:

> MD-AutoPersianWrite is an open-source Persian-first Markdown editor with RTL/LTR document support, live Markdown preview, KaTeX mathematics, Mermaid diagrams, local workspace features, an optional Google Drive workspace provider, and a Windows Electron desktop application. The Windows desktop application is distributed as an x64 NSIS installer through GitHub Releases. Windows release installers are built from this public MIT-licensed repository using GitHub-hosted GitHub Actions runners. The project is preparing an auditable SignPath Foundation signing workflow with manual approval for each release.

Do not state that the project is already accepted or that its installers are already signed.

## 3. After acceptance: create the SignPath project

In the SignPath organization:

1. Create a project named MD-AutoPersianWrite.
2. Set the repository URL to https://github.com/Aparsa40/MD-AutoPersianWrite.
3. Add the predefined GitHub.com Trusted Build System to the organization and link it to this project. GitHub Trusted Build System is required for Open Source Code Signing origin verification.
4. Install the SignPath GitHub App for this repository if required by the SignPath setup or to enable audit-log evaluation.
5. Import signpath/artifact-configuration.xml as the artifact configuration. Use a real Windows installer sample to validate that the installer PE metadata reports:
   - Product name: MD-AutoPersianWrite
   - Product version: the exact version from package.json
6. Keep the artifact configuration's product metadata restrictions enabled. Do not broaden the configuration to sign Electron or other upstream third-party binaries.

Official references:
- GitHub Trusted Build System: https://docs.signpath.io/trusted-build-systems/github
- Artifact configuration: https://docs.signpath.io/artifact-configuration/
- Origin verification: https://docs.signpath.io/origin-verification/

## 4. Configure the release signing policy

Create a release signing policy with the following intent:

- Purpose: Release signing.
- Certificate: SignPath Foundation certificate supplied through the OSS program.
- Trusted build system verification: enabled for the linked GitHub.com Trusted Build System.
- Origin verification: enabled.
- Allowed branch: main.
- Submitter: the SignPath CI/API identity used by GitHub Actions.
- Approver: the maintainer listed under Approvers in CODE_SIGNING_POLICY.md.
- Approval: manual approval required for every signing request.

The workflow waits for SignPath completion. A human approver must review the request and approve it in SignPath; no GitHub workflow step attempts to approve its own request.

## 5. Configure GitHub Actions secrets and variables

In the repository, open **Settings → Secrets and variables → Actions**.

Create this repository secret:

| Secret | Purpose |
| --- | --- |
| SIGNPATH_API_TOKEN | API token for an identity allowed to submit requests under the release signing policy |

Create these repository variables:

| Variable | Purpose |
| --- | --- |
| SIGNPATH_ORGANIZATION_ID | SignPath organization ID |
| SIGNPATH_PROJECT_SLUG | SignPath project slug |
| SIGNPATH_SIGNING_POLICY_SLUG | Release signing policy slug |
| SIGNPATH_ARTIFACT_CONFIGURATION_SLUG | Artifact configuration slug containing the metadata restrictions |

Never put API tokens, passwords, private keys, or certificates in source files, workflow YAML, commits, or release assets.

## 6. Run a release build

After the signing configuration is complete:

1. Merge the reviewed release changes to main.
2. Update package.json and package-lock.json for the new release version.
3. Create a version tag v<version> that points to the exact main commit.
4. Open **Actions → Windows Installer and SignPath → Run workflow**.
5. Select the main branch and enter the exact version from package.json without the leading v.
6. The workflow verifies that the version, installer filename, installer PE ProductName/ProductVersion metadata, and Git tag all match.
7. The workflow builds on a GitHub-hosted Windows runner, uploads the unsigned installer as a workflow artifact, and submits that artifact to SignPath.
8. Review the source commit, workflow run, artifact metadata, and signing request in SignPath. Approve the request manually.
9. The workflow downloads the signed artifact and verifies it with Get-AuthenticodeSignature.
10. Download the windows-installer-signed-<run-id> workflow artifact and attach the verified signed .exe to the matching GitHub Release. Do not publish the unsigned installer as the official signed download.

The workflow does not automatically create or modify GitHub Releases. Use docs/RELEASE_TEMPLATE.md when preparing each new release description so the Code signing policy and actual signature status are included.

## 7. Current release notes and metadata

- The existing v2.9.0 GitHub Release is already published and immutable. It remains unsigned.
- This preparation branch does not rebuild, replace, or retroactively sign v2.9.0.
- The first signed release should be a new version built from the reviewed main commit and its matching version tag.
- The current in-app update checker reads GitHub Releases and selects the installer .exe; it does not consume latest.yml or .blockmap. Authenticode signing changes the installer bytes. Do not publish stale hash or differential-update metadata as though it describes the signed installer. If a future updater starts consuming those files, regenerate and verify them for the signed output.

## 8. Workflow behavior before SignPath is configured

- Pull requests to main run Windows packaging and upload an unsigned installer for CI review.
- A manual run from a branch other than main is rejected for release signing.
- A manual run from main builds and uploads an unsigned installer if SignPath secrets/variables are absent.
- Once all SignPath settings are present, a manual run from main submits the unsigned workflow artifact and waits for the manual SignPath approval and completion.

## 9. Public reputation and team-structure review

SignPath's published conditions state that executable applications need a certain level of verifiable reputation. They do not publish a fixed minimum number of stars or downloads.

At the time this repository was reviewed (2026-12-10), the public repository showed 2 GitHub stars and 0 forks. The v2.9.0 installer showed 1 download in the release metadata inspected during this review. These are limited public reputation signals and may make acceptance less certain, even though the project has a public release and active maintenance. This is a risk indicator, not a formal rejection threshold.

Before applying, consider asking SignPath Foundation whether the current project history and public adoption are sufficient for an executable desktop application. Do not inflate or misrepresent download, user, or adoption metrics.

The project currently lists the same maintainer in the author, reviewer, and approver roles. SignPath's public terms require clear responsibilities but do not state on that page that these roles must be held by different people. Confirm with SignPath whether the current single-maintainer arrangement is acceptable before finalizing the organization and approval policy.
