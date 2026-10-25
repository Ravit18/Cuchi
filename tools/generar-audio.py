# Genera la música y los efectos de DEMO (originales, sin derechos) en assets/audio/*.wav
#   python tools/generar-audio.py            todo
#   python tools/generar-audio.py salto menu  solo los que contengan esos nombres
# Si luego ponen un .mp3 con el mismo nombre, el juego usa ese en lugar del .wav.
# Catálogo y volúmenes: src/data/sonidos.js

import os
import sys
import wave

import numpy as np

SR = 22050
SALIDA = os.path.join(os.path.dirname(__file__), "..", "assets", "audio")
rng = np.random.default_rng(7)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def t(dur):
    return np.arange(int(dur * SR)) / SR


def env(n, a=0.005, r=0.05, sustain=1.0, decay=None):
    """Envolvente: ataque, (caída exponencial opcional) y salida suave."""
    e = np.ones(n)
    na = min(n, max(1, int(a * SR)))
    e[:na] = np.linspace(0, 1, na)
    if decay:
        e *= np.exp(-np.arange(n) / (decay * SR)) * (1 - sustain) + sustain
    nr = min(n, max(1, int(r * SR)))
    e[-nr:] *= np.linspace(1, 0, nr)
    return e


def square(f, x, duty=0.5):
    return np.where((f * x) % 1 < duty, 1.0, -1.0)


def tri(f, x):
    return 2 * np.abs(2 * ((f * x) % 1) - 1) - 1


def saw(f, x):
    return 2 * ((f * x) % 1) - 1


def sine(f, x):
    return np.sin(2 * np.pi * f * x)


def ruido(n):
    return rng.uniform(-1, 1, n)


def pasa_bajos(x, k=0.15):
    """Filtro de un polo (vectorizado por bloques para que no demore)."""
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc)
        y[i] = acc
    return y


def pasa_altos(x, k=0.5):
    return x - pasa_bajos(x, k)


# ---------------------------------------------------------------- instrumentos

def inst(nombre, midi, dur):
    f = hz(midi)
    x = t(dur)
    n = len(x)
    if n == 0:
        return np.zeros(0)
    if nombre == "lead":  # 8 bits, para lo escolar
        return 0.33 * square(f, x, 0.25) * env(n, r=0.04, sustain=0.6, decay=0.25)
    if nombre == "pluck":  # charango: ataque fuerte y se apaga
        return 0.4 * (square(f, x, 0.5) * 0.5 + tri(f * 2, x) * 0.5) * env(n, r=0.03, sustain=0.0, decay=0.12)
    if nombre == "flauta":  # quena: seno con vibrato y un poco de aire
        vib = 1 + 0.008 * np.sin(2 * np.pi * 5.5 * x) * np.clip(x / 0.25, 0, 1)
        fase = 2 * np.pi * np.cumsum(f * vib) / SR
        s = np.sin(fase) + 0.25 * np.sin(2 * fase) + 0.04 * ruido(n)
        return 0.4 * s * env(n, a=0.04, r=0.08)
    if nombre == "chicha":  # guitarra eléctrica de chicha: trémolo y un wah que respira
        wah = 0.5 + 0.5 * np.sin(2 * np.pi * 1.3 * x)
        s = sum((1 / k) * np.sin(2 * np.pi * k * f * x) * (1 if k <= 2 else wah ** (k / 3)) for k in range(1, 7))
        trem = 1 - 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * x))
        return 0.42 * s * trem * env(n, a=0.004, r=0.05, sustain=0.45, decay=0.35)
    if nombre == "organo":  # teclado de chicha (tipo Farfisa)
        vib = 1 + 0.004 * np.sin(2 * np.pi * 6 * x)
        fase = np.cumsum(f * vib) / SR
        s = np.where(fase % 1 < 0.5, 1.0, -1.0) * 0.6 + np.where((2 * fase) % 1 < 0.5, 1.0, -1.0) * 0.3
        return 0.2 * s * env(n, a=0.01, r=0.05)
    if nombre == "guitarra":  # guitarra criolla de nylon (vals)
        s = tri(f, x) * 0.6 + sine(2 * f, x) * 0.3 + sine(3 * f, x) * 0.1
        return 0.42 * s * env(n, a=0.003, r=0.05, sustain=0.0, decay=0.35)
    if nombre == "synth":  # tecnocumbia: dos sierras desafinadas
        s = saw(f, x) * 0.5 + saw(f * 1.006, x) * 0.5
        return 0.25 * s * env(n, a=0.005, r=0.05, sustain=0.5, decay=0.2)
    if nombre == "bajo":
        return 0.55 * tri(f, x) * env(n, r=0.03, sustain=0.7, decay=0.3)
    if nombre == "acorde":  # colchón suave
        return 0.12 * (tri(f, x) + tri(f * 1.003, x)) * env(n, a=0.05, r=0.15)
    if nombre == "campana":  # campana del colegio / brillitos
        s = sine(f, x) + 0.5 * sine(f * 2.76, x) + 0.25 * sine(f * 5.4, x)
        return 0.3 * s * env(n, a=0.001, r=0.05, sustain=0.0, decay=0.4)
    raise ValueError(nombre)


