"""Build the portable Windows archive with only the browser game's runtime files."""
import hashlib, os, subprocess, zipfile
from datetime import datetime
from pathlib import Path
base=Path(__file__).resolve().parent
site=base.parent/'firefly'
out=base.parent.parent/datetime.now().strftime('Firefly-Windows-%Y%m%d-%H%M%S.zip')
compiler=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework/v4.0.30319/csc.exe'
assets={}
for f in sorted(site.rglob('*')):
    if not f.is_file(): continue
    path=f.relative_to(site).as_posix()
    # The old standalone prototype in ember/ is not part of the active game.
    if path.startswith('ember/'):continue
    assert f.suffix in {'.css','.js','.svg','.html','.woff2','.mp3','.json','.txt','.webp','.jpg'},path
    assert f.resolve().is_relative_to(site.resolve()) and path.isascii()
    assets['/firefly/'+path]=f
rsp=base/'files.rsp'
rsp.write_text(''.join('/resource:"'+os.path.relpath(p,base)+'",'+name+'\n' for name,p in assets.items()),encoding='ascii')
subprocess.run([str(compiler),'/nologo','/target:winexe','/platform:anycpu','/optimize+','/codepage:65001',
    '/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/out:Firefly.exe','@files.rsp','Launcher.cs'],cwd=base,check=True)
with zipfile.ZipFile(out,'x',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    z.write(base/'Firefly.exe','Firefly/Firefly.exe')
    z.writestr('Firefly/README.txt',(base/'README.txt').read_text(encoding='utf-8-sig').replace('\n','\r\n').encode('utf-8-sig'))
    for p in (site/'vendor').glob('*LICENSE.txt'):z.write(p,'Firefly/Licenses/'+p.name)
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
    z.extractall(base/'smoke'/'新玩家 测试')
print(out.name,len(assets),'resources;',out.stat().st_size,'bytes; sha256',hashlib.sha256(out.read_bytes()).hexdigest())

