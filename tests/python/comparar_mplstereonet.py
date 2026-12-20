"""Genera tests/referencias/mplstereonet.json con mplstereonet 0.6.3 (J. Kington, licencia MIT): polos de 40 planos
y sumas de los núcleos de conteo de Kamb y de Vollmer (1995) en cuatro nodos.
Uso: PYTHONPATH=<carpeta de mplstereonet-0.6.3> python3 -I tests/python/comparar_mplstereonet.py <salida.json>"""
import sys, json, numpy as np
from mplstereonet import contouring as C, stereonet_math as M
rng=np.random.default_rng(3)
# 40 random-ish poles: strikes/dips
strikes=rng.uniform(0,360,40); dips=rng.uniform(10,90,40)
lon,lat=M.pole(strikes,dips)
xyz=np.vstack(M.sph2cart(lon,lat)).T
# counters at some directions
cnt=np.array([[0.3,0.2,0.93],[0.8,-0.1,0.6],[0.0,1.0,0.0],[-0.5,0.5,0.7]]); cnt/=np.linalg.norm(cnt,axis=1)[:,None]
out={}
for name,fn in [('exponencial',C._exponential_kamb),('kamb',C._kamb_count),('lineal',C._linear_inverse_kamb)]:
    vals=[]
    for c in cnt:
        cd=np.abs(xyz@c)
        d,scale=fn(cd,3)
        vals.append([float(d.sum()),float(scale)])
    out[name]=vals
# mplstereonet xyz convention -> convert to NED: mpl sph2cart x,y,z ; need mapping. Provide strikes/dips and compute our own from them
out['strikes']=strikes.tolist(); out['dips']=dips.tolist()
out['mplxyz']=xyz.tolist(); out['cnt']=cnt.tolist()
# also plunge/bearing of poles from mpl to map coordinate frame
pl,bd=M.geographic2plunge_bearing(lon,lat)
out['pole_pl']=pl.ravel().tolist(); out['pole_bd']=bd.ravel().tolist()
json.dump(out,open(sys.argv[1],'w'))
