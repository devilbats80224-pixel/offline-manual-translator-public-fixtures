#!/usr/bin/env bash
# Separate diagnostic only. Formal PR71 identity/bootstrap/package files remain
# exact, and this push branch may not be merged as the formal acceptance path.
set -euo pipefail
test "$GITHUB_EVENT_NAME" = push
test "$GITHUB_REF" = refs/heads/review/tel-save-association-diagnostic-68df510
test "$GITHUB_REPOSITORY" = devilbats80224-pixel/offline-manual-translator-public-fixtures
test "$GITHUB_REPOSITORY_ID" = 1509056338
test "$GITHUB_REPOSITORY_OWNER_ID" = 260052141
test "$FIXTURE_PRIVATE" = false
test "$(git rev-parse HEAD)" = "$GITHUB_SHA"
test "$FIXTURE_CHECKOUT_SHA" = "$GITHUB_SHA"
test -z "$PR_HEAD_SHA$PR_BASE_SHA"
test "$(git show -s --format=%P HEAD)" = 68df510f150a477563bda7d6107c9730865d41f2
test "$(git rev-parse 'HEAD~1^{tree}')" = 0a7ba6da75031caf5b54bc1c89ff647a933c6acf
test "$(git diff --name-only HEAD^ HEAD | LC_ALL=C sort)" = "$(printf '%s\n' .github/workflows/current-product-qa-tel-save-diagnostic-68df510.yml ci/current-product-qa-tel-save-diagnostic-bootstrap.sh ci/current-product-qa-tel-save-diagnostic-package.mjs ci/current-product-qa-tel-save-diagnostic-run.mjs ci/current-product-qa-tel-save-diagnostic.test.mjs | LC_ALL=C sort)"
[[ "$GITHUB_RUN_ID" =~ ^[1-9][0-9]*$ && "$GITHUB_RUN_ATTEMPT" =~ ^[1-9][0-9]*$ ]]
test "$PUBLIC_COMMIT" = 037315483dbf63d41f8084f0c8a21d64dab94a0b
test "$PUBLIC_TREE" = effd8b9cbcc22fad5251765f0b1e8cab60164a43
test "$(sha256sum manifest.json|cut -d' ' -f1)" = 18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5
test "$(sha256sum ci/private-fixture-output-observation.mjs|cut -d' ' -f1)" = 1796722edc74d81029aa22115d5294f2c2689844a777b0192fe7f3e1c828439a
test "$(sha256sum ci/private-fixture-output-observation.test.mjs|cut -d' ' -f1)" = 6f5a2d0deb27bf159a6d815ef169c1f21dea72a9c03e510df24e3f4fe393cee4
test "$(sha256sum ci/private-fixture-pdf-viewport.test.mjs|cut -d' ' -f1)" = 87a74ec52dd2fb6b8362e17b317f9e44a09bf49b01db331c5c18ec5094837def
if [[ "${1:-}" == --identity-only ]]; then exit 0; fi
test "$#" = 0
export GIT_TERMINAL_PROMPT=0 GIT_CONFIG_GLOBAL=/dev/null
git init harness
git -C harness -c credential.helper= fetch --depth=1 --no-tags https://github.com/devilbats80224-pixel/offline-manual-translator.git "$PUBLIC_COMMIT"
git -C harness checkout --detach FETCH_HEAD
test "$(git -C harness rev-parse HEAD)" = "$PUBLIC_COMMIT"
test "$(git -C harness cat-file -p HEAD | sed -n '/^$/q; /^parent /p' | cut -d' ' -f2 | paste -sd ' ' -)" = 273d7ac13b494c629e908b372f6b56203cb64e85
test "$(git -C harness rev-parse 'HEAD^{tree}')" = "$PUBLIC_TREE"
test "$(git -C harness rev-parse HEAD:src)" = 1953db89b7698f915f8541f4121ad11ec58a624d
cd harness
test "$(sha256sum package-lock.json|cut -d' ' -f1)" = ff490290ae63c89d868344efcebf11a326e71a68129b06986a203e2776bd6bb7
test "$(sha256sum assets.sha256.json|cut -d' ' -f1)" = 49dedf54b527c567b091d276985b165d87bb90ce6453a8c24a4e1d7b52731af8
test "$(sha256sum scripts/fetch-model.sh|cut -d' ' -f1)" = d5ecb8b876fc30a74d3b49599082ad0f979b82e7508fa8fa635400a8f78b3713
test "$(sha256sum scripts/fetch-ocr.sh|cut -d' ' -f1)" = 701028e31277abefd404397546fcb6a13e81b161cffdc162ddbf72dcda83f9d6
test "$(sha256sum scripts/verify-dist.mjs|cut -d' ' -f1)" = c6face505de91b055317fa32a67e5546c539f1d789c95a924a4b00dc8dc25623
