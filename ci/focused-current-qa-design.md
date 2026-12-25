# Supplemental focused actual Save observation (not full corpus acceptance)

The existing current-product-qa.yml, its twelve shards, full runner and
strict aggregate remain unchanged. A focused artifact cannot have schema 4 or
pass the full aggregate. This adapter invokes the existing actual shard runner
at most once, with no changed reading/Save/download/OCR/native-reopen gates.

## Trusted, already prepared inputs

- Exact fixture main 0ba6b4ec6d49ea3bcdce2225ccb190b61cb2615d is the sole
  parent of the focused branch; fixed manifest and tracked source bytes are
  unchanged.
- Product branch ccb74e664b21d63422aaa55af07d82b487c97872, official merge
  checkout 9d973bfa620f657c70f44dbf737a4cf2a9216353, base
  58e5d4a32ffdad385015d7143e3fc9f6ec4f54c1, tree
  dfb22ff67b7c279e5c5a32d0520ab231c32b8302.
- The prepared product checkout has its already-installed locked runtime and
  existing independent readers. The exact actual QA observer source closure
  is pinned in focused-current-qa-harness-pin.json, including diagnostic
  source tree 806e52cd. All 255 product src files (4,782,125 bytes) must
  match their exact Git blob IDs in the pinned source subtree; no symlink,
  dirty, untracked or substituted source directory/file. This is rechecked
  before and after running the existing observer. No source rewriting, new package build or original
  acquisition is performed by this adapter.
- harness/dist is the already materialized exact official producer
  distribution (three official manifest members and manifest). An authorized
  same-run artifact consumer or previously authenticated local artifact
  supplies it; this adapter has no network/download credentials or WIF.
- After the official producer archive/run/job verification, trusted CI
  configuration pins FOCUSED_PRODUCER_RECEIPT_SHA as a literal separate
  from user selector. The receipt is owner-local metadata only, schema
  focused-official-producer-receipt-v1, exact fields: sourcePinSHA,
  checkoutCommit, branchHead, baseCommit, tree, artifactId, producerRun,
  producerJob, artifactSHA, artifactBytes, manifestSHA, manifestBytes,
  htmlSHA, htmlBytes, ciFixtureSHA. No placeholder producer values are
  accepted as actual evidence. The adapter verifies the official manifest
  and full/CI-only/sidecar bytes from the existing artifact before observation.
- The actual observer run uses current real run/attempt/fixture checkout
  identity and its own temporary output directory; producer run/job remain
  separately bound. No previous observer result is relabeled.

## Invocation for a future separately authorized CI proof step

First run node --test ci/focused-current-qa-contract.test.mjs. Then, with
the above trusted inputs and the existing actual native/Browser/Poppler/OCR
runtime prepared, invoke:

    node ci/focused-current-qa-run.mjs fixture:foamtec-14 "$PREPARED_PRODUCT" "$AUTHENTICATED_PRODUCER_RECEIPT"

Allowed selectors: fixture:<exact-manifest-id> or shard:0 through
shard:11. A fixture selector resolves to its existing bounded shard without
modifying the original runner. Fo14 resolves to shard 9. This is the honest
current fallback: the runner observes that shard, while reporting only the
requested fixture and the actual executed count. It does not pretend to be a
one-document worker. A later shared per-document runner extraction could
reduce this cost after the full runner is independently compared.

The adapter invokes the original runner unchanged in its own private scratch
directory. It verifies the actual shard receipt SHA and calls the unchanged
strict aggregate on exactly that single shard; the aggregate must report
11 missing shards and false full-corpus acceptance. The separately typed
focused-current-product-qa-v1 output reports requested document status,
executed count, exact package/producer/observer custody, and only closed
Save actionability diagnostics. No PDFs, original/translated strings, raw
runner logs or schema4 receipts are published. Scratch created by the adapter
is removed when the child ends. A focus pass does not replace any required
full CI check.

The supplemental branch-only hosted path is
`review/focused-qa-ccb74e`. It is neither a PR trigger nor a deployment,
and cannot replace the existing full workflow. Exactly one hosted Linux
job uses the fixed tracked 51 original corpus and observes shard 9;
the direct focus selector reports Fo14. No additional source acquisition.
Cross-repository artifact access is not assumed under contents:read.
Therefore this job performs one build using the exact official synthetic
checkout and pinned producer commands (full plus existing CI-only test
fixture solely for byte proof). It refuses unless the independently
reviewed official 289-byte manifest digest and all three member hashes
match. No package/fixture publication or credential scope is added.
The pinned producer receipt identifies the independently verified official
artifact, not a newly downloaded archive or new artifact production claim.
The reused actual observer files are exact hash-checked copies from 806e
and the exact source closure remains mandatory. The only visible result
is the bounded count/hash-only focused diagnostic; no full-acceptance
receipt or output PDF is uploaded.
