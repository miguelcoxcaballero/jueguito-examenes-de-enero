"""Genera datos/fluidos.json con CoolProp (referencia IIR: h=200 kJ/kg, s=1 kJ/kgK a 0 °C)."""
import json, numpy as np, CoolProp.CoolProp as C
F={'R1234yf':(233.15,366,0.4e5,40e5,440),'Butano':(233.15,420,0.2e5,36e5,480),'Propano':(203.15,366,0.5e5,41e5,440),'Agua':(273.16,640,700,200e5,900),'Metano':(100,189,0.3e5,44e5,320),'Nitrogeno':(66,125,0.2e5,33e5,320),'Amoniaco':(200,400,0.09e5,100e5,480)}
E={'Butano':'n-Butane','Propano':'n-Propane','Agua':'Water','Metano':'Methane','Nitrogeno':'Nitrogen','Amoniaco':'Ammonia','R1234yf':'R1234yf'}
r=lambda v,n=6: float(f'{v:.{n}g}')
out={}
for k,(t0,t1,p0,p1,tmax) in F.items():
    f=E[k]
    if k in('R1234yf','Butano','Propano'): C.set_reference_state(f,'IIR')
    g=lambda o,a,x,b,y: C.PropsSI(o,a,float(x),b,float(y),f)
    sat=[]
    for T in np.linspace(t0,t1,90):
        q=lambda o,x:g(o,'T',T,'Q',x)
        sat.append([r(T),r(q('P',0)),r(1/q('D',0)),r(1/q('D',1)),r(q('H',0)/1e3),r(q('H',1)/1e3),r(q('S',0)/1e3),r(q('S',1)/1e3)])
    P=np.geomspace(p0,min(p1,0.985*C.PropsSI('pcrit',f)),44); G=[]
    for p in P:
        Ts=C.PropsSI('T','P',p,'Q',1,f); fila=[]
        for T in np.linspace(Ts+1e-3,max(tmax,Ts+60),36):
            fila.append([r(T),r(1/g('D','T',T,'P',p)),r(g('H','T',T,'P',p)/1e3),r(g('S','T',T,'P',p)/1e3)])
        G.append({'p':r(p),'v':fila})
    out[k]={'M':r(C.PropsSI('M',f)*1e3),'Tc':r(C.PropsSI('Tcrit',f)),'pc':r(C.PropsSI('pcrit',f)),'Tt':r(C.PropsSI('Ttriple',f)),'sat':sat,'vap':G}
json.dump(out,open('datos/fluidos.json','w'),separators=(',',':'))
