# Publish history

Used by the dsoul publish workflow to keep a copy of every published skill bundle and its identifier so future runs can skip unchanged skills.

## Structure

- One subfolder per skill **shortcode** (folder name), e.g. `bypass-fetch/`, `background-removal/`.
- In each subfolder, **accumulate** entries; do not overwrite or delete old entries.

### Per-version files (Option A)

| File | Purpose |
|------|--------|
| `<version>.zip` | Copy of the skill bundle that was frozen |
| `<version>.cid.txt` | Content identifier: SHA-256 hash of that zip (used for duplicate detection when the CLI does not provide an IPFS CID) or the CID returned by `dsoul freeze` |

Example: `.publish-history/bypass-fetch/1.0.0.zip`, `.publish-history/bypass-fetch/1.0.0.cid.txt`.

## Duplicate check (future runs)

Before publishing, the workflow can package each skill, compute the new zip’s hash (or CID), and compare with all values in this folder for that shortcode. If the new bundle’s identifier is already recorded, the skill is **skip** (omit from the publish script for that run).

## Retention

Keep all published versions over time so history stays complete and duplicate detection works.
