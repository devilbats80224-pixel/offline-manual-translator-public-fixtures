'use strict';
// Synthetic-only, trusted marker probe. No external address is contacted.
const fs=require('node:fs'),cp=require('node:child_process');
function need(x){if(!x)throw Error('synthetic-isolation-held')}
try {
  need(process.getuid()===1000 && process.getgid()===1000);
  need(JSON.stringify(fs.readdirSync('/sys/class/net').sort())==='["lo"]');
  need(fs.readFileSync('/proc/net/route','utf8').trim().split('\n').length===1);
  need(!fs.existsSync('/var/run/docker.sock') && process.argv.length===3 && !fs.existsSync(process.argv[2]));
  const forbidden=['ACTIONS_ID_TOKEN_REQUEST_URL','ACTIONS_ID_TOKEN_REQUEST_TOKEN','PRIVATE_DRIVE_ACCESS_TOKEN','PRIVATE_DRIVE_FOLDER_ID','GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_GHA_CREDS_PATH','STABLE_READER_HOST_CANARY'];
  need(forbidden.every(k=>!Object.hasOwn(process.env,k)));
  let readOnly=false;
  try{fs.writeFileSync('/fixture/forbidden-write','synthetic',{flag:'wx'})}catch(e){readOnly=e.code==='EROFS'||e.code==='EACCES'}
  need(readOnly);
  need(fs.readFileSync('/fixture/synthetic.pdf').subarray(0,8).toString()==='%PDF-1.4');
  const dirs=fs.readdirSync('/ms-playwright').filter(x=>/^chromium-\d+$/.test(x));
  need(dirs.length===1);
  const chromium='/ms-playwright/'+dirs[0]+'/chrome-linux64/chrome';
  // No --no-sandbox fallback: sandbox startup failure remains a hard hold.
  const result=cp.spawnSync(chromium,['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--user-data-dir=/tmp/stable-reader-browser','--dump-dom','file:///fixture/index.html'],{encoding:'utf8',timeout:60000,maxBuffer:1048576});
  need(!result.error && result.status===0 && result.stdout.includes('<p id="proof">SYNTHETIC_STABLE_READER_ONLY</p>'));
  console.log(JSON.stringify({schema:'stable-reader-synthetic-isolation-v1',uid:process.getuid(),gid:process.getgid(),networkNamespace:fs.readlinkSync('/proc/self/ns/net'),mountNamespace:fs.readlinkSync('/proc/self/ns/mnt'),browserMarker:true,rawPrivateSource:false}));
}catch(e){process.exitCode=1;console.error('synthetic-isolation-held')}