def bombo(dur=0.16):
    x = t(dur)
    f = 50 + 90 * np.exp(-x * 30)
    return 0.9 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), a=0.001, r=0.03, sustain=0, decay=0.06)


def caja(dur=0.12):
    n = int(dur * SR)
    return 0.45 * (ruido(n) * 0.8 + sine(190, t(dur)) * 0.4) * env(n, a=0.001, r=0.02, sustain=0, decay=0.04)


def guiro(dur=0.09):  # raspado de güiro / guacharaca
    n = int(dur * SR)
    raspa = (np.sin(2 * np.pi * 70 * t(dur)) > 0).astype(float) * 0.6 + 0.4
    return 0.18 * ruido(n) * raspa * env(n, a=0.01, r=0.02)


def hihat(dur=0.04):
    n = int(dur * SR)
    r = ruido(n)
    return 0.15 * pasa_altos(r) * env(n, a=0.001, r=0.01, sustain=0, decay=0.015)


def timbal(f=210, dur=0.18):  # timbales de cumbia
    x = t(dur)
    s = np.sin(2 * np.pi * f * x) * 0.8 + ruido(len(x)) * 0.25
    return 0.5 * s * env(len(x), a=0.001, r=0.03, sustain=0, decay=0.05)


def cencerro(dur=0.1):
    x = t(dur)
    s = square(545, x, 0.5) * 0.5 + square(815, x, 0.5) * 0.5
    return 0.18 * s * env(len(x), a=0.001, r=0.02, sustain=0, decay=0.04)


def maraca(dur=0.05):
    n = int(dur * SR)
    return 0.12 * pasa_altos(ruido(n), 0.6) * env(n, a=0.003, r=0.02)


# ---------------------------------------------------------------- secuenciador

class Tema:
    def __init__(self, bpm, compases, tiempos=4, loop=True):
        self.spb = 60 / bpm
        self.tiempos = tiempos
        self.largo = compases * tiempos * self.spb
        self.loop = loop
        self.buf = np.zeros(int((self.largo + 3) * SR))

    def poner(self, beat, sonido, vol=1.0):
        i = int(beat * self.spb * SR)
        if i >= len(self.buf):
            return
        self.buf[i:i + len(sonido)] += sonido[: len(self.buf) - i] * vol

    def nota(self, beat, dur, midi, nombre, vol=1.0):
        if midi is None:
            return
        self.poner(beat, inst(nombre, midi, dur * self.spb), vol)

    def acorde(self, beat, dur, notas, vol=1.0, nombre="acorde"):
        for m in notas:
            self.nota(beat, dur, m, nombre, vol)

    def render(self):
        n = int(self.largo * SR)
        out = self.buf[:n].copy()
        if self.loop:  # lo que suena después del final entra al inicio: bucle sin cortes
            cola = self.buf[n:]
            out[: len(cola)] += cola[:n]
        else:
            out = self.buf[: n + int(1.5 * SR)]
        return out


# Notas MIDI
A2, B2, C3, D3, E3, F3, G3 = 45, 47, 48, 50, 52, 53, 55
A3, B3, C4, D4, E4, F4, G4 = 57, 59, 60, 62, 64, 65, 67
A4, B4, C5, D5, E5, F5, G5, A5, B5, C6 = 69, 71, 72, 74, 76, 77, 79, 81, 83, 84
Gs3, Gs4, Fs4, Fs5, Cs5, Bb4, Bb3 = 56, 68, 66, 78, 73, 70, 58
_ = None

# Acordes (tríadas)
Am = [A3, C4, E4]
Dm = [D4, F4, A4]
E7 = [E3 + 12, Gs3 + 12, B3 + 12]
G = [G3, B3, D4]
C = [C4, E4, G4]
F = [F3, A3, C4]
A7 = [A3, Cs5 - 12, E4]
Gm = [G3, Bb3, D4]
D = [D4, Fs4, A4]
Em = [E4, G4, B4]
Bm = [B3, D4, Fs4]


