"""Download-only public package resolver for a disposable exact Noble image.
No package installation, no private input, no credentials. Actual execution
must occur on an independently authorized isolated runner, not a user's host.
"""
import argparse,hashlib,json,os,re,shutil,subprocess,tempfile
from pathlib import Path
import stat

class Held(Exception):pass
def need(value,code):
    if not value:raise Held(code)

def file_sha(path):
    info=Path(path).lstat()
    need(stat.S_ISREG(info.st_mode) and info.st_nlink==1,'public-package-file-held')
    with Path(path).open('rb') as source:return hashlib.file_digest(source,'sha256').hexdigest()

def require_public_only(env):
    forbidden=('ACTIONS_ID_TOKEN_REQUEST_TOKEN','ACTIONS_ID_TOKEN_REQUEST_URL','PRIVATE_DRIVE_ACCESS_TOKEN','PRIVATE_DRIVE_FOLDER_ID','GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_GHA_CREDS_PATH')
    need(not any(env.get(k) for k in forbidden),'public-package-private-capability-held')


FONT_SHA='7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c'
KEYRING=Path('/usr/share/keyrings/ubuntu-archive-keyring.gpg')
SOURCES="""Types: deb
URIs: https://archive.ubuntu.com/ubuntu
Suites: noble noble-updates
Components: main
Architectures: amd64
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg

Types: deb
URIs: https://security.ubuntu.com/ubuntu
Suites: noble-security
Components: main
Architectures: amd64
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg
"""
BASE='mcr.microsoft.com/playwright@sha256:65cefd09a5e943921ecd3a6e5414c603db2eb161e9eb48f2e2ccc63486dc7dc0'
PKG=re.compile(r'[a-z0-9][a-z0-9+.-]*(?::amd64)?')
VER=re.compile(r'[A-Za-z0-9.+:~_-]+')

def paragraphs(raw):
    out=[]
    for para in raw.strip().split('\n\n'):
        row={}
        for line in para.splitlines():
            if line and not line[0].isspace():
                need(': ' in line,'apt-package-metadata-held')
                key,value=line.split(': ',1);need(key not in row,'apt-package-metadata-held');row[key]=value
        if row:out.append(row)
    return out

def exact_signed_record(rows,package,version=None,sha=None):
    wanted=package.split(':',1)[0];matches=[]
    for row in rows:
        if row.get('Package')!=wanted or (version is not None and row.get('Version')!=version):continue
        if sha is not None and row.get('SHA256')!=sha:continue
        h=row.get('SHA256','');size=row.get('Size','');filename=row.get('Filename','')
        if not (re.fullmatch('[a-f0-9]{64}',h) and size.isdigit() and int(size)>0 and
                filename.startswith('pool/main/') and row.get('Architecture') in ('amd64','all') and VER.fullmatch(row.get('Version',''))):continue
        matches.append({k:row[k] for k in ('Package','Version','Architecture','SHA256','Size','Filename')})
    distinct={json.dumps(r,sort_keys=True) for r in matches}
    need(len(distinct)==1,'apt-exact-package-record-held')
    return json.loads(distinct.pop())

def simulation_rows(raw):
    rows={}
    for line in raw.splitlines():
        if line.startswith(('Remv ','Purg ')):raise Held('apt-simulation-removal-held')
        if not line.startswith('Inst '):continue
        m=re.match(r'^Inst (\S+)(?: \[[^\]]+\])? \((\S+) ',line)
        need(m and PKG.fullmatch(m[1]) and VER.fullmatch(m[2]) and m[1] not in rows,'apt-simulation-row-held')
        rows[m[1]]=m[2]
    need('poppler-utils' in rows and 'fonts-noto-cjk' in rows,'apt-simulation-top-level-held')
    return rows

def command(argv,*,cwd=None):
    result=subprocess.run(argv,cwd=cwd,env={'PATH':'/usr/sbin:/usr/bin:/sbin:/bin','LC_ALL':'C','DEBIAN_FRONTEND':'noninteractive'},
                          stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=False,timeout=240)
    need(result.returncode==0,'apt-public-command-held')
    return result.stdout.decode('utf-8')

