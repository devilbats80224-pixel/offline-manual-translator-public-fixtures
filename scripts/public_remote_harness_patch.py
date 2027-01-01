"""Exact reviewed frozen harness transport adaptation, not candidate code."""
import hashlib
from public_noble_package_resolver import need
HARNESS_ENTRY='9b439e01fe4bc4f41fa603c63352b7392824424a6b2303705699efe33f477d5c'

PATCHED_ENTRY='22c86a4094c131d9a179a50c8d12298edcff0a937838ae939dd76170cdb12308'
OLD_IMPORT=b"import {createHash} from 'node:crypto';import {readFile} from 'node:fs/promises';"
NEW_IMPORT=b"import {createHash} from 'node:crypto';import {readFile,mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';"
OLD_LAUNCH=b'browser=await chromium.launch();context=await browser.newContext'
NEW_LAUNCH=b"const channel=process.env.CUSTODY_BROWSER_CHANNEL;need(/^[a-f0-9]{64}$/.test(channel??''),'ephemeral browser channel held');browser=await chromium.connect('ws://127.0.0.1:9223/'+channel);context=await browser.newContext"
OLD_DOWNLOAD=b'let output;try{output=await readFile(await down.path());}finally{await down.delete();}'
NEW_DOWNLOAD=b"let output;const downloadDir=await mkdtemp(path.join(tmpdir(),'trusted-download-'));try{const target=path.join(downloadDir,'saved.pdf');await down.saveAs(target);output=await readFile(target);}finally{try{await down.delete();}finally{await rm(downloadDir,{recursive:true,force:true});}}"
def patch_entry(raw):
    need(hashlib.sha256(raw).hexdigest()==HARNESS_ENTRY,'remote-harness-original-entry-held')
    for old,new in ((OLD_IMPORT,NEW_IMPORT),(OLD_LAUNCH,NEW_LAUNCH),(OLD_DOWNLOAD,NEW_DOWNLOAD)):
        need(raw.count(old)==1,'remote-harness-exact-anchor-held');raw=raw.replace(old,new)
    need(hashlib.sha256(raw).hexdigest()==PATCHED_ENTRY,'remote-harness-patched-entry-held')
    return raw
