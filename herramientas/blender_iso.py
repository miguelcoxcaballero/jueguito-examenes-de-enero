"""Modelos de ISO: planeador de papel plegado y vértice geodésico. python3 herramientas/blender_iso.py"""
import bpy, os, math
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','arte','iso'); os.makedirs(D,exist_ok=True)
def limpia(): bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n,c,r=.6,m=0,e=0):
    k=bpy.data.materials.new(n); k.use_nodes=True; b=k.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    if e: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=e
    return k
def malla(n,v,f,mats,idx,grosor=0,bisel=0):
    m=bpy.data.meshes.new(n); m.from_pydata(v,[],f); [m.materials.append(x) for x in mats]
    for p,i in zip(m.polygons,idx): p.material_index=i
    o=bpy.data.objects.new(n,m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
    if grosor: s=o.modifiers.new('g','SOLIDIFY'); s.thickness=grosor; s.offset=0
    if bisel: b=o.modifiers.new('b','BEVEL'); b.width=bisel; b.segments=2; b.limit_method='ANGLE'
    return o
def sale(n): bpy.ops.export_scene.gltf(filepath=os.path.join(D,n+'.glb'),export_format='GLB',export_apply=True,export_yup=True)
# Blender: x derecha, y adelante, z arriba -> three: -z adelante
limpia(); papel=mat('papel',(.93,.9,.83),.75); vivo=mat('vivo',(.92,.27,.12),.5); osc=mat('oscuro',(.05,.06,.09),.45)
N=(0,3.1,0); K=(0,-1.5,-.62); KN=(0,1.6,-.3)
for s in(1,-1):
    a=(.10*s,-1.75,.10); w=(2.9*s,-1.35,.42); m1=(1.15*s,-.1,.16); t=(2.55*s,-1.95,.36); c=(1.2*s,-1.35,.12); wl=(3.05*s,-2.05,1.05)
    v=[N,a,m1,w,t,c,K,KN,wl]; f=[(0,2,5,1),(0,3,2),(2,3,4,5),(0,1,6,7),(3,8,4)]
    if s<0: f=[tuple(reversed(x)) for x in f]
    malla(f'ala{s}',v,f,[papel,vivo,osc],[0,0,1,0,1],.045,.012)
# franja dorsal y tobera
malla('dorso',[(0,2.0,.09),(.16,-1.2,.17),(0,-1.2,.42),(-.16,-1.2,.17),(0,-1.95,.2)],[(0,1,2),(0,2,3),(1,4,2),(3,2,4)],[osc],[0]*4,.02,.01)
sale('planeador')
limpia(); horm=mat('hormigon',(.86,.84,.79),.9); placa=mat('placa',(.72,.5,.2),.35,1); rojo=mat('banda',(.86,.24,.12),.7)
def caja(n,t,z,m,b=.05):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,z)); o=bpy.context.object; o.scale=t; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m); q=o.modifiers.new('b','BEVEL'); q.width=b; q.segments=3; return o
def cil(n,r,h,z,m,b=.03):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(0,0,z),vertices=48); o=bpy.context.object; o.data.materials.append(m); q=o.modifiers.new('b','BEVEL'); q.width=b; q.segments=3; q.limit_method='ANGLE'; bpy.ops.object.shade_auto_smooth(); return o
caja('zocalo',(3.4,3.4,.5),.25,horm); caja('base',(2.4,2.4,1.5),1.2,horm,.08); cil('pilar',.62,3.2,3.5,horm); cil('banda',.635,.5,4.5,rojo,.02); cil('tapa',.7,.14,5.15,placa,.03); cil('aguja',.05,1.2,5.8,placa,.01)
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,-1.22,1.3)); o=bpy.context.object; o.scale=(1.1,.06,.6); o.data.materials.append(placa)
sale('vertice')