def melodia(tema, inicio, notas, nombre, vol=1.0, paso=0.5):
    """notas: lista de (midi|None, duración en pasos)."""
    b = inicio
    for m, d in notas:
        tema.nota(b, d * paso * 0.95, m, nombre, vol)
        b += d * paso
    return b


def cumbia_ritmo(tema, compases, raices, vol=1.0, desde=0, relleno=True):
    """Bajo de cumbia (1 y 3 con la quinta), bombo, güiro largo-corto, caja y timbal de cierre."""
    for c in range(compases):
        b0 = (desde + c) * 4
        raiz = raices[c % len(raices)]
        tema.nota(b0, 1.4, raiz, "bajo", vol)
        tema.nota(b0 + 1.5, 0.4, raiz + 7, "bajo", 0.7 * vol)
        tema.nota(b0 + 2, 1.4, raiz + 7, "bajo", vol)
        tema.nota(b0 + 3.5, 0.4, raiz, "bajo", 0.7 * vol)
        for k in range(4):
            tema.poner(b0 + k, bombo(), 0.5 * vol if k % 2 else 0.8 * vol)
        for k in range(8):
            tema.poner(b0 + k * 0.5, guiro(0.12 if k % 2 == 0 else 0.06), vol)
        tema.poner(b0 + 1, caja(), 0.55 * vol)
        tema.poner(b0 + 3, caja(), 0.55 * vol)
        tema.poner(b0 + 2.5, cencerro(), 0.6 * vol)
        if relleno and c % 4 == 3:  # repique de timbales cada 4 compases
            for k, f in enumerate((260, 230, 200, 180)):
                tema.poner(b0 + 3 + k * 0.25, timbal(f), 0.7 * vol)


# ---------------------------------------------------------------- temas

def musica_menu():  # chicha: guitarra con trémolo sobre cumbia, La menor
    tm = Tema(100, 16)
    prog = [Am, G, F, E7]
    raices = [A2, G3 - 12, F3 - 12, E3 - 12]
    cumbia_ritmo(tm, 16, raices, 0.9)
    for c in range(16):
        tm.acorde(c * 4, 4, prog[c % 4], 0.8)
        tm.acorde(c * 4 + 0.5, 0.3, prog[c % 4], 0.35, "organo")
        tm.acorde(c * 4 + 2.5, 0.3, prog[c % 4], 0.35, "organo")
    a = [(A4, 1), (C5, 1), (E5, 1), (D5, 1), (C5, 2), (A4, 2),
         (G4, 1), (A4, 1), (B4, 1), (C5, 1), (D5, 4),
         (C5, 1), (A4, 1), (F4, 1), (A4, 1), (C5, 2), (D5, 2),
         (E5, 2), (D5, 1), (C5, 1), (B4, 1), (Gs4, 1), (E4, 2)]
    a2 = a[:-4] + [(B4, 1), (Gs4, 1), (A4, 3)]  # mismo largo que el final que reemplaza
    b = [(E5, 2), (E5, 1), (F5, 1), (E5, 2), (D5, 2),
         (D5, 1), (E5, 1), (D5, 1), (C5, 1), (B4, 4),
         (C5, 2), (C5, 1), (D5, 1), (C5, 2), (A4, 2),
         (B4, 1), (C5, 1), (D5, 1), (E5, 1), (Gs4, 4)]
    b2 = b[:-1] + [(A4, 4)]
    x = melodia(tm, 0, a, "chicha", 0.9)
    x = melodia(tm, x, a2, "chicha", 0.9)
    x = melodia(tm, x, b, "chicha", 0.9)
    melodia(tm, x, b2, "chicha", 0.9)
    return tm.render()


