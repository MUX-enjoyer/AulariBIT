"""Lector mínim de TrueType (cmap 4, hmtx, loca, glyf) que torna camins SVG amb y cap amunt negativa."""
import struct


class TTF:
    def __init__(self, path):
        self.b = open(path, "rb").read()
        n = struct.unpack(">H", self.b[4:6])[0]
        self.t = {}
        for i in range(n):
            tag, _, off, ln = struct.unpack(">4sIII", self.b[12 + 16 * i:28 + 16 * i])
            self.t[tag.decode()] = (off, ln)
        h = self.t["head"][0]
        self.upm = struct.unpack(">H", self.b[h + 18:h + 20])[0]
        self.locfmt = struct.unpack(">h", self.b[h + 50:h + 52])[0]
        self.ng = struct.unpack(">H", self.b[self.t["maxp"][0] + 4:self.t["maxp"][0] + 6])[0]
        self.nhm = struct.unpack(">H", self.b[self.t["hhea"][0] + 34:self.t["hhea"][0] + 36])[0]
        self._cmap()

    def _cmap(self):
        c = self.t["cmap"][0]
        n = struct.unpack(">H", self.b[c + 2:c + 4])[0]
        self.cmap = {}
        for i in range(n):
            pid, eid, off = struct.unpack(">HHI", self.b[c + 4 + 8 * i:c + 12 + 8 * i])
            s = c + off
            if struct.unpack(">H", self.b[s:s + 2])[0] != 4:
                continue
            segx2 = struct.unpack(">H", self.b[s + 6:s + 8])[0]
            seg = segx2 // 2
            ends = struct.unpack(f">{seg}H", self.b[s + 14:s + 14 + segx2])
            st = s + 16 + segx2
            starts = struct.unpack(f">{seg}H", self.b[st:st + segx2])
            deltas = struct.unpack(f">{seg}h", self.b[st + segx2:st + 2 * segx2])
            ro = st + 2 * segx2
            roffs = struct.unpack(f">{seg}H", self.b[ro:ro + segx2])
            for k in range(seg):
                for ch in range(starts[k], ends[k] + 1):
                    if ch == 0xFFFF:
                        continue
                    if roffs[k] == 0:
                        g = (ch + deltas[k]) & 0xFFFF
                    else:
                        a = ro + 2 * k + roffs[k] + 2 * (ch - starts[k])
                        g = struct.unpack(">H", self.b[a:a + 2])[0]
                        if g:
                            g = (g + deltas[k]) & 0xFFFF
                    self.cmap[ch] = g
            return

    def adv(self, g):
        h = self.t["hmtx"][0]
        i = min(g, self.nhm - 1)
        return struct.unpack(">H", self.b[h + 4 * i:h + 4 * i + 2])[0]

    def _loca(self, g):
        l = self.t["loca"][0]
        if self.locfmt == 0:
            a, b = struct.unpack(">HH", self.b[l + 2 * g:l + 2 * g + 4])
            return 2 * a, 2 * b
        return struct.unpack(">II", self.b[l + 4 * g:l + 4 * g + 8])

    def contorns(self, g, dx=0, dy=0):
        """Llista de contorns; cada contorn és una llista de (x, y, sobre_la_corba)."""
        a, b = self._loca(g)
        if a == b:
            return []
        o = self.t["glyf"][0] + a
        nc = struct.unpack(">h", self.b[o:o + 2])[0]
        p = o + 10
        if nc < 0:   # compost
            res = []
            while True:
                fl, gi = struct.unpack(">HH", self.b[p:p + 4]); p += 4
                if fl & 1:
                    x, y = struct.unpack(">hh", self.b[p:p + 4]); p += 4
                else:
                    x, y = struct.unpack(">bb", self.b[p:p + 2]); p += 2
                if fl & 8: p += 2
                elif fl & 0x40: p += 4
                elif fl & 0x80: p += 8
                res += self.contorns(gi, dx + x, dy + y)
                if not fl & 0x20:
                    return res
        ends = struct.unpack(f">{nc}H", self.b[p:p + 2 * nc]); p += 2 * nc
        il = struct.unpack(">H", self.b[p:p + 2])[0]; p += 2 + il
        npt = ends[-1] + 1
        flags = []
        while len(flags) < npt:
            f = self.b[p]; p += 1
            flags.append(f)
            if f & 8:
                rep = self.b[p]; p += 1
                flags += [f] * rep
        xs, ys = [], []
        for arr, sh, sm in ((xs, 2, 16), (ys, 4, 32)):
            v = 0
            for f in flags:
                if f & sh:
                    d = self.b[p]; p += 1
                    v += d if f & sm else -d
                elif not f & sm:
                    v += struct.unpack(">h", self.b[p:p + 2])[0]; p += 2
                arr.append(v)
        res, s = [], 0
        for e in ends:
            res.append([(xs[i] + dx, ys[i] + dy, bool(flags[i] & 1)) for i in range(s, e + 1)])
            s = e + 1
        return res


def cami(contorns, x0=0):
    """Contorns -> camí SVG (y negativa cap amunt, com al JSON de lletres)."""
    out = []
    f = lambda v: str(int(v)) if v == int(v) else str(round(v, 1))
    for c in contorns:
        pts = [(x + x0, -y, on) for x, y, on in c]
        if not pts[0][2]:   # començar en un punt sobre la corba
            k = next((i for i, q in enumerate(pts) if q[2]), None)
            if k is None:
                m = ((pts[0][0] + pts[-1][0]) / 2, (pts[0][1] + pts[-1][1]) / 2, True)
                pts = [m] + pts
            else:
                pts = pts[k:] + pts[:k]
        s = f"M{f(pts[0][0])} {f(pts[0][1])}"
        i, n = 1, len(pts)
        while i <= n:
            q = pts[i % n]
            if q[2]:
                s += f"L{f(q[0])} {f(q[1])}"
                i += 1
            else:
                nx = pts[(i + 1) % n]
                end = nx if nx[2] else ((q[0] + nx[0]) / 2, (q[1] + nx[1]) / 2, True)
                s += f"Q{f(q[0])} {f(q[1])} {f(end[0])} {f(end[1])}"
                i += 1 if not nx[2] else 2
        out.append(s + "Z")
    return "".join(out)


def text(font, s):
    """Retorna (camí, avanç total, llista de (caràcter, x, glif)) per a un text."""
    x, parts, info = 0, [], []
    for ch in s:
        g = font.cmap.get(ord(ch), 0)
        info.append((ch, x, g))
        parts.append(cami(font.contorns(g), x))
        x += font.adv(g)
    return "".join(parts), x, info
