"""Empacota o lobby para abrir localmente no navegador. Python 3, sem dependências."""
import re, base64
from pathlib import Path
root=Path(__file__).resolve().parent
vendor=root/'vendor'
from zipfile import ZipFile
import gzip

def unpack():
    assets = root / 'assets'
    data = root / 'data'
    data.mkdir(exist_ok=True)
    for name in ('cenario.zip','oficina.zip'):
        with ZipFile(assets / name) as archive:
            for item in archive.namelist():
                dest = (root / item).resolve()
                if dest.parent not in (data, vendor):
                    raise ValueError(f'Destino inválido em {name}')
                if not dest.exists():
                    dest.write_bytes(archive.read(item))
    if not (data / 'templario.glb').exists():
        (data / 'templario.glb').write_bytes((assets / 'templario.glb').read_bytes())
    if not (data / 'reliquias.gz').exists():
        raw = (assets / 'reliquias.bin').read_bytes()
        (data / 'reliquias.gz').write_bytes(gzip.compress(raw,compresslevel=6,mtime=0))

unpack()
def wrap(file,field):
 s=(vendor/(file+'.js')).read_text(encoding='utf8')
 s=s.replace('export function','function')
 s=re.sub(r"import\s*\{(.*?)\}\s*from\s*'three';",lambda k:'const {'+k.group(1).replace(' as ',':')+'}=THREE;',s,flags=re.S)
 s=re.sub(r"import \{ toTrianglesDrawMode \} from .+?;",'',s)
 s=re.sub(r'export\s*\{.*?\};','window.'+field+'='+field+';',s,flags=re.S)
 return '\n;(()=>{'+s+'})();\n'
lib=(vendor/'three.min.js').read_text(encoding='utf8')+wrap('BufferGeometryUtils','toTrianglesDrawMode')+wrap('GLTFLoader','GLTFLoader')
def asset(m):
 p=root/'data'/m[1]
 return p.read_text(encoding='utf8') if p.suffix=='.json' else base64.b64encode(p.read_bytes()).decode()
def source(name):return (root/'app'/name).read_text(encoding='utf8')
html=source('lobby.html').replace('/*estilo*/',source('lobby.css')).replace('/*jogo*/','\n'.join(source(s+'.js') for s in ['base','forja','efeitos','abadia','atores','movimento','controle'])).replace('/*motor*/',lib).replace('/*creditos*/','\n'.join(s.read_text(encoding='utf8') for s in sorted(vendor.glob('*.txt'))))
html=re.sub(r'@@([\w.]+)@@',asset,html)
out=root/'out';out.mkdir(exist_ok=True)
(out/'Select.html').write_bytes(html.encode('utf8'))