def musica_historia():  # vals criollo en 3/4, Re menor: nostálgico y un poco pícaro
    tm = Tema(150, 32, tiempos=3)
    prog = [Dm, Dm, A7, A7, A7, A7, Dm, Dm,
            Dm, Dm, Gm, A7, A7, A7, Dm, Dm,
            Gm, Gm, C, Dm, F, F, C, A7,
            Dm, Dm, Gm, A7, A7, A7, Dm, Dm]
    raices = {id(Dm): D3, id(A7): A2, id(Gm): G3 - 12, id(F): F3 - 12, id(C): C3}
    for c, ac in enumerate(prog):
        b0 = c * 3
        tm.nota(b0, 0.9, raices[id(ac)], "bajo", 0.8)
        tm.acorde(b0 + 1, 0.8, ac, 0.28, "guitarra")
        tm.acorde(b0 + 2, 0.8, ac, 0.22, "guitarra")
        tm.poner(b0, timbal(150, 0.12), 0.25)  # cajón suave
        tm.poner(b0 + 2, maraca(), 0.8)
    m = [(A4, 2), (D5, 1), (F5, 3), (E5, 2), (D5, 1), (Cs5, 3), (E5, 2), (G5, 1), (Bb4, 3), (A4, 3), (_, 3),
         (A4, 2), (D5, 1), (F5, 3), (G5, 2), (F5, 1), (E5, 3), (D5, 2), (Cs5, 1), (E5, 3), (D5, 6),
         (Bb4, 2), (D5, 1), (G5, 3), (F5, 2), (E5, 1), (D5, 3), (C5, 2), (E5, 1), (A5, 3), (G5, 3), (_, 3),
         (F5, 2), (E5, 1), (D5, 3), (G5, 2), (F5, 1), (E5, 3), (D5, 2), (Cs5, 1), (E5, 3), (D5, 6)]
    melodia(tm, 0, m, "flauta", 0.75, paso=1)
    return tm.render()


def musica_nivel1():  # La última clase: alegre y apurado, con la campana del colegio
    tm = Tema(132, 16)
    prog = [(C3, C), (G3 - 12, G), (A2, Am), (F3 - 12, F)]
    for c in range(16):
        raiz, ac = prog[c % 4]
        for k in range(8):
            tm.nota(c * 4 + k * 0.5, 0.4, raiz + (12 if k % 2 else 0), "bajo", 0.8)
            tm.poner(c * 4 + k * 0.5, hihat(), 1.0)
        tm.poner(c * 4, bombo(), 0.8)
        tm.poner(c * 4 + 2, bombo(), 0.8)
        tm.poner(c * 4 + 1, caja(), 0.5)
        tm.poner(c * 4 + 3, caja(), 0.5)
        tm.acorde(c * 4, 4, ac, 0.7)
        if c >= 8:  # segunda mitad: contratiempos de charango
            for k in range(4):
                tm.acorde(c * 4 + k + 0.5, 0.25, ac, 0.18, "pluck")
    a = [(E5, 1), (G5, 1), (E5, 1), (C5, 1), (D5, 2), (G4, 2),
         (A4, 1), (C5, 1), (E5, 1), (D5, 1), (C5, 2), (_, 2),
         (E5, 1), (G5, 1), (A5, 1), (G5, 1), (E5, 2), (C5, 2),
         (D5, 1), (E5, 1), (D5, 1), (B4, 1), (C5, 4)]
    b = [(G5, 2), (A5, 1), (G5, 1), (E5, 2), (C5, 2),
         (D5, 1), (D5, 1), (E5, 1), (D5, 1), (B4, 4),
         (A4, 1), (C5, 1), (E5, 1), (A5, 1), (G5, 2), (E5, 2),
         (F5, 1), (E5, 1), (D5, 1), (B4, 1), (C5, 4)]
    x = melodia(tm, 0, a, "lead", 0.8)
    x = melodia(tm, x, a, "lead", 0.8)
    x = melodia(tm, x, b, "lead", 0.8)
    melodia(tm, x, b, "lead", 0.8)
    for c in (0, 8):  # la campana: ¡se acaba la clase!
        for k in range(4):
            tm.nota(c * 4 + k * 0.5, 0.45, C6 if k % 2 == 0 else A5, "campana", 0.45)
    return tm.render()


def musica_nivel2():  # El callejón del Zorro: persecución tensa, con sirenas
    tm = Tema(152, 16)
    raices = [A2, A2, F3 - 12, E3 - 12]
    for c in range(16):
        r = raices[c % 4]
        for k in range(8):
            tm.nota(c * 4 + k * 0.5, 0.35, r if k % 4 != 3 else r + 12, "bajo", 0.9)
            tm.poner(c * 4 + k * 0.5, hihat(), 0.9)
        for k in range(4):
            tm.poner(c * 4 + k, bombo(), 0.85)
        tm.poner(c * 4 + 1, caja(), 0.7)
        tm.poner(c * 4 + 3, caja(), 0.7)
        if c % 4 == 3:
            for k in range(4):
                tm.poner(c * 4 + 2 + k * 0.5, caja(), 0.5 + 0.1 * k)
    riff = [(A4, 1), (_, 1), (A4, 1), (C5, 1), (_, 1), (A4, 1), (D5, 1), (C5, 1),
            (A4, 1), (_, 1), (A4, 1), (E5, 1), (_, 1), (D5, 1), (C5, 1), (B4, 1)]
    riff2 = [(A5, 1), (_, 1), (G5, 1), (E5, 1), (_, 1), (F5, 1), (E5, 1), (D5, 1),
             (C5, 1), (_, 1), (D5, 1), (E5, 1), (_, 1), (Gs4, 1), (B4, 1), (E5, 1)]
    for rep in range(4):
        melodia(tm, rep * 8, riff, "chicha", 0.7)
    for rep in range(4, 8):
        melodia(tm, rep * 8, riff2 if rep % 2 else riff, "chicha", 0.7)
    for c in range(8, 16, 2):  # sirena a lo lejos
        x = t(4 * tm.spb)
        f = 700 + 250 * np.sin(2 * np.pi * 1.2 * x)
        sir = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), a=0.3, r=0.4)
        tm.poner(c * 4, 0.12 * sir)
    return tm.render()


