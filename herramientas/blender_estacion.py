"""Modelos de «Punto Triple» hechos con Blender (bpy). python3 herramientas/blender_estacion.py [pieza ...]
Convenio al modelar: X derecha, Z arriba, el frente de cada máquina mira a -Y (en three.js, a +z). Metros."""
import bpy, bmesh, sys, os, math
from math import pi, sin, cos, tan
from mathutils import Vector as V, Matrix, Euler
SAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'arte', 'estacion')
bpy.ops.wm.read_factory_settings(use_empty=True)
BASE = {'pared': (.8,.8,.76), 'techo': (.7,.7,.68), 'suelo': (.1,.1,.11), 'chapa': (.4,.42,.45), 'acero': (.6,.6,.62), 'cobre': (.8,.42,.25), 'naranja': (.85,.25,.06), 'amarillo': (.9,.65,.1), 'negro': (.03,.03,.035), 'goma': (.05,.05,.05), 'verde': (.15,.3,.25), 'azul': (.12,.25,.4), 'rojo': (.6,.06,.04), 'blanco': (.85,.85,.82), 'vidrio': (.8,.95,1), 'luz': (1,1,1), 'luzala': (1,1,1), 'brasa': (1,.4,.1), 'escarcha': (.9,.95,1), 'tierra': (.12,.08,.05), 'laton': (.75,.55,.2), 'frio': (.3,.6,1), 'calor': (1,.3,.1)}
class K:
    def __init__(s): s.g = {}
    def bm(s, g, m): return s.g.setdefault(g, {}).setdefault(m, bmesh.new())
    def mete(s, g, m, b, mat=None):
        if mat: b.transform(mat)
        me = bpy.data.meshes.new('t'); b.to_mesh(me); b.free(); s.bm(g, m).from_mesh(me); bpy.data.meshes.remove(me)
    def caja(s, g, m, c, t, bis=.012, rot=(0,0,0), seg=2):
        b = bmesh.new(); bmesh.ops.create_cube(b, size=1); b.transform(Matrix.Diagonal((*t,1)))
        if bis: bmesh.ops.bevel(b, geom=b.edges[:], offset=min(bis, min(t)*.45), segments=seg, affect='EDGES', profile=.6)
        s.mete(g, m, b, Matrix.Translation(c) @ Euler(rot).to_matrix().to_4x4())
    def torno(s, g, m, perfil, o=(0,0,0), eje='x', a0=0, a1=2*pi, n=48):
        """perfil: [(a_lo_largo, radio)]; revoluciona entre a0 y a1."""
        b = bmesh.new(); ent = abs(a1-a0-2*pi) < 1e-6; k = n if ent else n+1; filas = []
        for (x, r) in perfil: filas.append([b.verts.new((x, r*cos(a0+(a1-a0)*i/n), r*sin(a0+(a1-a0)*i/n))) for i in range(k)])
        for f, h in zip(filas, filas[1:]):
            for i in range(n):
                j = (i+1) % k
                try: b.faces.new((f[i], f[j], h[j], h[i]))
                except ValueError: pass
        bmesh.ops.remove_doubles(b, verts=b.verts[:], dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces[:])
        R = {'x': Matrix.Identity(4), 'y': Matrix.Rotation(pi/2, 4, 'Z'), 'z': Matrix.Rotation(-pi/2, 4, 'Y')}[eje]
        s.mete(g, m, b, Matrix.Translation(o) @ R)
    def pared_torno(s, g, m, perfil, gr, **k):
        """Carcasa con grosor: perfil exterior + interior cerrados."""
        s.torno(g, m, perfil + [(x, r-gr) for x, r in reversed(perfil)] + [perfil[0]], **k)
        if 'a1' in k and abs(k['a1']-k.get('a0',0)-2*pi) > 1e-6:   # tapas del corte
            for a in (k.get('a0',0), k['a1']):
                b = bmesh.new(); e = [b.verts.new((x, r*cos(a), r*sin(a))) for x, r in perfil]; i = [b.verts.new((x, (r-gr)*cos(a), (r-gr)*sin(a))) for x, r in perfil]
                for q in range(len(e)-1): b.faces.new((e[q], e[q+1], i[q+1], i[q]))
                R = {'x': Matrix.Identity(4), 'y': Matrix.Rotation(pi/2, 4, 'Z'), 'z': Matrix.Rotation(-pi/2, 4, 'Y')}[k.get('eje','x')]
                s.mete(g, 'naranja', b, Matrix.Translation(k.get('o',(0,0,0))) @ R)
    def cil(s, g, m, p, q, r, r2=None, n=24, bis=.006):
        p, q = V(p), V(q); L = (q-p).length; r2 = r if r2 is None else r2; b_ = min(bis, L*.4, r*.4)
        M = Matrix.Translation(p) @ (q-p).to_track_quat('X', 'Z').to_matrix().to_4x4()
        b = K(); b.torno('t', 't', [(0,0),(0,max(r-b_,0)),(b_,r),(L-b_,r2),(L,max(r2-b_,0)),(L,0)], n=n); x = b.g['t']['t']; s.mete(g, m, x, M)
    def tubo(s, g, m, pts, r, n=12, codo=.12, tapas=True):
        P = [V(p) for p in pts]; C = [P[0]]
        for a, b, c in zip(P, P[1:], P[2:]):
            d = min(codo, (b-a).length*.45, (c-b).length*.45); u, w = (a-b).normalized(), (c-b).normalized()
            for i in range(7): t = i/6; C.append((b+u*d)*(1-t)**2 + b*2*t*(1-t) + (b+w*d)*t*t)
        C.append(P[-1]); b = bmesh.new(); up = None; F = []
        for i, c in enumerate(C):
            t = (C[min(i+1,len(C)-1)]-C[max(i-1,0)]).normalized()
            if up is None: up = t.orthogonal().normalized()
            up = (up - t*up.dot(t)).normalized(); w = t.cross(up); F.append([b.verts.new(c + (up*cos(2*pi*j/n)+w*sin(2*pi*j/n))*r) for j in range(n)])
        for f, h in zip(F, F[1:]):
            for j in range(n): b.faces.new((f[j], f[(j+1)%n], h[(j+1)%n], h[j]))
        if tapas: b.faces.new(F[0][::-1]); b.faces.new(F[-1])
        bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); s.mete(g, m, b)
    def espiral(s, g, m, c, R, r, vueltas, alto, eje="z", n=7, pv=20):
        pts = []
        for i in range(int(vueltas*pv)+1):
            a = 2*pi*i/pv; h = alto*i/(vueltas*pv); p = {'z': (R*cos(a), R*sin(a), h), 'x': (h, R*cos(a), R*sin(a))}[eje]; pts.append(V(c)+V(p))
        s.tubo(g, m, pts, r, n=n, codo=0.001)
    def brida(s, g, p, q, r, m='acero', n=8):
        p, q = V(p), V(q); s.cil(g, m, p, q, r, n=32); u = (q-p).normalized(); a = u.orthogonal().normalized(); w = u.cross(a)
        for i in range(n): d = (a*cos(2*pi*i/n)+w*sin(2*pi*i/n))*r*.84; s.cil(g, 'negro', p+d-u*.012, q+d+u*.012, .011, n=6, bis=0)
    def alabes(s, g, m, x, r0, r1, n, cuerda, giro, o=(0,0,0), gr=.006):
        for i in range(n):
            b = bmesh.new(); v = []
            for r, gi, cu in ((r0, giro*.6, cuerda), (r1, giro*1.25, cuerda*.85)):
                for k, (u, e) in enumerate(((-.5,0),(-.1,gr),(.5,0),(-.1,-gr*.4))): v.append(b.verts.new((cu*u*cos(gi)-e*sin(gi), cu*u*sin(gi)+e*cos(gi), r)))
            for k in range(4): b.faces.new((v[k], v[(k+1)%4], v[4+(k+1)%4], v[4+k]))
            b.faces.new(v[4:]); s.mete(g, m, b, Matrix.Translation(V(o)+V((x,0,0))) @ Matrix.Rotation(2*pi*i/n, 4, 'X'))
    def volante(s, g, m, c, R, eje='y', r=.014):
        A = {'y': (V((1,0,0)), V((0,0,1)), V((0,1,0))), 'x': (V((0,1,0)), V((0,0,1)), V((1,0,0))), 'z': (V((1,0,0)), V((0,1,0)), V((0,0,1)))}[eje]; c = V(c)
        s.tubo(g, m, [c+(A[0]*cos(2*pi*i/32)+A[1]*sin(2*pi*i/32))*R for i in range(33)], r, n=8, codo=.001, tapas=False)
        for i in range(5): s.cil(g, m, c, c+(A[0]*cos(2*pi*i/5)+A[1]*sin(2*pi*i/5))*R, r*.7, n=8, bis=0)
        s.cil(g, m, c-A[2]*.02, c+A[2]*.02, r*2.2, n=16)
    def exporta(s, nombre):
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
        for g, ms in s.g.items():
            me = bpy.data.meshes.new(g); b = bmesh.new()
            for i, (m, x) in enumerate(ms.items()):
                mt = bpy.data.materials.get(m) or bpy.data.materials.new(m); mt.use_nodes = True; bs = next((q for q in mt.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'), None)
                if bs: bs.inputs['Base Color'].default_value = (*BASE[m], 1)
                me.materials.append(mt); t = bpy.data.meshes.new('t'); x.to_mesh(t); n0 = len(b.faces); b.from_mesh(t); b.faces.ensure_lookup_table(); bpy.data.meshes.remove(t)
                for f in b.faces[n0:]: f.material_index = i
            uv = b.loops.layers.uv.new('UVMap')
            for f in b.faces:                                # proyección cúbica en metros
                f.smooth = True; n = f.normal; a = max(range(3), key=lambda i: abs(n[i]))
                for l in f.loops: c = l.vert.co; l[uv].uv = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[a]
            b.to_mesh(me); b.free(); me.set_sharp_from_angle(angle=math.radians(38)); o = bpy.data.objects.new(g, me); bpy.context.scene.collection.objects.link(o)
            if g in s.centros:                               # pivote propio para animar
                c = V(s.centros[g]); me.transform(Matrix.Translation(-c)); o.location = c
        f = os.path.join(SAL, nombre+'.glb'); bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_yup=True, export_apply=False, export_animations=False)
        print(nombre, round(os.path.getsize(f)/1024), 'KB', sum(len(m.polygons) for m in bpy.data.meshes if m.users), 'caras')
    centros = {}
def nuevo(**c): k = K(); k.centros = c; return k

ANCHO, FONDO, ALTO, PAS, PUERTA, HP = 8.0, 9.0, 3.5, 2.4, 1.2, 2.12
HX, HZ, HH = 5.0, 3.6, 2.7
BASE.update(friso=(.45,.52,.5), marco=(.7,.72,.7), madera=(.6,.5,.38), tubo=(1,1,1), lona=(.3,.3,.3))
def muro(k, p0, p1, alto, hueco=None, friso=1.1, paso=1.2, gr=.1):
    """Pared p0→p1 en planta; la cara vista queda a la izquierda. hueco=(s0,s1,z0,z1). Abajo friso pintado de otro tono."""
    p0, p1 = V((*p0,0)), V((*p1,0)); L = (p1-p0).length; u = (p1-p0)/L; ang = math.atan2(u.y, u.x); nor = V((-u.y, u.x, 0))
    cortes = [0, L] + ([hueco[0], hueco[1]] if hueco else []); n = max(1, round(L/paso)); cortes += [L*i/n for i in range(1,n) if not hueco or not (hueco[0]-.25 < L*i/n < hueco[1]+.25)]; cortes = sorted(set(cortes))
    for a, b in zip(cortes, cortes[1:]):
        c = p0+u*(a+b)/2; dentro = hueco and a >= hueco[0]-1e-6 and b <= hueco[1]+1e-6
        for z0, z1 in ([(0,hueco[2]),(hueco[3],alto)] if dentro else [(0,alto)]):
            for m, q0, q1 in (('friso',z0,min(z1,friso)),('pared',max(z0,friso),z1)):
                if q1-q0 > .01: k.caja('fijo', m, c-nor*gr/2+V((0,0,(q0+q1)/2)), (b-a-.004, gr, q1-q0), 0, (0,0,ang))
        if a > 0 and not (hueco and abs(a-hueco[1]) < 1e-6): k.caja('fijo','junta', p0+u*a+nor*.002+V((0,0,alto/2)), (.02,.006,alto), 0, (0,0,ang)) if not dentro and not (hueco and abs(a-hueco[0])<1e-6) else None
    tr = [(0,L)] if not hueco or hueco[2] > .2 else [(0,hueco[0]),(hueco[1],L)]
    for a, b in tr: k.caja('fijo','negro', p0+u*(a+b)/2+nor*.01+V((0,0,.05)), (b-a,.02,.1), .003, (0,0,ang)); k.caja('fijo','marco', p0+u*(a+b)/2+nor*.006+V((0,0,friso)), (b-a,.012,.03), .003, (0,0,ang)) if not hueco or hueco[2]>friso or hueco[2]<.2 else None
BASE['junta'] = (.5,.5,.48)
def ventana(k, p0, p1, z0, z1, hojas, gr=.24):
    """Marco, alféizar y cristales entre p0 y p1; la izquierda de p0→p1 es el interior."""
    p0, p1 = V((*p0,0)), V((*p1,0)); L = (p1-p0).length; u = (p1-p0)/L; ang = math.atan2(u.y, u.x); nor = V((-u.y, u.x, 0)); m = (p0+p1)/2; C = lambda g,mt,s,d,z,t,b=.006: k.caja(g,mt,m+u*s+nor*d+V((0,0,z)),t,b,(0,0,ang))
    for z in (z0,z1): C('fijo','marco',0,-gr/2,z,(L+.06,gr,.05))
    for s in (-L/2,L/2): C('fijo','marco',s,-gr/2,(z0+z1)/2,(.05,gr,z1-z0))
    for i in range(1,hojas): C('fijo','marco',-L/2+L*i/hojas,-gr*.6,(z0+z1)/2,(.07,.07,z1-z0))
    for i in range(hojas):
        s=-L/2+L*(i+.5)/hojas
        for z in (z0+.05,z1-.05): C('fijo','marco',s,-gr*.6,z,(L/hojas,.05,.05))
        C('fijo','goma',s,-gr*.62,z0+.082,(L/hojas-.08,.03,.014),0); C('fijo','goma',s,-gr*.62,z1-.082,(L/hojas-.08,.03,.014),0)
    C('fijo','marco',0,.05,z0-.01,(L+.16,.16,.035)); C('cristal','vidrio',0,-gr*.62,(z0+z1)/2,(L,.008,z1-z0),0)
def pantalla(k, x, y, z, largo, eje='y'):
    """Pantalla de dos fluorescentes."""
    t = (.3,largo,.05) if eje=='y' else (largo,.3,.05); k.caja('fijo','blanco',(x,y,z),t,.008); k.caja('fijo','blanco',(x,y,z-.03),(.12,largo-.04,.03) if eje=='y' else (largo-.04,.12,.03),.004)
    for d in (-.1,.1):
        a,b = ((x+d,y-largo/2+.05,z-.05),(x+d,y+largo/2-.05,z-.05)) if eje=='y' else ((x-largo/2+.05,y+d,z-.05),(x+largo/2-.05,y+d,z-.05)); k.cil('luz','luz',a,b,.016,n=10,bis=0)
        for q in (a,b): k.caja('fijo','blanco',q,(.04,.04,.05),.004)
def marco(k, y, ancho=PUERTA, alto=HP):
    for x in (-1,1): k.caja('fijo','marco',(x*(ancho/2+.04),y,alto/2),(.08,.2,alto),.008)
    k.caja('fijo','marco',(0,y,alto+.04),(ancho+.16,.2,.08),.008); k.caja('fijo','acero',(0,y,.006),(ancho,.24,.012),.002)
def sala(nombre='sala', v=(-1.65,-3.4,1.18,2.42), hojas=2):
    k = nuevo(); A, F, H = ANCHO/2, FONDO, ALTO
    k.caja('fijo','suelo',(0,F/2,-.05),(ANCHO,F,.1),0)
    y0,y1,z0,z1 = -v[0],-v[1],v[2],v[3]; muro(k,(A,0),(A,F),H,(y0,y1,z0,z1)); ventana(k,(A,y0),(A,y1),z0,z1,hojas); muro(k,(A,F),(-A,F),H); muro(k,(-A,F),(-A,0),H); muro(k,(-A,0),(A,0),H,(A-PUERTA/2,A+PUERTA/2,0,HP))
    k.caja('fijo','techo',(0,F/2,H+.05),(ANCHO,F,.1),0); marco(k,.05)
    for i in range(4): y=1.1+i*2.25; k.caja('fijo','marco',(0,y,H-.05),(ANCHO,.09,.012),0); k.caja('fijo','marco',(0,y,H-.11),(ANCHO,.012,.12),0); k.caja('fijo','marco',(0,y,H-.17),(ANCHO,.09,.012),0)
    x=-3.55; k.caja('fijo','acero',(x,F/2,H-.36),(.3,F-.1,.012),0); [k.caja('fijo','acero',(x+s*.15,F/2,H-.335),(.008,F-.1,.05),0) for s in (-1,1)]
    for j in range(5): k.cil('fijo',('goma','goma','lona','goma','negro')[j],(x-.1+j*.045,.05,H-.335),(x-.1+j*.045,F-.05,H-.335),.016+.004*(j%3),n=8,bis=0)
    for i in range(4): y=1.1+i*2.25; [k.caja('fijo','acero',(x+s*.15,y,H-.26),(.012,.02,.2),0) for s in (-1,1)]
    k.cil('fijo','lona',(3.62,.05,H-.32),(3.62,F-.05,H-.32),.06,n=16,bis=0); k.cil('fijo','acero',(3.45,.05,H-.3),(3.45,F-.05,H-.3),.024,n=12,bis=0)
    for i in range(3):
        for x in (-1.35,1.35): pantalla(k,x,1.5+i*2.7,H-.2,1.5)
    k.caja('fijo','acero',(-.95,-.0+.012,1.25),(.09,.02,.13),.006); k.caja('fijo','blanco',(-.95,.03,1.25),(.03,.02,.05),.004)      # interruptor
    k.caja('fijo','negro',(3.0,F-.1,2.6),(.8,.02,.5),0); [k.caja('fijo','acero',(3.0,F-.12,2.4+i*.07),(.78,.03,.012),0,(.5,0,0)) for i in range(7)]
    P, B = PAS, PUERTA/2+.12
    k.caja('fijo','suelo',(0,-P/2,-.05),(2*B,P,.1),0); k.caja('fijo','techo',(0,-P/2,2.35),(2*B,P,.1),0); muro(k,(B,-P),(B,0),2.3); muro(k,(-B,0),(-B,-P),2.3); pantalla(k,0,-P/2,2.29,1.1); k.exporta(nombre)
def sala_verde(): sala('sala_verde', (-1.0,-6.4,.95,2.6), 4)
def hub():
    k = nuevo(); X, Y, H = HX, HZ, HH
    k.caja('fijo','suelo',(0,0,-.05),(2*X,2*Y,.1),0); k.caja('fijo','techo',(0,0,H+.05),(2*X,2*Y,.1),0)
    v0,v1,z0,z1 = -2.3,1.9,.92,2.12
    muro(k,(X,Y),(-X,Y),H,(X-v1,X-v0,z0,z1),friso=.9); ventana(k,(v1,Y),(v0,Y),z0,z1,3,.3)
    muro(k,(X,-Y),(X,Y),H,(Y-PUERTA/2,Y+PUERTA/2,0,HP),friso=.9); muro(k,(-X,Y),(-X,-Y),H,(Y-PUERTA/2,Y+PUERTA/2,0,HP),friso=.9); muro(k,(-X,-Y),(X,-Y),H,(X+2.6-PUERTA/2,X+2.6+PUERTA/2,0,HP),friso=.9)
    for i in range(5): k.caja('fijo','junta',(-X+2*X*(i+.5)/5,0,H-.002),(.025,2*Y,.008),0)
    for x in (-2.2,1.8): pantalla(k,x,.4,H-.03,1.5,'x')
    # radiador bajo la ventana y tubo
    for i in range(16): k.caja('fijo','blanco',(-1.4+i*.075,Y-.11,.47),(.05,.09,.5),.018)
    k.cil('fijo','blanco',(-1.45,Y-.11,.26),(-.2,Y-.11,.26),.018,n=10,bis=0); k.cil('fijo','blanco',(-1.45,Y-.11,.68),(-.2,Y-.11,.68),.018,n=10,bis=0); k.tubo('fijo','blanco',[(-.2,Y-.11,.26),(-.05,Y-.11,.26),(-.05,Y-.05,.16),(4.95,Y-.05,.16)],.012,n=8)
    # mesa de trabajo de tablero y patas de tubo
    k.caja('mesa','madera',(0,-.1,.735),(1.9,.85,.03),.004); k.caja('mesa','negro',(0,-.1,.733),(1.908,.858,.02),.002)
    for sx in (-1,1):
        for sy in (-1,1): k.cil('mesa','acero',(sx*.86,-.1+sy*.34,0),(sx*.86,-.1+sy*.34,.72),.018,n=12,bis=0)
        k.cil('mesa','acero',(sx*.86,-.44,.7),(sx*.86,.24,.7),.014,n=10,bis=0)
    for y in (-.44,.24): k.cil('mesa','acero',(-.86,y,.7),(.86,y,.7),.014,n=10,bis=0)
    # percha junto a la puerta de la turbina
    k.caja('fijo','madera',(4.1,-Y+.015,1.65),(1.1,.025,.12),.004); [k.tubo('fijo','acero',[(3.7+i*.27,-Y+.03,1.68),(3.7+i*.27,-Y+.1,1.66),(3.7+i*.27,-Y+.11,1.71)],.007,n=6,codo=.02) for i in range(4)]
    k.caja('fijo','acero',(-4.985,-.95,1.25),(.02,.09,.13),.006); k.caja('fijo','blanco',(-4.965,-.95,1.25),(.02,.03,.05),.004)
    k.exporta('hub')
def puerta():
    W, H_ = PUERTA-.02, HP-.02; k = nuevo(); k.caja('fijo','hojapuerta',(0,0,H_/2),(W,.07,H_),.006)
    k.caja('fijo','acero',(0,-.038,.14),(W-.06,.004,.24),0); k.caja('fijo','marco',(0,-.036,1.55),(.42,.02,.42),.006); k.caja('cristal','vidrio',(0,-.048,1.55),(.34,.006,.34),0); k.caja('fijo','goma',(0,-.045,1.55),(.36,.004,.36),0)
    for z in (.35,1.75): k.caja('fijo','acero',(-W/2+.09,-.045,z),(.18,.02,.05),.004)
    k.caja('fijo','acero',(W/2-.1,-.045,1.05),(.05,.02,.24),.005); k.tubo('fijo','acero',[(W/2-.1,-.05,1.1),(W/2-.1,-.1,1.1),(W/2-.24,-.1,1.1)],.011,n=10,codo=.02); k.exporta('puerta')
BASE['hojapuerta'] = (.6,.65,.62)
def exterior():
    """Lo que se ve por las ventanas: hilera de banderas, bidones y un contenedor."""
    import random; r = random.Random(4); k = nuevo(); g = -1.1
    for i in range(12): x, y = -9+i*3.1+r.uniform(-.3,.3), 16+i*4.6; t=r.uniform(-.09,.09); k.cil('fijo','madera',(x,y,g-.1),(x+t,y,g+2.1),.018,n=6,bis=0); k.caja('fijo','rojo' if i%4==0 else 'negro',(x+t+.2,y,g+1.92),(.38,.012,.26),0,(0,r.uniform(-.1,.25),r.uniform(-.5,.5)))
    cx, cy = 5.2, 21; k.caja('fijo','rojo',(cx,cy,g+1.45),(6.06,2.44,2.55),.01,(0,0,.22)); M = Matrix.Translation((cx,cy,g+1.45)) @ Matrix.Rotation(.22,4,'Z')
    for i in range(27): p = M @ V((-2.86+i*.22,-1.24,0)); k.caja('fijo','rojo',p,(.1,.05,2.3),.012,(0,0,.22))
    for z in (-1.25,1.25): p = M @ V((0,-1.25,z)); k.caja('fijo','rojo',p,(6.1,.08,.14),.01,(0,0,.22))
    for i in range(6): x, y = -4.6+(i%3)*.66+r.uniform(-.05,.05), 12.5+(i//3)*.7; k.torno('fijo','azul' if i in (1,4) else 'negro',[(0,0),(0,.29),(.3,.29),(.31,.3),(.33,.29),(.57,.29),(.58,.3),(.6,.29),(.88,.29),(.86,.27),(.86,0)],o=(x,y,g-.06-.1*r.random()),eje='z',n=24)
    x, y = -14, 26; k.cil('fijo','acero',(x,y,g),(x,y,g+7),.045,n=8,bis=0); [k.tubo('fijo','acero',[(x,y,g+5.6),(x+2.6*cos(a),y+2.6*sin(a),g)],.007,n=4) for a in (0,2.1,4.2)]; k.caja('fijo','acero',(x,y,g+6.6),(1.3,.04,.04),0); k.caja('fijo','blanco',(x,y-.1,g+4.4),(.4,.2,.5),.01)
    k.exporta('exterior')
def m_humedo():
    k = nuevo(ventilador=(-2.75,-.02,1.62)); z=1.62
    k.caja('fijo','chapa',(-1.2,.35,z+.52),(4.2,.72,.04),.01); k.caja('fijo','chapa',(-1.2,.35,z-.52),(4.2,.72,.04),.01); k.caja('fijo','chapa',(-1.2,.7,z),(4.2,.04,1.04),.01)
    for x in (-3.3,-2.2,-.95,.25,.9): k.caja('fijo','naranja',(x,.35,z),(.05,.78,1.12),.01) if x in (-3.3,.9) else [k.caja('fijo','acero',(x,-.01,z+d*.5),(.05,.05,.1),.01) for d in (-1,1)]
    k.caja('cristal','vidrio',(-1.2,-.01,z),(4.15,.015,1.0),0)
    k.torno('fijo','negro',[(-.05,.44),(-.05,.5),(.12,.5),(.12,.44),(-.05,.44)],o=(-2.75,.35,z),eje='x',n=40); k.centros['ventilador']=(-2.75,.35,z)
    k.alabes('ventilador','negro',0,.08,.42,6,.2,.7,o=(-2.75,.35,z),gr=.012); k.torno('ventilador','acero',[(-.08,0),(-.08,.09),(.08,.09),(.08,0)],o=(-2.75,.35,z),n=24)
    def bateria(x,m,g):
        for y in (.15,.35,.55):
            pts=[]
            for i in range(9): zz=z-.42+i*.105; pts+= [(x-.0,y,zz)] ; 
            for i in range(9): k.cil(g,m,(x-.2,y,z-.42+i*.105),(x+.2,y,z-.42+i*.105),.022,n=10,bis=0)
        for i in range(14): k.caja(g,'acero',(x-.19+i*.029,.35,z),(.004,.6,.96),0)
    bateria(-1.6,'frio','fria'); bateria(-.35,'calor','caliente')
    k.caja('fijo','acero',(-1.6,.35,z-.56),(.9,.78,.06),.02); k.tubo('fijo','cobre',[(-1.6,.35,z-.58),(-1.6,.35,.75),(-1.6,-.1,.75),(-1.6,-.1,.55)],.03,n=12); k.torno('fijo','vidrio',[(0,0),(0,.14),(.42,.15)],o=(-1.6,-.1,.1),eje='z',n=28); k.centros['agua']=(-1.6,-.1,.11); k.torno('agua','frio',[(0,0),(0,.13),(.38,.135),(.38,0)],o=(-1.6,-.1,.11),eje='z',n=28)
    for x in (-3.1,-.95,.7):
        for y in (.05,.65): k.cil('fijo','acero',(x,y,0),(x,y,z-.53),.03,bis=0)
    k.tubo('fijo','acero',[(.92,.35,z),(1.35,.35,z),(1.35,.35,2.75),(3.3,.35,2.75)],.24,n=24,codo=.4); [k.caja('fijo','negro',(1.9+i*.6,.35,2.5),(.34,.2,.04),.01) for i in range(3)]
    # bancales del invernadero
    for y,h in ((-.05,.62),):
        k.caja('fijo','acero',(2.4,.2,h),(2.3,1.3,.06),.02); k.caja('fijo','blanco',(2.4,-.42,h+.14),(2.3,.05,.26),.01); k.caja('fijo','blanco',(2.4,.82,h+.14),(2.3,.05,.26),.01); [k.caja('fijo','blanco',(x,.2,h+.14),(.05,1.25,.26),.01) for x in (1.27,3.53)]; k.caja('fijo','tierra',(2.4,.2,h+.13),(2.2,1.2,.2),0)
        for x in (1.4,3.4):
            for yy in (-.3,.7): k.cil('fijo','acero',(x,yy,0),(x,yy,h),.03,bis=0)
    k.caja('fijo','chapa',(2.4,.2,2.25),(2.2,.5,.08),.02); k.caja('cultivo','luz',(2.4,.2,2.2),(2.05,.36,.02),.004)
    k.exporta('m_humedo')
def m_fases():
    k = nuevo(volante=(-2.05,-.42,1.0), ventilador=(.25,-.2,2.35))
    k.caja('fijo','negro',(0,.1,.05),(6.6,1.3,.1),.02)
    # compresor (izquierda)
    k.caja('fijo','verde',(-2.3,.1,.62),(1.0,.72,.9),.06)
    for x in (-2.52,-2.08): k.cil('fijo','verde',(x,.1,1.05),(x,.1,1.5),.17,n=28); [k.torno('fijo','verde',[(z,.17),(z,.215),(z+.016,.215),(z+.016,.17)],o=(x,.1,0),eje='z',n=28) for z in (1.1,1.17,1.24,1.31,1.38,1.45)]; k.cil('fijo','acero',(x,.1,1.5),(x,.1,1.56),.19,n=28)
    k.volante('volante','naranja',(-2.05,-.42,1.0),.36,'y',.032); k.cil('volante','acero',(-2.05,-.46,1.0),(-2.05,-.2,1.0),.05)
    # condensador (arriba)
    k.caja('fijo','chapa',(.25,.2,2.35),(2.3,.5,1.0),.03); k.torno('fijo','negro',[(-.06,.46),(-.06,.42),(.1,.42),(.1,.46),(-.06,.46)],o=(.25,-.08,2.35),eje='y',n=48)
    k.torno('ventilador','negro',[(-.06,0),(-.06,.08),(.04,.08),(.04,0)],o=(.25,-.2,2.35),eje='y',n=24)
    for i in range(5):
        a=2*pi*i/5; b=bmesh.new(); v=[b.verts.new(p) for p in ((.07,.02,-.06),(.4,.05,-.1),(.4,-.05,.1),(.07,-.02,.06))]; b.faces.new(v); b.faces.new([b.verts.new(q.co+V((0,.006,0))) for q in v][::-1]); k.mete('ventilador','negro',b,Matrix.Translation((.25,-.2,2.35))@Matrix.Rotation(a,4,'Y'))
    for i in range(8): k.cil('fijo','calor',(-1.05,-.03,1.92+i*.12),(-.35,-.03,1.92+i*.12),.024,n=10,bis=0); k.cil('fijo','calor',(.85,-.03,1.92+i*.12),(1.55,-.03,1.92+i*.12),.024,n=10,bis=0)
    for x0 in (-1.0,.9): [k.caja('fijo','acero',(x0+i*.045,-.03,2.35),(.005,.09,.98),0) for i in range(14)]
    # depósito de líquido y válvula (derecha)
    k.torno('fijo','laton',[(0,0),(.03,.14),(.12,.18),(.62,.18),(.71,.14),(.74,0)],o=(2.45,.1,1.2),eje='z',n=32); k.torno('fijo','laton',[(-.16,.03),(-.14,.08),(-.05,.05),(0,.1),(.05,.05),(.14,.08),(.16,.03)],o=(2.45,.1,.86),eje='z',n=24); k.cil('fijo','laton',(2.45,.1,.86),(2.45,-.12,.86),.035); k.volante('fijo','rojo',(2.45,-.14,.86),.085,'y',.01)
    # evaporador (abajo, dentro de cámara)
    k.caja('fijo','blanco',(.25,.45,.72),(2.6,.06,1.05),.02); k.caja('fijo','blanco',(.25,.15,.17),(2.6,.66,.06),.02); k.caja('fijo','blanco',(.25,.15,1.27),(2.6,.66,.06),.02); [k.caja('fijo','blanco',(.25+s*1.3,.15,.72),(.06,.66,1.16),.02) for s in (-1,1)]
    k.caja('cristal','vidrio',(.25,-.17,.72),(2.5,.012,1.02),0)
    for i in range(8): k.cil('evap','frio',(-.95,.15,.32+i*.115),(1.45,.15,.32+i*.115),.026,n=10,bis=0)
    [k.caja('evap','acero',(-.9+i*.058,.15,.72),(.005,.2,.98),0) for i in range(40)]
    # tuberías: 1 aspiración, 2 descarga, 3 líquido, 4 mezcla
    k.tubo('t1','frio',[(-.98,.15,.95),(-1.45,.15,.95),(-1.45,-.0,1.7),(-2.08,.1,1.7),(-2.08,.1,1.56)],.045,n=14); k.tubo('t2','calor',[(-2.52,.1,1.56),(-2.52,.1,2.75),(-1.4,.1,2.75),(-1.05,.0,2.75)],.038,n=14)
    k.tubo('t3','calor',[(1.55,-.0,1.92),(2.45,.1,1.98),(2.45,.1,1.9)],.034,n=14); k.tubo('t4','frio',[(2.45,.1,.72),(2.45,.1,.42),(1.8,.15,.32),(1.45,.15,.32)],.034,n=14)
    for x in (-.8,1.3): [k.cil('fijo','acero',(x,.4,1.3),(x,.4,1.9),.03,bis=0)]
    k.exporta('m_fases')
def caja():
    k = nuevo(hoja=(-.3,-.31,.5)); k.caja('fijo','chapa',(0,.02,.5),(.7,.6,1.0),.02); k.caja('fijo','negro',(0,-.285,.5),(.58,.02,.86),.004)
    k.caja('hoja','verde',(0,-.325,.5),(.6,.06,.88),.015); k.volante('hoja','acero',(.06,-.4,.5),.1,'y',.012); k.cil('hoja','laton',(-.14,-.35,.62),(-.14,-.385,.62),.045,n=24)
    for z in (.2,.8): k.cil('hoja','acero',(-.3,-.33,z-.05),(-.3,-.33,z+.05),.02)
    k.exporta('caja')
def mirilla():
    """Banco con cilindro de vidrio, émbolo de husillo, rueda y palanca de calor."""
    k = nuevo(embolo=(0,0,1.7), liquido=(0,0,1.05), rueda=(0,-.02,2.16), calor=(.42,-.3,.98))
    k.caja('fijo','acero',(0,0,.9),(1.5,.7,.05),.012); k.caja('fijo','verde',(0,.02,.52),(1.4,.6,.7),.02)
    for x in (-.68,.68):
        for y in (-.28,.28): k.cil('fijo','negro',(x,y,0),(x,y,.9),.025)
    k.torno('fijo','laton',[(.925,0),(.925,.25),(.95,.25),(.97,.21),(1.05,.2),(1.05,0)],eje='z',n=48); k.torno('cristal','vidrio',[(1.05,.165),(1.98,.165)],eje='z',n=48); k.torno('cristal','vidrio',[(1.05,.18),(1.98,.18)],eje='z',n=48)
    k.torno('fijo','laton',[(1.98,.0),(1.98,.22),(2.04,.22),(2.05,.2),(2.05,0)],eje='z',n=48)
    for i in range(4): a=pi/4+i*pi/2; k.cil('fijo','acero',(.21*cos(a),.21*sin(a),.95),(.21*cos(a),.21*sin(a),2.07),.012); k.cil('fijo','laton',(.21*cos(a),.21*sin(a),2.04),(.21*cos(a),.21*sin(a),2.075),.022,n=6)
    k.torno('embolo','acero',[(0,0),(0,.158),(.02,.162),(.07,.162),(.08,.15),(.08,0)],o=(0,0,1.7),eje='z',n=40); k.cil('embolo','acero',(0,0,1.76),(0,0,2.6),.018); k.torno('liquido','frio',[(0,0),(0,.16),(1,.16),(1,0)],o=(0,0,1.05),eje='z',n=40)
    k.volante('rueda','rojo',(0,-.02,2.16),.19,'z',.016)
    k.caja('fijo','negro',(.42,-.33,.97),(.34,.05,.1),.01); k.cil('calor','acero',(.42,-.34,.98),(.42,-.44,1.1),.012); k.cil('calor','naranja',(.42,-.42,1.08),(.42,-.47,1.145),.026,n=16,bis=.01)
    k.espiral('fijo','cobre',(0,0,1.0),.235,.012,3,.12); k.tubo('fijo','cobre',[(.235,0,1.0),(.42,0,1.0),(.42,-.2,.96)],.012); k.tubo('fijo','laton',[(-.17,0,1.1),(-.45,0,1.1),(-.45,-.1,1.32)],.014)
    k.exporta('mirilla')
def armario():
    """Armario eléctrico: tres perillas y seccionador de cuchilla. Frente a -Y."""
    k = nuevo(cuchilla=(.36,-.2,1.16), p0=(-.42,-.2,1.62), p1=(-.42,-.2,1.24), p2=(-.42,-.2,.86))
    k.caja('fijo','verde',(0,0,1.22),(1.2,.36,1.5),.02); k.caja('fijo','chapa',(0,-.185,1.22),(1.1,.02,1.4),.012); k.caja('fijo','negro',(0,0,.24),(1.1,.3,.46),.01)
    for i,z in enumerate((1.62,1.24,.86)): g=f'p{i}'; k.torno(g,'negro',[(0,0),(0,.062),(-.02,.06),(-.045,.048),(-.05,0)],o=(-.42,-.2,z),eje='y',n=36); k.caja(g,'blanco',(-.42,-.25,z+.028),(.008,.012,.036),0); k.caja('fijo','negro',(-.05,-.2,z),(.36,.03,.14),.012)
    k.caja('fijo','negro',(.36,-.2,1.2),(.26,.04,.62),.012)
    for x in (.29,.43):
        for z in (1.0,1.4): k.caja('fijo','cobre',(x,-.235,z),(.03,.05,.08),.004)
        k.caja('cuchilla','cobre',(x,-.25,1.2),(.012,.03,.44),.002)
    k.caja('cuchilla','negro',(.36,-.27,1.42),(.2,.03,.04),.008); k.cil('cuchilla','rojo',(.36,-.28,1.42),(.36,-.4,1.42),.022,n=16)
    for x in (-.4,0,.4): k.tubo('fijo','goma',[(x,.08,1.9),(x,.08,3.1),(x,.2,3.2)],.03,n=10)
    k.exporta('armario')
def cajonera():
    k = nuevo(c0=(0,-.24,.78), c1=(0,-.24,.5), c2=(0,-.24,.22)); k.caja('fijo','chapa',(0,.0,.48),(1.3,.5,.92),.02); k.caja('fijo','acero',(0,-.01,.95),(1.36,.56,.04),.012)
    for i,z in enumerate((.78,.5,.22)): g=f'c{i}'; k.caja(g,'verde',(0,-.255,z),(1.2,.03,.25),.012); k.caja(g,'chapa',(0,.0,z-.1),(1.14,.46,.02),0); k.tubo(g,'laton',[(-.1,-.27,z),(-.1,-.31,z),(.1,-.31,z),(.1,-.27,z)],.009,n=8,codo=.02)
    k.exporta('cajonera')
def cuatrovias():
    k = nuevo(palanca=(0,-.12,0)); k.torno('fijo','laton',[(-.2,.05),(-.2,.075),(-.12,.085),(.12,.085),(.2,.075),(.2,.05)],n=32); k.cil('fijo','laton',(0,.0,0),(0,-.12,0),.05); k.torno('palanca','acero',[(0,0),(0,.05),(-.03,.05),(-.03,0)],o=(0,-.12,0),eje='y',n=24); k.cil('palanca','acero',(0,-.135,0),(-.2,-.135,.2),.014); k.cil('palanca','amarillo',(-.17,-.135,.17),(-.25,-.135,.25),.024,n=16,bis=.01)
    for p in ((-.12,.12),(.12,.12),(0,-.12)): k.cil('fijo','cobre',(p[0],0,0),(p[0],0,p[1]*1.8),.03)
    k.exporta('cuatrovias')
T = {f.__name__: f for f in (sala, sala_verde, hub, puerta, caja, mirilla, armario, cajonera, cuatrovias, m_humedo, m_fases, exterior)}
for n in (sys.argv[1:] or T): T[n]()
