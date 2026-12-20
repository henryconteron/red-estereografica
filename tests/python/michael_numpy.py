"""Implementación independiente (numpy) de la inversión lineal de Michael (1984), escrita a partir de las
ecuaciones 5-9 de Vavryčuk (2014, GJI 199, 69-77): tau_kj n_j (delta_ik - n_i n_k) = s_i, con tau normalizado y
traza nula, resuelta por mínimos cuadrados. Lee fallas (dd dip trend plunge, sentido '+') y escribe el tensor.
Uso: python3 -I michael_numpy.py archivo.txt  ->  JSON con el tensor (sistema Norte-Este-Abajo, tensión positiva
en la convención de Vavryčuk; aquí se devuelve con compresión positiva para comparar con la herramienta)."""
import sys, json, math
import numpy as np

def normal(dd, dip):
    a, d = math.radians(dd), math.radians(dip)
    return np.array([math.sin(d) * math.cos(a), math.sin(d) * math.sin(a), -math.cos(d)])

def linea(t, p):
    t, p = math.radians(t), math.radians(p)
    return np.array([math.cos(p) * math.cos(t), math.cos(p) * math.sin(t), math.sin(p)])

def leer(ruta):
    out = []
    for l in open(ruta):
        f = l.split()
        if len(f) < 4: continue
        n = normal(float(f[0]), float(f[1]))
        v = linea(float(f[2]), float(f[3]))
        s = v - n * (n @ v); s /= np.linalg.norm(s)
        out.append((n, s))
    return out

def michael(fallas):
    # tau = [[t11,t12,t13],[t12,t22,t23],[t13,t23,-t11-t22]]; ec. 5: s_i = tau_ij n_j - (n.tau.n) n_i  (tensión +)
    filas, b = [], []
    for n, s in fallas:
        n1, n2, n3 = n
        A = np.array([
            [n1 - n1**3 + n1*n3**2, n2 - 2*n1**2*n2, n3 - 2*n1**2*n3, -n1*n2**2 + n1*n3**2, -2*n1*n2*n3],
            [-n2*n1**2 + n2*n3**2, n1 - 2*n1*n2**2, -2*n1*n2*n3, n2 - n2**3 + n2*n3**2, n3 - 2*n2**2*n3],
            [-n3*n1**2 - n3 + n3**3, -2*n1*n2*n3, n1 - 2*n1*n3**2, -n3*n2**2 - n3 + n3**3, n2 - 2*n2*n3**2]])
        filas.append(A); b.append(s)
    A = np.vstack(filas); b = np.concatenate(b)
    t = np.linalg.lstsq(A, b, rcond=None)[0]
    T = np.array([[t[0], t[1], t[2]], [t[1], t[3], t[4]], [t[2], t[4], -t[0] - t[3]]])
    return -T  # compresión positiva

if __name__ == "__main__":
    T = michael(leer(sys.argv[1]))
    w, v = np.linalg.eigh(T)
    o = np.argsort(w)[::-1]
    print(json.dumps({"tensor": T.tolist(), "valores": w[o].tolist(), "ejes": v[:, o].T.tolist(),
                      "phi": float((w[o][1] - w[o][2]) / (w[o][0] - w[o][2]))}))