def musica_nivel3():  # Corre, Cuchi, corre: huayno con quena y charango
    tm = Tema(140, 32, tiempos=2)
    prog = [A2, C3, G3 - 12, A2, A2, F3 - 12, G3 - 12, E3 - 12] * 4
    acordes = {A2: Am, C3: [G3, C4, E4], G3 - 12: G, F3 - 12: F, E3 - 12: [E3, Gs3, B3]}
    for c in range(32):
        b0 = c * 2
        r = prog[c]
        tm.poner(b0, bombo(), 0.9)
        tm.poner(b0 + 1, bombo(), 0.6)
        tm.nota(b0, 0.9, r, "bajo", 0.9)
        tm.nota(b0 + 1, 0.9, r + 7, "bajo", 0.7)
        for off, d in ((0, 0.5), (0.5, 0.25), (0.75, 0.25), (1, 0.5), (1.5, 0.25), (1.75, 0.25)):
            for m in acordes[r]:
                tm.nota(b0 + off, d, m + 12, "pluck", 0.22)
    quena = [(E5, 1), (D5, 0.5), (C5, 0.5), (A4, 2), (C5, 1), (D5, 1), (E5, 2),
             (G5, 1), (E5, 0.5), (D5, 0.5), (C5, 1), (D5, 1), (E5, 4),
             (A5, 1), (G5, 0.5), (E5, 0.5), (D5, 1), (C5, 1), (A4, 2), (C5, 2),
             (D5, 1), (C5, 0.5), (A4, 0.5), (G4, 1), (Gs4, 1), (A4, 4)]
    fuga = [(A5, 0.5), (G5, 0.5), (E5, 0.5), (D5, 0.5), (E5, 1), (A4, 1), (C5, 1), (D5, 1), (E5, 2),
            (G5, 0.5), (E5, 0.5), (D5, 0.5), (C5, 0.5), (D5, 1), (G4, 1), (A4, 1), (C5, 1), (D5, 2),
            (E5, 0.5), (D5, 0.5), (C5, 0.5), (A4, 0.5), (C5, 1), (E5, 1), (G5, 1), (E5, 1), (A5, 2),
            (G5, 1), (E5, 1), (D5, 1), (B4, 1), (A4, 4)]
    x = melodia(tm, 0, quena, "flauta", 0.9, paso=1)
    x = melodia(tm, x, fuga, "flauta", 0.85, paso=1)
    return tm.render()


def musica_infinito():  # tecnocumbia: sintetizador, órgano y bombo a negras, Mi menor
    tm = Tema(118, 24)
    prog = [Em, C, D, Bm]
    raices = [E3 - 12, C3, D3, B2]
    cumbia_ritmo(tm, 24, raices, 0.85)
    for c in range(24):
        ac = prog[c % 4]
        for k in range(4):  # órgano en contratiempo
            tm.acorde(c * 4 + k + 0.5, 0.35, ac, 0.3, "organo")
        for k in range(8):
            tm.poner(c * 4 + k * 0.5, hihat(), 0.7)
        if c >= 8:
            for k in range(16):  # arpegio de sintetizador
                tm.nota(c * 4 + k * 0.25, 0.22, ac[k % 3] + 12, "synth", 0.35)
    gancho = [(B4, 1), (E5, 1), (G5, 1), (Fs5, 1), (E5, 2), (B4, 2),
              (C5, 1), (E5, 1), (G5, 1), (E5, 1), (D5, 4),
              (D5, 1), (Fs4, 1), (A4, 1), (D5, 1), (Fs5, 2), (E5, 2),
              (D5, 1), (B4, 1), (Fs4, 1), (A4, 1), (B4, 4)]
    puente = [(G5, 2), (Fs5, 1), (E5, 1), (D5, 2), (E5, 2), (C5, 4), (_, 4),
              (D5, 2), (E5, 1), (Fs5, 1), (A5, 2), (G5, 2), (Fs5, 4), (_, 4)]
    x = melodia(tm, 0, gancho, "chicha", 0.85)
    x = melodia(tm, x, gancho, "chicha", 0.85)
    x = melodia(tm, x, puente, "synth", 0.9)
    x = melodia(tm, x, gancho, "chicha", 0.85)
    x = melodia(tm, x, puente, "synth", 0.9)
    melodia(tm, x, gancho, "chicha", 0.85)
    return tm.render()


