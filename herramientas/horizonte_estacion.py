"""Prepara arte/estacion/horizonte.jpg: la foto «snow_field» de Poly Haven (CC0) sin la línea de árboles y con unos montes lejanos."""
import io, os, urllib.request, numpy as np; from PIL import Image
Image.MAX_IMAGE_PIXELS = None; U = 'https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/snow_field.jpg'
d = urllib.request.urlopen(urllib.request.Request(U, headers={'User-Agent': 'game-assets/1.0'})).read()
a = np.asarray(Image.open(io.BytesIO(d)).convert('RGB').resize((8192, 4096), Image.LANCZOS).crop((0, 1250, 8192, 2950))).astype(np.float32); W = 8192; r = np.random.default_rng(5)
def suave(v, k): p = np.pad(v, ((k, k), (0, 0)), 'wrap'); return np.stack([np.convolve(p[:, i], np.ones(2*k+1)/(2*k+1), 'same') for i in range(v.shape[1])], 1)[k:-k]
Y0, Y1, HZ = 690, 850, 812; cielo, nieve = suave(np.median(a[Y0-20:Y0], 0), 240), suave(np.median(a[Y1:Y1+20], 0), 240)
x = np.arange(W)/W*2*np.pi; onda = sum(np.sin(x*f+r.uniform(0, 6.28))/f**.8 for f in (5, 11, 23, 47, 97, 190, 370)); masa = np.clip(np.sin(x*3+1.1)*.7+np.sin(x*2+4)*.5, 0, 1); alto = np.clip(masa*26+onda*5*masa, 0, None)
for y in range(Y0, Y1):
    if y < HZ:
        t = (y-Y0)/(HZ-Y0); c = cielo*(1+.10*t)+4*t; m = np.clip(alto-(HZ-y), 0, 1.5)[:, None]/1.5; n = (r.random((W, 1))-.5)*3; monte = cielo*.80+nieve*.06+(np.sin(x*900+y*.6)*3)[:, None]; c = c*(1-m)+monte*m+n
    else: t = (y-HZ)/(Y1-HZ); c = nieve*(1.03-.03*t)+(r.random((W, 1))-.5)*5
    k = min(1, (y-Y0)/18, (Y1-y)/14); a[y] = a[y]*(1-k)+c*k
Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(os.path.join(os.path.dirname(__file__), '..', 'arte', 'estacion', 'horizonte.jpg'), quality=82, optimize=True)
