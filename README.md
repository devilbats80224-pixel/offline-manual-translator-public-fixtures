# Private public-manual CI fixtures

This owner-private repository holds only the explicitly selected 51 publicly published equipment-manual editions (384 pages, 87,013,468 bytes). The immutable manifest pins the original public URL, SHA-256, byte length and page count for each fixture. The filename is the manifest identifier, not a local source path.

All additions or updates require a separate branch, reviewed PR and green fixture validation. Do not add private manuals, credentials, local paths, user records or derived translations. Raw fixture bytes remain in this private repository and its private checkout; do not publish them as public repository files, logs, artifacts or releases. The fixture workflow verifies containment and byte identity and emits only counts/digests. It makes no claim about translation quality.

Use the same verified fixture SHA for unchanged source editions across translator versions; only translation/render/placement verification needs advancing when relevant software changes.