def musica_puntaje():  # cumbia lenta para ver los puntos con calma, Re mayor
    tm = Tema(86, 8)
    prog = [D, Bm, G, A7]
    raices = [D3, B2, G3 - 12, A2]
    cumbia_ritmo(tm, 8, raices, 0.6, relleno=False)
    for c in range(8):
        tm.acorde(c * 4, 4, prog[c % 4], 0.8)
    m = [(Fs5, 2), (E5, 1), (D5, 1), (A4, 4),
         (B4, 1), (D5, 1), (Fs5, 1), (E5, 1), (D5, 4),
         (D5, 1), (B4, 1), (G4, 1), (B4, 1), (D5, 2), (E5, 2),
         (Cs5, 1), (D5, 1), (E5, 1), (A4, 1), (A4, 4)]
    x = melodia(tm, 0, m, "guitarra", 0.6)
    melodia(tm, x, m[:-1] + [(D5, 4)], "guitarra", 0.6)
    return tm.render()


def musica_victoria():  # fanfarria con un remate de cumbia
    tm = Tema(120, 4, loop=False)
    melodia(tm, 0, [(C5, 1), (E5, 1), (G5, 1), (C6, 3), (B5, 1), (C6, 1), (G5, 2), (E5, 2), (C6, 4)], "lead", 0.9)
    melodia(tm, 0, [(G4, 1), (C5, 1), (E5, 1), (G5, 3), (G5, 1), (A5, 1), (E5, 2), (C5, 2), (G5, 4)], "chicha", 0.5)
    tm.acorde(1.5, 2.5, [C4, E4, G4, C5], 1.2)
    tm.acorde(4, 4, [F3, A3, C4, F4], 1.0)
    tm.acorde(8, 6, [C4, E4, G4, C5], 1.2)
    for b, r in ((1.5, C3), (4, F3 - 12), (8, C3)):
        tm.nota(b, 2, r, "bajo")
        tm.poner(b, bombo(), 0.8)
    for k, f in enumerate((300, 270, 240, 210, 190, 170)):
        tm.poner(7 + k * 0.17, timbal(f), 0.8)
    tm.nota(8, 3, C6, "campana", 0.6)
    return tm.render()


def musica_derrota():  # quena que baja, triste pero con ternura
    tm = Tema(80, 3, loop=False)
    melodia(tm, 0, [(E5, 1), (D5, 1), (C5, 1), (B4, 1), (A4, 2), (C5, 1), (B4, 1), (Gs4, 2), (A4, 4)], "flauta", 0.9)
    tm.acorde(0, 4, Am, 0.8)
    tm.acorde(4, 2, E7, 0.8)
    tm.acorde(6, 6, Am, 0.9)
    tm.nota(0, 4, A2, "bajo", 0.7)
    tm.nota(4, 2, E3 - 12, "bajo", 0.7)
    tm.nota(6, 6, A2, "bajo", 0.7)
    return tm.render()


MUSICAS = (musica_menu, musica_historia, musica_nivel1, musica_nivel2, musica_nivel3,
           musica_infinito, musica_puntaje, musica_victoria, musica_derrota)


# ---------------------------------------------------------------- efectos

def glide(f0, f1, dur, forma="square", duty=0.5):
    x = t(dur)
    f = np.geomspace(f0, f1, len(x))
    fase = np.cumsum(f) / SR
    if forma == "square":
        return np.where(fase % 1 < duty, 1.0, -1.0)
    if forma == "tri":
        return 2 * np.abs(2 * (fase % 1) - 1) - 1
    return np.sin(2 * np.pi * fase)


def unir(*partes):
    return np.concatenate(partes)


def silencio(dur):
    return np.zeros(int(dur * SR))


def tono(midi, dur, forma="square", duty=0.25, decay=0.2, sustain=0.5):
    x = t(dur)
    f = hz(midi)
    s = {"square": lambda: square(f, x, duty), "sine": lambda: sine(f, x), "tri": lambda: tri(f, x)}[forma]()
    return s * env(len(x), r=min(0.03, dur / 3), sustain=sustain, decay=decay)


