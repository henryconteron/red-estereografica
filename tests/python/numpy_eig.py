"""Genera tests/referencias/numpy_eig.json: autovalores de matrices simétricas 3x3 calculados con numpy.linalg.eigh.
Uso: python3 -I tests/python/numpy_eig.py <salida.json>"""
import sys, json
import numpy as np
rng = np.random.default_rng(11)
casos = []
for k in range(20):
    X = rng.normal(size=(rng.integers(3, 30), 3))
    X /= np.linalg.norm(X, axis=1)[:, None]
    M = X.T @ X / len(X)
    w = np.linalg.eigvalsh(M)[::-1]
    casos.append({"M": M.tolist(), "valores": w.tolist()})
json.dump({"casos": casos}, open(sys.argv[1], "w"))