def resolve(output):
    require_public_only(os.environ)
    # The external host wrapper must bind exact immutable image digest;
    # these checks additionally reject executing on a non-Noble environment.
    need(os.getuid()==0 and 'VERSION_CODENAME=noble' in Path('/etc/os-release').read_text() and
         command(['dpkg','--print-architecture']).strip()=='amd64' and KEYRING.is_file(),'apt-isolated-noble-held')
    output=Path(output);need(output.is_absolute() and not output.exists(),'apt-output-held')
    with tempfile.TemporaryDirectory(prefix='public-noble-apt-') as scratch:
        root=Path(scratch);root.chmod(0o755);lists=root/'lists';lists.mkdir();source=root/'sources.sources';source.write_text(SOURCES)
        apt_options=['-o',f'Dir::Etc::sourcelist={source}','-o','Dir::Etc::sourceparts=-',
                     '-o',f'Dir::State::lists={lists}','-o','Acquire::AllowInsecureRepositories=false',
                     '-o','Acquire::AllowDowngradeToInsecureRepositories=false','-o','APT::Get::AllowUnauthenticated=false',
                     '-o','Acquire::Check-Valid-Until=true','-o','Acquire::https::Timeout=30','-o','Acquire::Retries=2']
        command(['apt-get',*apt_options,'update'])
        releases=sorted(lists.glob('*_InRelease'))
        need({p.name for p in releases}=={'archive.ubuntu.com_ubuntu_dists_noble_InRelease',
            'archive.ubuntu.com_ubuntu_dists_noble-updates_InRelease',
            'security.ubuntu.com_ubuntu_dists_noble-security_InRelease'},'apt-official-release-roster-held')
        release_proofs=[]
        for release in releases:
            command(['gpgv','--keyring',str(KEYRING),str(release)])
            release_proofs.append({'name':release.name,'sha256':file_sha(release)})
        font=exact_signed_record(paragraphs(command(['apt-cache',*apt_options,'show','fonts-noto-cjk'])),
                                 'fonts-noto-cjk',sha=FONT_SHA)
        sim=command(['apt-get',*apt_options,'--simulate','--no-install-recommends','--reinstall','install',
                     'poppler-utils','fonts-noto-cjk='+font['Version']])
        planned=simulation_rows(sim)
        need(planned['fonts-noto-cjk']==font['Version'],'apt-font-version-held')
        output.mkdir(mode=0o700);records=[]
        for package,version in sorted(planned.items()):
            expected=exact_signed_record(paragraphs(command(['apt-cache',*apt_options,'show',package+'='+version])),package,version)
            staging=root/'download';staging.mkdir(mode=0o755)
            command(['apt-get',*apt_options,'download',package+'='+version],cwd=staging)
            files=list(staging.iterdir());need(len(files)==1 and files[0].suffix=='.deb','apt-download-roster-held')
            deb=files[0]
            need(file_sha(deb)==expected['SHA256'] and deb.stat().st_size==int(expected['Size']),'apt-download-byte-held')
            for field in ('Package','Version','Architecture'):
                need(command(['dpkg-deb','--field',str(deb),field]).strip()==expected[field],'apt-deb-identity-held')
            filename='font.deb' if expected['Package']=='fonts-noto-cjk' else expected['Package']+'_'+expected['Architecture']+'.deb'
            need(not (output/filename).exists(),'apt-download-name-held')
            shutil.move(deb,output/filename);staging.rmdir()
            records.append({**expected,'localName':filename})
        need(next(r for r in records if r['localName']=='font.deb')['SHA256']==FONT_SHA,'apt-font-byte-held')
        sums=''.join(r['SHA256']+'  '+r['localName']+'\n' for r in sorted(records,key=lambda r:r['localName']))
        (output/'SHA256SUMS').write_text(sums)
        return {'schema':'authenticated-public-noble-package-resolution-v1','requiredBase':BASE,
                'sourcePolicySHA256':hashlib.sha256(SOURCES.encode()).hexdigest(),'archiveKeyringSHA256':file_sha(KEYRING),
                'signedReleaseProofs':release_proofs,'packages':records,'manifestSHA256':hashlib.sha256(sums.encode()).hexdigest(),
                'packageInstallation':False,'privateSource':False}

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('output',type=Path);p.add_argument('receipt',type=Path);a=p.parse_args()
    receipt=resolve(a.output)
    with a.receipt.open('x') as f:json.dump(receipt,f,sort_keys=True,indent=2);f.write('\n')
