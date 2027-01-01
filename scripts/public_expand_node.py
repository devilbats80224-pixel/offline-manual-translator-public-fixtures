"""Extract the already SHA-verified public Node archive without external xz."""
import pathlib,sys,tarfile
ROOT='node-v24.22.3-linux-x64'
def expand(archive,destination,root=ROOT):
    destination=pathlib.Path(destination)
    if destination.exists():raise ValueError('fresh destination required')
    destination.mkdir()
    with tarfile.open(archive,'r:xz') as tar:
        members=tar.getmembers()
        if not members or any(m.name.split('/')[0]!=root for m in members):
            raise ValueError('unexpected Node archive root')
        tar.extractall(destination,members=members,filter='data')
    if not (destination/root/'bin/node').is_file():raise ValueError('Node binary absent')
    return destination/root
if __name__=='__main__':
    expanded=expand(sys.argv[1],sys.argv[2])
    expanded.rename(sys.argv[3])
