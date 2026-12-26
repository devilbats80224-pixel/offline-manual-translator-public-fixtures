# Stable restricted-reader proposal (not deployed)

This isolated prototype is not an authorization path. It never requests a
token, calls a service, reads Drive, launches a browser, or changes workflow
settings. Existing exact current-product gates remain unchanged.

## Trust separation

* Install an immutable, independently reviewed reader commit on a dedicated
  protected reader ref. Both workflow and checkout SHA stay pinned. Require
  exact numeric repository/owner identity, workflow, manual event, existing
  read-only identity, audience, folder, source SHA/size, token lifetime and
  scopes. Never broaden WIF to all main or caller-supplied refs. Only reader
  code or trust-policy change requires a new security approval.
* Candidate identities are data-only on reviewed protected fixture main.
  Product repins never touch the reader ref or WIF. A dedicated candidate
  digest guard must have fixed reviewed code, separate from the broad fixture
  verifier whose other transport pins legitimately evolve. Only its exact
  reviewed pin digest is dynamic. The prototype normalized guard hash refers
  to this future dedicated guard, not the mutable monolithic guard.
* A fixed trusted HTTPS metadata adapter must independently verify latest
  protected-main revision, exact reviewed merged pin, and matching successful
  guard run/job/attempt. Fetch only allowlisted pin and dedicated guard file
  at that revision, bound response size and immutable bytes, with no redirect
  or credentials forwarded. No arbitrary URI, repository, identity, folder,
  source, path, operation, or job input. Recheck main and current product PR
  before source use and before certifying paired output.
* Reuse exact producer/checkout checks and add exact same-head/attempt unit
  success. Retain immutable artifact and all hash checks, independent rebuilt
  byte and font equality. The independent public rebuild runs in a separate
  credential-free job without OIDC write permission; bind its successful
  authoritative job receipt and immutable public artifact to the candidate.
  This prototype does not claim the live adapter or rebuild isolation.

## Source custody and isolation

Privileged reader executes only frozen trusted code, never product build or
dependency installation. Candidate browser must be actually isolated:
non-root, no network, no host/OIDC/Drive credential mounts or environment,
only exact ephemeral source and verified package. No raw source artifact,
cache, external service, or logs; verify cleanup on every failure. The pure
contract always returns activationAllowed=false and credentialAccess=false.

Output proof must bind both immutable reader SHA/ref and reviewed manifest
revision/digest, exact producer, independent rebuilt bytes, ordinary + SOP
real Preview/Save/reopen and cleanup. Wrong or stale candidate, expired
artifact, foreign source/run, partial or canceled proofs stay red. Formal
51 source corpus acceptance stays separate and unchanged.

## Migration gate

1. Peer-review pure contract and dedicated data-only candidate guard.
2. Implement metadata adapter, credential-free public rebuild, candidate
   isolation and fail-closed output verifier in isolated code branch.
3. Run actual hosted synthetic positive/negative identity, manifest, job,
   no credential/no egress and cleanup checks. No actual private source.
4. Obtain independent approval of exact reader code/ref/commit and one-time
   equivalent WIF migration; no broadened scope or new credentials. Verify
   existing exact authorized source with genuine ordinary/SOP paired proof.
5. Product-only revisions update reviewed data; reader/security changes are
   a separate reviewed event.

Official primary documentation:
- https://docs.github.com/en/actions/reference/security/oidc
- https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-with-reusable-workflows
- https://docs.cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines

## Prototype increment: exact metadata adapter and independent build entry

`stable_reader_metadata.resolve` now performs fixed anonymous HTTPS metadata
reads against only the two existing repositories. It derives every numeric
identifier and revision from validated current-main data, rejects ambiguous,
missing, paginated/over-cap, duplicate, stale and foreign identities, and
uses the existing exact producer/checkout validators. It never downloads an
archive or requests a token. The mock-transport regression exercises two
different product and manifest revisions against the same reader identity.

`credential_free_build` invokes the existing reviewed independent
`private_drive_candidate_lane.prepare` path (exact Git tree, lock/assets/harness,
dist and full HTML, verified CJK font), then repeats exact metadata custody.
It rejects even empty credential/OIDC environment markers before candidate
execution. This does NOT certify the host's credential-file isolation.

Proposed integration has two jobs, not just two steps:
* Public rebuild: contents read, explicitly no id-token permission, no Drive
  secrets, checkout credentials not persisted, public candidate build only.
  A public package artifact and closed proof receipt may be handed off only
  after exact independently checked job/run/attempt, immutable artifact ID
  and SHA, and verified path/manifest. No raw source enters this job.