def barrido(dur, f0, f1, vol=1.0):
    """Ruido filtrado que sube o baja (whoosh / papel)."""
    n = int(dur * SR)
    r = ruido(n)
    ks = np.geomspace(f0, f1, n)
    y = np.empty(n)
    acc = 0.0
    for i in range(n):
        acc += ks[i] * (r[i] - acc)
        y[i] = acc
    return vol * (y - pasa_bajos(y, 0.05)) * env(n, a=dur * 0.3, r=dur * 0.5)


def efectos():
    e = {}
    # --- Cuchi
    e["salto"] = 0.5 * glide(280, 720, 0.16) * env(int(0.16 * SR), r=0.05)
    e["agachar"] = 0.4 * glide(420, 160, 0.09, duty=0.25) * env(int(0.09 * SR), r=0.03)
    n = int(0.08 * SR)
    e["aterrizar"] = (0.6 * glide(140, 60, 0.08, "sine") + 0.15 * ruido(n)) * env(n, a=0.001, sustain=0, decay=0.03)
    e["correr"] = barrido(0.28, 0.05, 0.6, 1.4)
    e["aliento_listo"] = unir(0.35 * tono(E5 + 12, 0.06, "sine", decay=0.1), 0.35 * tono(A5 + 12, 0.1, "sine", decay=0.1))
    n = int(0.22 * SR)
    e["golpe"] = (0.7 * ruido(n) * env(n, a=0.001, sustain=0, decay=0.04)
                  + 0.8 * glide(150, 55, 0.22, "sine") * env(n, a=0.001, sustain=0, decay=0.08))
    xs = t(0.6)
    e["sin_aliento"] = (0.4 * glide(520, 130, 0.6) * (1 + 0.3 * np.sin(2 * np.pi * 12 * xs)) * env(len(xs), r=0.1)
                        + 0.15 * ruido(len(xs)) * env(len(xs), a=0.1, r=0.2))

    # --- La edad
    e["emoliente"] = unir(*[0.45 * glide(f, f * 1.5, 0.07, "sine") * env(int(0.07 * SR), r=0.02)
                            for f in (520, 700, 940, 1250)])
    xe = t(0.4)
    e["envejecer"] = 0.4 * glide(500, 180, 0.4, "tri") * (1 + 0.5 * np.sin(2 * np.pi * 9 * xe)) * env(len(xe), r=0.1)
    e["etapa"] = unir(0.3 * barrido(0.12, 0.3, 0.05, 1.0),
                      sum(0.25 * inst("campana", m, 0.6) for m in (C5, E5, G5, C6)))
    campana = lambda: (0.5 * sine(880, t(0.6)) + 0.25 * sine(2210, t(0.6))) * env(int(0.6 * SR), a=0.001, sustain=0, decay=0.18)
    e["anciano"] = unir(campana()[: int(0.3 * SR)], campana())
    golpecito = lambda f: 0.9 * glide(f, f * 0.6, 0.09, "sine") * env(int(0.09 * SR), a=0.002, sustain=0, decay=0.04)
    e["latido"] = unir(golpecito(90), silencio(0.08), 0.7 * golpecito(80))

    # --- Ayudas y personajes
    nm = int(0.5 * SR)
    xm = t(0.5)
    motor = 0.4 * square(65 + 10 * np.sin(2 * np.pi * 9 * xm), xm, 0.3) * (0.7 + 0.3 * np.sin(2 * np.pi * 18 * xm))
    pito = lambda: 0.35 * (square(466, t(0.12)) + square(587, t(0.12))) * env(int(0.12 * SR), r=0.02)
    e["mototaxi"] = unir(motor * env(nm, r=0.05), pito(), silencio(0.05), pito())
    e["atajo"] = unir(barrido(0.18, 0.05, 0.5, 1.2), 0.4 * glide(400, 1600, 0.2, "sine") * env(int(0.2 * SR), r=0.05))
    e["yape"] = unir(0.45 * inst("campana", 88, 0.18)[: int(0.12 * SR)], 0.45 * inst("campana", 93, 0.4))
    xw = t(0.55)
    trino = 2800 + 180 * np.sign(np.sin(2 * np.pi * 28 * xw))
    e["silbato"] = 0.35 * np.sin(2 * np.pi * np.cumsum(trino) / SR) * env(len(xw), a=0.01, r=0.08)
    xz = t(0.45)
    e["zorro"] = (0.35 * (square(hz(A3), xz, 0.4) + square(hz(Bb3 + 12 - 12) * 1.0, xz, 0.4))
                  * env(len(xz), a=0.005, sustain=0.3, decay=0.15)
                  + 0.25 * glide(220, 110, 0.45, "sine") * env(len(xz), r=0.1))

    # --- Metas y minijuegos
    e["meta"] = unir(*[0.4 * square(hz(m), t(d), 0.25) * env(int(d * SR), r=0.03, sustain=0.5, decay=0.2)
                       for m, d in ((C5, 0.09), (E5, 0.09), (G5, 0.09), (C6, 0.45))])
    e["mash"] = 0.3 * square(1200, t(0.018), 0.3) * env(int(0.018 * SR), a=0.001, r=0.008)
    e["zafar"] = unir(*[0.4 * tono(m, d) for m, d in ((G4, 0.08), (C5, 0.08), (E5, 0.3))])
    e["fallo"] = unir(*[0.4 * tono(m, d, "tri", decay=0.3, sustain=0.6) for m, d in ((E4, 0.18), (Eb, 0.18), (D4, 0.18), (Cs, 0.5))])

    # --- Interfaz
    e["dialogo"] = 0.3 * sine(900, t(0.035)) * env(int(0.035 * SR), a=0.002, r=0.015)
    e["elegir"] = unir(0.3 * square(660, t(0.04), 0.25) * env(int(0.04 * SR), r=0.01),
                       0.3 * square(990, t(0.06), 0.25) * env(int(0.06 * SR), r=0.02))
    e["confirmar"] = unir(0.35 * tono(C5 + 12, 0.06), 0.35 * tono(G5 + 12, 0.16)) + 0.0
    e["pagina"] = barrido(0.16, 0.6, 0.1, 1.0)
    e["pausa"] = unir(0.3 * square(880, t(0.08), 0.25) * env(int(0.08 * SR), r=0.02),
                      0.3 * square(660, t(0.12), 0.25) * env(int(0.12 * SR), r=0.04))
    e["reanudar"] = unir(0.3 * square(660, t(0.08), 0.25) * env(int(0.08 * SR), r=0.02),
                         0.3 * square(880, t(0.12), 0.25) * env(int(0.12 * SR), r=0.04))

    # --- Puntaje (modo infinito)
    e["racha"] = unir(0.35 * tono(E5 + 12, 0.05), 0.35 * tono(B5 + 12, 0.1))
    e["racha_perdida"] = 0.35 * glide(600, 200, 0.3, duty=0.3) * env(int(0.3 * SR), r=0.08)
    caja_reg = lambda: 0.4 * pasa_altos(ruido(int(0.06 * SR)), 0.4) * env(int(0.06 * SR), a=0.001, sustain=0, decay=0.02)
    e["puntos"] = unir(caja_reg(), silencio(0.03),
                       0.45 * (inst("campana", 96, 0.4) + inst("campana", 100, 0.4)))
    e["record"] = unir(*[0.35 * tono(m, 0.08) for m in (C5, E5, G5, C6, E5 + 12)],
                       0.4 * sum(inst("campana", m, 0.6) for m in (C6, E5 + 12, G5 + 12)))
    return e


