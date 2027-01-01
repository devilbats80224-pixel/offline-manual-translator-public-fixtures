# Source-only reviewed build recipe; do not run with private source or on
# an identity-enabled job. Context must be prepared from exact public source
# closure plus independently verified public Node/font/Poppler packages.
FROM --platform=linux/amd64 mcr.microsoft.com/playwright@sha256:65cefd09a5e943921ecd3a6e5414c603db2eb161e9eb48f2e2ccc63486dc7dc0
USER root
WORKDIR /trusted
COPY verified-runtime-debs/ /opt/verified-runtime-debs/
COPY node-v24.22.3-linux-x64.tar.xz /opt/node.tar.xz
COPY expand-node.py /opt/expand-node.py
RUN echo '4f2b175a6d53a5c617a80dba2676238a0688cef28c6da4eba35c7d844e66fcfb  /opt/node.tar.xz' | sha256sum -c - && \
    python3 /opt/expand-node.py /opt/node.tar.xz /opt/node-unpack /opt/trusted-node && \
    ln -sf /opt/trusted-node/bin/node /usr/bin/node && rm /opt/node.tar.xz /opt/expand-node.py && rmdir /opt/node-unpack
ENV PATH=/opt/trusted-node/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
# Poppler/fonts archive roster and SHA256SUMS must be independently acquired
# from authenticated official package metadata, checked by the context
# materializer and pinned before approval. Package install is public-only.
RUN cd /opt/verified-runtime-debs && sha256sum -c SHA256SUMS && \
    echo '7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c  font.deb' | sha256sum -c - && \
    dpkg -i ./*.deb && command -v pdftoppm && command -v pdftotext && \
    rm -rf /opt/verified-runtime-debs
COPY trusted-public-closure/ /trusted/
# Exact lock is immutable public source. No product candidate dependency
# execution in this image. No lifecycle scripts.
RUN npm ci --ignore-scripts --no-audit --no-fund && \
    node -e 'const p=require("/trusted/node_modules/playwright-core/browsers.json");if(!p.browsers.some(x=>x.name==="chromium"&&x.revision==="1208"&&x.browserVersion==="145.0.7632.6"))process.exit(1)' && \
    mkdir -p /trusted/dist /input && touch '/trusted/dist/維修手冊_離線翻譯.html' /trusted/dist/SHA256SUMS /input/source.pdf
COPY synthetic-runtime-smoke.mjs /trusted/synthetic-runtime-smoke.mjs
COPY harness-import-smoke.mjs /trusted/harness-import-smoke.mjs
COPY dual-browser-server.mjs /trusted/dual-browser-server.mjs
COPY dual-controller-smoke.mjs /trusted/dual-controller-smoke.mjs
# Actual runtime command supplies a reviewed non-root UID, readonly root,
# readonly individual inputs, empty ephemeral scratch and no network.
USER 1001:1001
