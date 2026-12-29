"""Descarga recursos CC0 de Poly Haven. python3 herramientas/polyhaven.py modelo:brass_candleholders textura:snow_02 hdri:moonlit_golf ..."""
import sys, os, json, urllib.request, io
from PIL import Image
def j(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent':'game-assets/1.0'})))
def b(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent':'game-assets/1.0'})).read()
R=os.path.join(os.path.dirname(__file__),'..','arte')
def jpg(d,ruta,lado,q=82):
    im=Image.open(io.BytesIO(d)).convert('RGB'); im.thumbnail((lado,lado),Image.LANCZOS); os.makedirs(os.path.dirname(ruta),exist_ok=True); im.save(ruta,quality=q,optimize=True)
for a in sys.argv[1:]:
    t,n=a.split(':')[:2]; lado=int((a.split(':')+['1024'])[2]) if a.count(':')>1 else 1024
    f=j('https://api.polyhaven.com/files/'+n)
    if t=='hdri': os.makedirs(R+'/hdri',exist_ok=True); open(f'{R}/hdri/{n}.hdr','wb').write(b(f['hdri']['1k']['hdr']['url']))
    elif t=='textura':
        k={x.lower():x for x in f}
        for d,c in (('diffuse','color'),('nor_gl','normal'),('arm','arm')): jpg(b(f[k[d]]['1k' if lado<=1024 else '2k']['jpg']['url']),f'{R}/texturas/{n}/{c}.jpg',lado)
    else:
        g=f['gltf']['1k']['gltf']; D=f'{R}/modelos/{n}'; os.makedirs(D+'/textures',exist_ok=True); open(f'{D}/{n}.gltf','wb').write(b(g['url']))
        for r,x in g['include'].items():
            d=b(x['url'])
            if r.endswith(('.jpg','.png')) :
                p=f'{D}/{r}'
                if r.endswith('.png'): im=Image.open(io.BytesIO(d)); im.thumbnail((lado,lado)); im.save(p)
                else: jpg(d,p,lado)
            else: open(f'{D}/{r}','wb').write(d)
    print(a, 'ok')