# notas extra que usa "fallo"
Eb, Cs = 63, 61


# ---------------------------------------------------------------- guardar

# Sonidos que hizo el equipo: el generador nunca los pisa (aunque sean .wav)
PROPIOS = {"musica_nivel1", "atajo", "silbato", "voz_cuchi_1", "voz_cuchi_2", "voz_cuchi_3", "voz_cerdo", "voz_perro", "voz_rata"}


def guardar(nombre, x, pico=0.8):
    if nombre in PROPIOS or any(os.path.exists(os.path.join(SALIDA, f"{nombre}.{ext}")) for ext in ("mp3", "ogg")):
        print(f"  {nombre}: lo puso el equipo, no se toca")
        return
    x = x / (np.max(np.abs(x)) or 1) * pico
    datos = (x * 32767).astype("<i2").tobytes()
    ruta = os.path.join(SALIDA, f"{nombre}.wav")
    with wave.open(ruta, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(datos)
    print(f"  {nombre}.wav  {len(x) / SR:5.1f} s  {os.path.getsize(ruta) // 1024} KB")


if __name__ == "__main__":
    os.makedirs(SALIDA, exist_ok=True)
    filtro = sys.argv[1:]
    quiere = lambda n: not filtro or any(f in n for f in filtro)
    print("Música:")
    for fn in MUSICAS:
        if quiere(fn.__name__):
            guardar(fn.__name__, fn(), 0.7)
    print("Efectos:")
    for nombre, x in efectos().items():
        if quiere(nombre):
            guardar(nombre, x)
