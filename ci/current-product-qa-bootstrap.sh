#!/usr/bin/env bash
set -euo pipefail
node ci/current-product-qa-identity.mjs
if test "${PUBLIC_BATCH_PREVIEW_ONLY:-0}" = 1; then
  test "$GITHUB_EVENT_NAME" = workflow_dispatch
  node ci/current-product-qa-preview-package.mjs pin
else
  test "$PUBLIC_COMMIT" = 6812999e4ad682b44b92d8cf2e7f9ed8092e0808
  test "$PUBLIC_BRANCH_HEAD" = 4861796492389828846ab64b53cd3d65139ac92a
  test "$PUBLIC_BASE_COMMIT" = 58e5d4a32ffdad385015d7143e3fc9f6ec4f54c1
  test "$PUBLIC_TREE" = cb239a0190233ba95c31e04d8bf1c7b09acbd88e
fi
test "$(sha256sum manifest.json|cut -d' ' -f1)" = 18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5
test "$(sha256sum ci/private-fixture-output-observation.mjs|cut -d' ' -f1)" = 1796722edc74d81029aa22115d5294f2c2689844a777b0192fe7f3e1c828439a
test "$(sha256sum ci/private-fixture-output-observation.test.mjs|cut -d' ' -f1)" = 6f5a2d0deb27bf159a6d815ef169c1f21dea72a9c03e510df24e3f4fe393cee4
test "$(sha256sum ci/private-fixture-pdf-viewport.test.mjs|cut -d' ' -f1)" = 87a74ec52dd2fb6b8362e17b317f9e44a09bf49b01db331c5c18ec5094837def
export GIT_TERMINAL_PROMPT=0 GIT_CONFIG_GLOBAL=/dev/null
git init harness
git -C harness -c credential.helper= fetch --depth=1 --no-tags https://github.com/devilbats80224-pixel/offline-manual-translator.git "$PUBLIC_COMMIT"
git -C harness checkout --detach FETCH_HEAD
test "$(git -C harness rev-parse HEAD)" = "$PUBLIC_COMMIT"
actual_parents="$(git -C harness cat-file -p HEAD | sed -n '/^$/q; /^parent /p' | cut -d' ' -f2 | paste -sd ' ' -)"
if test "${PUBLIC_BATCH_PREVIEW_ONLY:-0}" = 1; then
  test "$actual_parents" = "$PUBLIC_BASE_COMMIT"
  test "$PUBLIC_COMMIT" = "$PUBLIC_BRANCH_HEAD"
else
  test "$actual_parents" = "$PUBLIC_BASE_COMMIT $PUBLIC_BRANCH_HEAD"
fi
test "$(git -C harness rev-parse 'HEAD^{tree}')" = "$PUBLIC_TREE"
cd harness
test "$(sha256sum package-lock.json|cut -d' ' -f1)" = ff490290ae63c89d868344efcebf11a326e71a68129b06986a203e2776bd6bb7
test "$(sha256sum assets.sha256.json|cut -d' ' -f1)" = 49dedf54b527c567b091d276985b165d87bb90ce6453a8c24a4e1d7b52731af8
test "$(sha256sum scripts/fetch-model.sh|cut -d' ' -f1)" = d5ecb8b876fc30a74d3b49599082ad0f979b82e7508fa8fa635400a8f78b3713
test "$(sha256sum scripts/fetch-ocr.sh|cut -d' ' -f1)" = 701028e31277abefd404397546fcb6a13e81b161cffdc162ddbf72dcda83f9d6
test "$(sha256sum scripts/verify-dist.mjs|cut -d' ' -f1)" = c6face505de91b055317fa32a67e5546c539f1d789c95a924a4b00dc8dc25623
