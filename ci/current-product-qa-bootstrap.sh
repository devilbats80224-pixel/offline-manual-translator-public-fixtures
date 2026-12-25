#!/usr/bin/env bash
set -euo pipefail
node ci/current-product-qa-identity.mjs
test "$PUBLIC_COMMIT" = bc4b60ac500b34d3bba59c155ac505615a76a9b4
test "$PUBLIC_TREE" = 57bb278353b1ab396a5ff33960a6e5b512e2e5ce
test "$(sha256sum manifest.json|cut -d' ' -f1)" = 18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5
test "$(sha256sum ci/private-fixture-output-observation.mjs|cut -d' ' -f1)" = 1796722edc74d81029aa22115d5294f2c2689844a777b0192fe7f3e1c828439a
test "$(sha256sum ci/private-fixture-output-observation.test.mjs|cut -d' ' -f1)" = 6f5a2d0deb27bf159a6d815ef169c1f21dea72a9c03e510df24e3f4fe393cee4
test "$(sha256sum ci/private-fixture-pdf-viewport.test.mjs|cut -d' ' -f1)" = 87a74ec52dd2fb6b8362e17b317f9e44a09bf49b01db331c5c18ec5094837def
export GIT_TERMINAL_PROMPT=0 GIT_CONFIG_GLOBAL=/dev/null
git init harness
git -C harness -c credential.helper= fetch --depth=1 --no-tags https://github.com/devilbats80224-pixel/offline-manual-translator.git "$PUBLIC_COMMIT"
git -C harness checkout --detach FETCH_HEAD
test "$(git -C harness rev-parse HEAD)" = "$PUBLIC_COMMIT"
test "$(git -C harness rev-parse 'HEAD^{tree}')" = "$PUBLIC_TREE"
cd harness
test "$(sha256sum package-lock.json|cut -d' ' -f1)" = ff490290ae63c89d868344efcebf11a326e71a68129b06986a203e2776bd6bb7
test "$(sha256sum assets.sha256.json|cut -d' ' -f1)" = 49dedf54b527c567b091d276985b165d87bb90ce6453a8c24a4e1d7b52731af8
test "$(sha256sum scripts/fetch-model.sh|cut -d' ' -f1)" = d5ecb8b876fc30a74d3b49599082ad0f979b82e7508fa8fa635400a8f78b3713
test "$(sha256sum scripts/fetch-ocr.sh|cut -d' ' -f1)" = 701028e31277abefd404397546fcb6a13e81b161cffdc162ddbf72dcda83f9d6
test "$(sha256sum scripts/verify-dist.mjs|cut -d' ' -f1)" = 566d4b9061b062b9572694774455cb3fee0d959ebb620b54917d9cf01990c1c7
