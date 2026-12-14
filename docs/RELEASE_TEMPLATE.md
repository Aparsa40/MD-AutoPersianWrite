# Release description template

> Replace every placeholder and remove instructions before publishing. Never describe an installer as signed unless the downloaded file has passed Authenticode verification.

## MD-AutoPersianWrite v<VERSION>

<Short summary of the release and its user-visible changes.>

## Downloads

- **Windows x64 installer:** MD-AutoPersianWrite Setup <VERSION>.exe
- **SHA-256:** <SHA256_FROM_VERIFIED_RELEASE_ARTIFACT>

## Code signing policy

Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org/).

**Signature status:** <Signed by SignPath Foundation and verified / Unsigned — do not describe as signed>.

See the project's [Code signing policy](CODE_SIGNING_POLICY.md) and [Privacy Policy](../PRIVACY.md).

## Validation

- Lint: <result>
- Type check: <result>
- Tests: <result>
- Production build: <result>
- Windows NSIS x64 installer: <result>
- Authenticode verification: <Valid with signer subject / Not signed>

## Notes

<Important compatibility, known limitations, and upgrade notes.>
