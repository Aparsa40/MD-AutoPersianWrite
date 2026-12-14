# Code Signing Policy

**Project:** MD-AutoPersianWrite  
**Source repository:** https://github.com/Aparsa40/MD-AutoPersianWrite  
**License:** MIT  
**Status:** Preparation only. The project has not yet been accepted by SignPath Foundation, and no published installer is currently represented as SignPath-signed.

Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org/).

## Scope

After acceptance and configuration, this policy applies to the Windows x64 NSIS installer produced by the repository's GitHub Actions workflow.

- Only the final **MD-AutoPersianWrite Setup <version>.exe** installer built from this repository is submitted for Authenticode signing.
- Electron runtime binaries and other upstream third-party executables or libraries are not signed with the project's SignPath Foundation certificate.
- The installer may contain unsigned upstream open-source binaries. SignPath's policy permits unsigned upstream binaries inside a signed package; the project will not claim those upstream binaries were individually signed by this project.
- Product name and product version restrictions are enforced by the checked-in artifact configuration at **signpath/artifact-configuration.xml**.
- No local certificate, private key, or signing password is stored in this repository.

## Team roles

The project currently operates with a maintainer-led review model.

- **Authors / committers:** [@Aparsa40](https://github.com/Aparsa40), repository owner and current maintainer. Additional committers must be explicitly added to this policy before receiving trusted write access.
- **Reviewers:** [@Aparsa40](https://github.com/Aparsa40). Pull requests from contributors without trusted commit access must be reviewed by the maintainer before merge. Automated checks supplement, but do not replace, human review.
- **Approvers:** [@Aparsa40](https://github.com/Aparsa40). Every release signing request requires explicit human approval after checking the source commit, release version, CI results, artifact metadata, and release notes.

All people with access to the source repository or SignPath signing functions must enable multi-factor authentication (MFA) for both services before receiving or retaining that access. MFA enrollment must be verified by the maintainer; this policy does not assert that the current account configuration has already been checked.

## Build and release controls

1. Release source changes are merged to **main** through reviewed pull requests.
2. The release version in package.json, the v<version> Git tag, and the installer metadata must match.
3. The Windows installer is built on a GitHub-hosted Windows runner from the public repository.
4. The unsigned installer is uploaded as a GitHub Actions artifact before the SignPath action is invoked.
5. SignPath's GitHub Trusted Build System and origin verification must be enabled for the release signing policy. The allowed source branch is **main**.
6. The SignPath action waits for the signing request to complete. Each release request must be manually approved in SignPath; automation must never approve its own request.
7. The returned installer must pass Get-AuthenticodeSignature with Status = Valid before distribution.
8. The signed installer is published as a GitHub Release asset only after verification. The unsigned installer must not be substituted for the signed release asset.
9. Reviewers must scrutinize workflow files, build scripts, installer scripts, and artifact-configuration changes because they are part of the build provenance.

The workflow does not automatically publish a GitHub Release. It provides the verified signed installer as a workflow artifact for the maintainer to review and attach to the corresponding release.

## User privacy and system changes

See the project [Privacy Policy](../PRIVACY.md).

The Windows installer registers MD-AutoPersianWrite as an available **Open with** option for .md and .markdown files in the current user's HKCU registry. It does not silently replace the user's default Markdown application. The installer displays an informational notice before making these registry changes, and the uninstaller removes only the entries owned by MD-AutoPersianWrite.

## Current signing status

Until SignPath Foundation accepts the application, the project is configured in SignPath, and a release has completed the manual approval process, all installers must be described as **unsigned**. The existing v2.9.0 release remains unsigned; this preparation branch does not retroactively sign or replace that release.
