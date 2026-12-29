"""Saca la otra crispeta de la misma foto que entregó Gabriella: python3 foto/segunda.py → foto/crispeta-2.png
Mismo tratamiento de luz que la protagonista (08-reel-una-crispeta/foto.json). Sin deformar."""
import json, os, cv2, numpy as np
A = os.path.dirname(os.path.abspath(__file__)); B = A + '/../../08-reel-una-crispeta/'; R = json.load(open(B + 'foto.json'))['recorte']
im = cv2.imread(B + 'foto/original.png', cv2.IMREAD_UNCHANGED); a = im[..., 3].astype(np.float32) / 255; P = np.array(R['quitar'], float)
for _ in range(3): Q = np.roll(P, -1, 0); P = np.stack([P * .75 + Q * .25, P * .25 + Q * .75], 1).reshape(-1, 2)
m = np.zeros(a.shape, np.uint8); cv2.fillPoly(m, [(P * 16).round().astype(np.int32)], 255, cv2.LINE_AA, 4); a *= m / 255.
n, lab, st, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8)); a[cv2.dilate((lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8), np.ones((5, 5))) == 0] = 0
a = np.clip((cv2.GaussianBlur(a, (0, 0), 1.2) - .5) * 1.8 + .2, 0, 1); g = im[..., :3].astype(np.float32) / 255
g = np.clip(g + (g - cv2.GaussianBlur(g, (0, 0), 1.5)) * R['nitidez'], 0, 1) ** R['gama']; h = cv2.cvtColor(g, cv2.COLOR_BGR2HSV); h[..., 1] *= 1 - R['menos_amarillo'] * h[..., 2]; g = cv2.cvtColor(h, cv2.COLOR_HSV2BGR)
y, x = np.where(a > .02); o = np.dstack([g, a])[y.min() - 8:y.max() + 8, x.min() - 8:x.max() + 8]; cv2.imwrite(A + '/crispeta-2.png', cv2.resize((o * 255).round().astype(np.uint8), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)); print(o.shape)