* Frozen reader: the existing exact narrow identity, scope and lifetime.
  No npm, checkout of product, execution of candidate shell/install scripts,
  or unreviewed candidate harness on this job's host. Before Drive, verify
  the complete public artifact and the prior no-OIDC job receipt against
  live official metadata. A separately isolated offline non-root execution
  environment must perform the original actual ordinary/SOP browser proofs,
  with no host credential or runner access and mandatory deletion of raw
  ephemeral data. This boundary is NOT implemented/verified here.

No executable workflow migration or privileged build entry is supplied.
A synthetic hosted job split, authoritative artifact handoff, independently
audited offline execution isolation (including host filesystem and no
network), and complete output proof verifier are still release blockers.
The existing active workflow and approval scope remain untouched.

## Synthetic hosted isolation gate (not run yet)

The branch-only workflow `.github/workflows/stable-reader-synthetic-isolation.yml`
has two fresh Ubuntu jobs. Each has only contents read (no OIDC, Drive, or
credential inputs). The producer uploads four entirely generated files; the
consumer checks exact same-run artifact ID/name/digest/head/repository metadata
and downloads by ID with archive digest errors fatal. It hashes the actual ZIP,
validates the exact bounded members and bytes before writing a fresh capsule,
and rejects foreign, stale, extra, symlink or modified members. No original
PDF or product is downloaded or copied.

The consumer pulls the existing product Playwright version 1.58.2 official
image explicitly pinned to the MCR manifest-list digest (public HEAD verified).
The synthetic Node/Chromium probe is a read-only exact synthetic mount with
UID/GID 1000, network none, private IPC, no Linux capabilities, no new privileges,
no host paths/sockets, bounded process/memory/CPU and temporary storage. Before
start, independent Docker inspect rejects mismatched configuration. The child
checks only loopback and absent route, host canary path/environment and
credential variable *names* (no actual credentials read), readonly capsule,
and actual Chromium executes a synthetic marker. The host validates different
actual mount/network namespace identifiers and exact successful marker.
Chromium sandbox is required; no fallback to --no-sandbox or privileged/host
network. If the hosted platform cannot satisfy that, the diagnostic fails.
No actual product browser or private source, and no acceptance/activation.
This proof must run on the cloud after peer; local tests verify only contract.

Primary references:
- https://github.com/actions/download-artifact/blob/70fc10c6e5e1ce46ad2ea6f2b72d43f7d47b13c3/action.yml
- https://playwright.dev/docs/docker
- https://mcr.microsoft.com/v2/playwright/manifests/v1.58.2-noble

## Native transient-service diagnostic alternative (separate branch only)

The fresh GitHub Ubuntu VM already provides Google Chrome. The prior exact
runner image lists 158.0.8127.88; this synthetic diagnostic refuses browser
version drift instead of using a different executable or changing host policy.
It retains the actual already-green same-run synthetic ZIP custody producer
and consumer. The public marker capsule remains exactly the same four files.

The alternative runs only a fixed trusted synthetic probe as a stock systemd
transient DynamicUser service, not Docker or nested QEMU. The service has
PrivateNetwork, PrivateTmp, ProtectHome, ProtectSystem=strict, PrivateDevices,
NoNewPrivileges, empty capability bounding/ambient sets, kernel/control-group
protection, invisible other-user proc views, inaccessible /run and the exact
read-only input. A fresh root-owned temporary synthetic directory outside
/home and /run is removed afterward. It never writes persistent service
configuration, account, sysctl, AppArmor, seccomp or daemon settings. The host
validates actual systemd unit properties while running; the child has an
empty-start environment, verifies actual uid, capabilities, no-new-privileges,
network interfaces/routes, two world-readable synthetic host canaries hidden,
and exact source marker digest and denied write. Native Chromium must report
its own adequate sandbox with PID/network namespaces and seccomp-BPF and
execute the HTML marker; no disabling flags or fallback. The host accepts
only a closed exact manifest-bound receipt with distinct network/mount
namespaces. The job checks service and synthetic temporary cleanup.
No private input, credentials, source authorization or product acceptance.

This is faster than software emulation if the stock hosted system service
and native browser sandbox work. An unavailable namespace, unsupported
systemd property, browser version mismatch or sandbox denial remains a hold.
A synthetic pass does NOT prove production isolation of untrusted candidate
code in an OIDC host: service isolation still exposes some world-readable
system files, so exact private-path absence and separate reviewed product
route, native package/harness equivalence, output filtering and cleanup must
be independently evaluated before any one-time trust migration.

