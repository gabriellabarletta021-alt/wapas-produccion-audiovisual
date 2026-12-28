"""Recorta la crispeta protagonista: python3 foto/recortar.py
Lee foto.json (archivo, zona, si es temporal) y deja foto/crispeta.png (fondo transparente). No cambia la forma: solo quita el fondo,
amplía con Lanczos y corrige luz y balance de color. Para cambiar de crispeta se cambia foto.json; todo lo demás se recalcula solo."""
import json, os, cv2, numpy as np
A = os.path.dirname(os.path.abspath(__file__)); F = json.load(open(A + '/../foto.json')); R = F['recorte']; x, y, w, h = R['zona']; K = R['ampliar']
im = cv2.imread(A + '/../' + F['archivo'], cv2.IMREAD_UNCHANGED)
if im.shape[2] == 4:                                                                          # ya viene sin fondo; "quitar" es la zona de otra crispeta que la toca
    a = im[..., 3].astype(np.float32) / 255
    if 'quitar' in R:
        P = np.array(R['quitar'], float)
        for _ in range(3): Q = np.roll(P, -1, 0); P = np.stack([P * .75 + Q * .25, P * .25 + Q * .75], 1).reshape(-1, 2)
        m = np.zeros(a.shape, np.uint8); cv2.fillPoly(m, [(P * 16).round().astype(np.int32)], 255, cv2.LINE_AA, 4); a *= 1 - m / 255.
        n, lab, st, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8)); a[cv2.dilate((lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8), np.ones((5, 5))) == 0] = 0
    a = a[y:y + h, x:x + w]; im = im[y:y + h, x:x + w, :3]
else:
    im = im[y:y + h, x:x + w]; b = im.max(2); m = np.full((h, w), cv2.GC_PR_BGD, np.uint8); m[b > 62] = cv2.GC_PR_FGD; m[b > 130] = cv2.GC_FGD; m[b < 14] = cv2.GC_BGD
    n, lab, st, _ = cv2.connectedComponentsWithStats((b > 48).astype(np.uint8)); g = 1 + int(np.argmax(st[1:, 4])); otras = (lab > 0) & (lab != g); m[cv2.dilate(otras.astype(np.uint8), np.ones((5, 5))) > 0] = cv2.GC_BGD
    cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); f = ((m == 1) | (m == 3)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(f); f = (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8); f = cv2.morphologyEx(f, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    c, _ = cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); f[:] = 0; cv2.drawContours(f, c, -1, 1, -1); borde = f - cv2.erode(f, np.ones((7, 7))); f[(borde > 0) & (cv2.GaussianBlur(b, (0, 0), .8) < 58)] = 0      # sin restos de fondo negro en el filo
    n, lab, st, _ = cv2.connectedComponentsWithStats(f); f = (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8); f = cv2.medianBlur(f, 3); a = f.astype(np.float32)
W, H = round(w * K), round(h * K); g = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32) / 255
a = cv2.GaussianBlur(cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 1.3 * K / 1.8); a = np.clip((a - .5) * 1.8 + .2, 0, 1)
g = np.clip(g + (g - cv2.GaussianBlur(g, (0, 0), 1.5 * K)) * R.get('nitidez', 0), 0, 1)
g = g ** R.get('gama', 1)                                                                     # abre sombras
hsv = cv2.cvtColor(g, cv2.COLOR_BGR2HSV); hsv[..., 1] *= 1 - R.get('menos_amarillo', 0) * hsv[..., 2]; g = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)
ys, xs = np.where(a > .02); q = 12; y0, y1, x0, x1 = max(0, ys.min() - q), ys.max() + q, max(0, xs.min() - q), xs.max() + q
o = np.dstack([g, a])[y0:y1, x0:x1]; cv2.imwrite(A + '/crispeta.png', (o * 255).round().astype(np.uint8)); print(o.shape, 'cubre', round(float((o[..., 3] > .5).mean()), 2))