Primary references:
- https://www.freedesktop.org/software/systemd/man/255/systemd-run.html
- https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html
- https://chromium.googlesource.com/chromium/src/+/96f5894f4551049c2a14fd11cffbd5c383af1acc/docs/linux_sandboxing.md
- https://github.com/actions/runner-images/blob/ubuntu24/20261129.29/images/ubuntu/Ubuntu2404-Readme.md

## Public product data-only capsule increment (code-only, not installed)

The existing credential-free rebuild entry now stages just the four exact
distribution members (the three manifest-listed build files and SHA256SUMS),
the exact independently checked public font package, and a canonical
hash-only candidate plan. Other build files, source PDFs/docs, credential
files and candidate harness/runtime dependencies are never copied to this
capsule. The existing protected pin, exact producer metadata and independent
rebuild gates remain unchanged.

The independent pure capsule verifier reconstructs its expected plan from
the existing immutable reader identity, current protected manifest and exact
product producer metadata. It also requires an independently reviewed fixed
public-builder identity and authoritative exact run/attempt/job/artifact
metadata, including completed successful producer, exact artifact name
binding the reviewed manifest revision and SHA, and immutable archive digest.
The proposed dedicated public-builder workflow/ref are **not installed**.
The verifier never downloads, extracts, executes or transfers a private
document, calls a credential provider, or treats a ZIP-provided flag as
authority. It streams bounded exact SHA checks over only the closed member
set, validates the pinned dist manifest, all three package bytes and the font
package, and rejects extra/duplicate/redirected/symlink/foreign/stale data.
Two synthetic actual ZIP capsules with different product head/tree/manifest
and the same reader and builder identities exercise this boundary locally.

The capsule is data-only at acquisition time. The HTML and module are still
untrusted executable browser inputs and must not be run on the credentialed
reader host. The trusted isolated test harness and fixed runtime/browser/font
installation route are separate required work; the existing metadata
contract still needs independently verified current protected main, real
credential-free builder, secure execution and cleanup in a hosted test. No
reader ref, IAM, WIF, permissions, secrets, source scope or existing workflow
has been changed. Source authorization and production activation remain
explicitly false.

## Independent metadata/official artifact handoff adapter increment

The credential-free metadata adapter now selects only the newest run of the
fixed proposed public-builder workflow at its reviewed immutable commit.
It compares the run list to the direct official run record, the unique exact
successful attempt job, the manifest-qualified artifact in the same run's
list to the direct official artifact record, and then rechecks the latest
builder plus current protected fixture main/product run/current PR. It returns
only a closed exact artifact transfer descriptor (no URL, credential, token,
filesystem path, source or approval). A stale, ambiguous or failed latest run
is held, never substituted with an older successful build.

GitHub's official metadata endpoints permit anonymous public-only reads.
The archive download endpoint requires repository Actions read authorization;
unlike the metadata endpoint, it does not document anonymous access. Use only
the existing normal authorized GitHub Actions artifact transfer mechanism
outside the reader, selecting the exact ID with the archive SHA/size from the
descriptor. This prototype does not supply a token, use a redirect, attempt
anonymous download fallback, install a workflow or add permissions. The
reader only receives a separately materialized public ZIP and independently
recreates the descriptor from fresh official metadata, checks all the
archive/member bytes, and resolves current metadata again. A mismatch is
refusal. It does not execute the ZIP, read original PDFs or authorize source
access. Existing synthetic native/service proof remains separate and must
actually pass in its authorized hosted setting.

Primary official contract:
https://docs.github.com/en/rest/actions/artifacts#download-an-artifact

## Stock prerequisite feasibility probe (no isolation acceptance)

The separate branch-only stock capability workflow does not run the prior
systemd or Docker experiment. It performs no install, namespace creation,
mount, browser launch, kernel/cgroup change, private source read or credential
access. It checks only the already installed non-setuid root-owned
Bubblewrap executable, stock package/version metadata agreement, existence
of the standard Linux namespace interfaces, and presence of cgroup-v2 CPU,
memory and PID controllers. All results are closed enums and booleans;
no host paths, command output or identifiers are exported.

A supported receipt means only these prerequisites were observed. Controller
presence does not prove delegation or aggregate limits; namespace interface
presence does not prove the sandbox can create them. Neither proves an
isolated runtime package closure, Chromium's own sandbox, no host access,
nor cleanup. The receipt always declares isolation and activation false.
Missing or unverified prerequisites are held. The existing actual browser
isolation gates remain intact and must be satisfied independently before
any real source or reader authorization.
