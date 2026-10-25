# Genera música y efectos de DEMO (originales, sin derechos) en assets/audio/*.wav
#   python tools/generar-audio.py
# Si luego ponen un .mp3 con el mismo nombre, el juego usa ese en lugar del .wav.

import os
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
    na = max(1, int(a * SR))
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


def sine(f, x):
    return np.sin(2 * np.pi * f * x)


def ruido(n):
    return rng.uniform(-1, 1, n)


def pasa_bajos(x, k=0.15):
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += k * (v - acc)
        y[i] = acc
    return y


# ---------------------------------------------------------------- instrumentos

def inst(nombre, midi, dur):
    f = hz(midi)
    x = t(dur)
    n = len(x)
    if nombre == "lead":
        return 0.35 * square(f, x, 0.25) * env(n, r=0.04, sustain=0.6, decay=0.25)
    if nombre == "pluck":  # charango / guitarra: ataque fuerte y se apaga
        return 0.4 * (square(f, x, 0.5) * 0.5 + tri(f * 2, x) * 0.5) * env(n, r=0.03, sustain=0.0, decay=0.12)
    if nombre == "flauta":  # quena: seno con vibrato y un poco de aire
        vib = 1 + 0.008 * np.sin(2 * np.pi * 5.5 * x) * np.clip(x / 0.25, 0, 1)
        fase = 2 * np.pi * np.cumsum(f * vib) / SR
        s = np.sin(fase) + 0.25 * np.sin(2 * fase) + 0.04 * ruido(n)
        return 0.4 * s * env(n, a=0.04, r=0.08)
    if nombre == "bajo":
        return 0.55 * tri(f, x) * env(n, r=0.03, sustain=0.7, decay=0.3)
    if nombre == "acorde":  # pad suave
        return 0.12 * (tri(f, x) + tri(f * 1.003, x)) * env(n, a=0.05, r=0.15)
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
    return 0.15 * (r - pasa_bajos(r, 0.5)) * env(n, a=0.001, r=0.01, sustain=0, decay=0.015)


# ---------------------------------------------------------------- secuenciador

class Tema:
    def __init__(self, bpm, compases, tiempos=4, loop=True):
        self.spb = 60 / bpm
        self.largo = compases * tiempos * self.spb
        self.loop = loop
        self.buf = np.zeros(int((self.largo + 3) * SR))

    def poner(self, beat, sonido, vol=1.0):
        i = int(beat * self.spb * SR)
        self.buf[i:i + len(sonido)] += sonido[: len(self.buf) - i] * vol

    def nota(self, beat, dur, midi, nombre, vol=1.0):
        if midi is None:
            return
        self.poner(beat, inst(nombre, midi, dur * self.spb), vol)

    def acorde(self, beat, dur, notas, vol=1.0):
        for m in notas:
            self.nota(beat, dur, m, "acorde", vol)

    def render(self):
        n = int(self.largo * SR)
        out = self.buf[:n].copy()
        if self.loop:  # lo que suena después del final entra al inicio: bucle sin cortes
            cola = self.buf[n:]
            out[: len(cola)] += cola[: n]
        else:
            out = self.buf[: n + int(1.5 * SR)]
        return out


# Notas MIDI útiles
A2, C3, D3, E3, F3, G3 = 45, 48, 50, 52, 53, 55
A3, B3, C4, D4, E4, F4, G4 = 57, 59, 60, 62, 64, 65, 67
A4, B4, C5, D5, E5, F5, G5, A5, C6 = 69, 71, 72, 74, 76, 77, 79, 81, 84
_ = None


def melodia(tema, inicio, notas, nombre, vol=1.0, paso=0.5):
    """notas: lista de (midi|None, duración en pasos)."""
    b = inicio
    for m, d in notas:
        tema.nota(b, d * paso * 0.95, m, nombre, vol)
        b += d * paso
    return b


def cumbia_ritmo(tema, compases, raices, vol=1.0):
    for c in range(compases):
        b0 = c * 4
        raiz = raices[c % len(raices)]
        # bajo de cumbia: 1 y 3, con la quinta
        tema.nota(b0, 1.4, raiz, "bajo", vol)
        tema.nota(b0 + 1.5, 0.4, raiz + 7, "bajo", 0.7 * vol)
        tema.nota(b0 + 2, 1.4, raiz + 7, "bajo", vol)
        tema.nota(b0 + 3.5, 0.4, raiz, "bajo", 0.7 * vol)
        for k in range(4):
            tema.poner(b0 + k, bombo(), 0.5 * vol if k % 2 else 0.8 * vol)
        for k in range(8):  # güiro en corcheas: largo-corto
            tema.poner(b0 + k * 0.5, guiro(0.12 if k % 2 == 0 else 0.06), vol)
        tema.poner(b0 + 1, caja(), 0.6 * vol)
        tema.poner(b0 + 3, caja(), 0.6 * vol)


# ---------------------------------------------------------------- temas

def musica_menu():
    tm = Tema(96, 8)
    prog = [A2, G3 - 12, F3 - 12, E3 - 12]
    cumbia_ritmo(tm, 8, prog * 2, 0.9)
    acordes = [[A3, C4, E4], [G3, B3, D4], [F3, A3, C4], [E3, G3 + 1, B3]]
    for c in range(8):
        tm.acorde(c * 4, 4, acordes[c % 4], 0.9)
    frase1 = [(A4, 1), (C5, 1), (D5, 1), (E5, 2), (D5, 1), (C5, 1), (A4, 1),
              (G4, 2), (A4, 1), (C5, 1), (D5, 2), (C5, 2),
              (A4, 1), (C5, 1), (D5, 1), (E5, 1), (G5, 2), (E5, 2),
              (D5, 2), (C5, 1), (B4, 1), (G4 + 1, 4)]
    frase2 = [(E5, 2), (D5, 1), (E5, 1), (G5, 2), (E5, 2),
              (D5, 1), (C5, 1), (D5, 2), (B4, 2), (G4, 2),
              (A4, 1), (C5, 1), (E5, 2), (D5, 1), (C5, 1), (A4, 2),
              (C5, 2), (B4, 2), (G4 + 1, 2), (_, 2)]
    b = melodia(tm, 0, frase1, "pluck", 0.9)
    melodia(tm, 16, frase2, "pluck", 0.9)
    return tm.render()


def musica_nivel1():  # La última clase: alegre y apurado
    tm = Tema(132, 8)
    prog = [(C3, [C4, E4, G4]), (G3 - 12, [B3, D4, G4]), (A2, [A3, C4, E4]), (F3 - 12, [A3, C4, F4])]
    for c in range(8):
        raiz, ac = prog[c % 4]
        for k in range(8):
            tm.nota(c * 4 + k * 0.5, 0.4, raiz + (12 if k % 2 else 0), "bajo", 0.8)
            tm.poner(c * 4 + k * 0.5, hihat(), 1.0)
        tm.poner(c * 4, bombo(), 0.8)
        tm.poner(c * 4 + 2, bombo(), 0.8)
        tm.poner(c * 4 + 1, caja(), 0.5)
        tm.poner(c * 4 + 3, caja(), 0.5)
        tm.acorde(c * 4, 4, ac, 0.7)
    frase = [(E5, 1), (G5, 1), (E5, 1), (C5, 1), (D5, 2), (G4, 2),
             (A4, 1), (C5, 1), (E5, 1), (D5, 1), (C5, 2), (_, 2),
             (E5, 1), (G5, 1), (A5, 1), (G5, 1), (E5, 2), (C5, 2),
             (D5, 1), (E5, 1), (D5, 1), (B4, 1), (C5, 4)]
    melodia(tm, 0, frase, "lead", 0.8)
    melodia(tm, 16, frase, "lead", 0.8)
    return tm.render()


def musica_nivel2():  # El callejón del Zorro: persecución tensa
    tm = Tema(152, 8)
    raices = [A2, A2, F3 - 12, E3 - 12]
    for c in range(8):
        r = raices[c % 4]
        for k in range(8):
            tm.nota(c * 4 + k * 0.5, 0.35, r if k % 4 != 3 else r + 12, "bajo", 0.9)
            tm.poner(c * 4 + k * 0.5, hihat(), 0.9)
        for k in range(4):
            tm.poner(c * 4 + k, bombo(), 0.85)
        tm.poner(c * 4 + 1, caja(), 0.7)
        tm.poner(c * 4 + 3, caja(), 0.7)
    riff = [(A4, 1), (_, 1), (A4, 1), (C5, 1), (_, 1), (A4, 1), (D5, 1), (C5, 1),
            (A4, 1), (_, 1), (A4, 1), (E5, 1), (_, 1), (D5, 1), (C5, 1), (B4, 1)]
    for rep in range(4):
        melodia(tm, rep * 8, riff, "lead", 0.7)
    for c in (4, 5, 6, 7):  # alarma arriba en la segunda mitad
        melodia(tm, c * 4, [(E5, 2), (F5, 2), (E5, 2), (D5, 2)], "flauta", 0.35)
    return tm.render()


def musica_nivel3():  # Corre, Cuchi, corre: huayno con quena
    tm = Tema(140, 16, tiempos=2)
    prog = [A2, C3, G3 - 12, A2, A2, F3 - 12, G3 - 12, E3 - 12] * 2
    acordes = {A2: [A3, C4, E4], C3: [G3, C4, E4], G3 - 12: [G3, B3, D4],
               F3 - 12: [F3, A3, C4], E3 - 12: [E3, G3 + 1, B3]}
    for c in range(16):
        b0 = c * 2
        r = prog[c]
        tm.poner(b0, bombo(), 0.9)
        tm.poner(b0 + 1, bombo(), 0.6)
        tm.nota(b0, 0.9, r, "bajo", 0.9)
        tm.nota(b0 + 1, 0.9, r + 7, "bajo", 0.7)
        # rasgueo de charango: largo-corto-corto (huayno)
        for off, d in ((0, 0.5), (0.5, 0.25), (0.75, 0.25), (1, 0.5), (1.5, 0.25), (1.75, 0.25)):
            for m in acordes[r]:
                tm.nota(b0 + off, d, m + 12, "pluck", 0.22)
    quena = [(E5, 1), (D5, 0.5), (C5, 0.5), (A4, 2), (C5, 1), (D5, 1), (E5, 2),
             (G5, 1), (E5, 0.5), (D5, 0.5), (C5, 1), (D5, 1), (E5, 4),
             (A5, 1), (G5, 0.5), (E5, 0.5), (D5, 1), (C5, 1), (A4, 2), (C5, 2),
             (D5, 1), (C5, 0.5), (A4, 0.5), (G4, 1), (G4 + 1, 1), (A4, 4)]
    melodia(tm, 0, quena, "flauta", 0.9, paso=1)
    return tm.render()


def musica_victoria():
    tm = Tema(120, 2, loop=False)
    melodia(tm, 0, [(C5, 1), (E5, 1), (G5, 1), (C6, 3)], "lead", 0.9)
    tm.acorde(1.5, 2.5, [C4, E4, G4, C5], 1.2)
    tm.nota(1.5, 2.5, C3, "bajo")
    tm.poner(1.5, bombo(), 0.8)
    melodia(tm, 0, [(G4, 1), (C5, 1), (E5, 1), (G5, 3)], "pluck", 0.5)
    return tm.render()


def musica_derrota():
    tm = Tema(80, 2, loop=False)
    melodia(tm, 0, [(E5, 1), (D5, 1), (C5, 1), (B4, 1), (A4, 4)], "flauta", 0.9)
    tm.acorde(2, 4, [A3, C4, E4], 1.0)
    tm.nota(2, 4, A2, "bajo", 0.8)
    return tm.render()


# ---------------------------------------------------------------- efectos

def glide(f0, f1, dur, forma="square", duty=0.5):
    x = t(dur)
    f = np.geomspace(f0, f1, len(x))
    fase = np.cumsum(f) / SR
    if forma == "square":
        return np.where(fase % 1 < duty, 1.0, -1.0)
    return np.sin(2 * np.pi * fase)


def unir(*partes):
    return np.concatenate(partes)


def efectos():
    e = {}
    e["salto"] = 0.5 * glide(280, 720, 0.16) * env(int(0.16 * SR), r=0.05)
    n = int(0.22 * SR)
    e["golpe"] = (0.7 * ruido(n) * env(n, a=0.001, sustain=0, decay=0.04)
                  + 0.8 * glide(150, 55, 0.22, "sine") * env(n, a=0.001, sustain=0, decay=0.08))
    e["emoliente"] = unir(*[0.45 * glide(f, f * 1.5, 0.07, "sine") * env(int(0.07 * SR), r=0.02)
                            for f in (520, 700, 940, 1250)])
    nm = int(0.5 * SR)
    xm = t(0.5)
    motor = 0.4 * square(65 + 10 * np.sin(2 * np.pi * 9 * xm), xm, 0.3) * (0.7 + 0.3 * np.sin(2 * np.pi * 18 * xm))
    pito = lambda: 0.35 * (square(466, t(0.12)) + square(587, t(0.12))) * env(int(0.12 * SR), r=0.02)
    e["mototaxi"] = unir(motor * env(nm, r=0.05), pito(), np.zeros(int(0.05 * SR)), pito())
    xs = t(0.6)
    e["sin_aliento"] = (0.4 * glide(520, 130, 0.6) * (1 + 0.3 * np.sin(2 * np.pi * 12 * xs)) * env(len(xs), r=0.1)
                        + 0.15 * ruido(len(xs)) * env(len(xs), a=0.1, r=0.2))
    campana = lambda: (0.5 * sine(880, t(0.6)) + 0.25 * sine(2210, t(0.6))) * env(int(0.6 * SR), a=0.001, sustain=0, decay=0.18)
    e["anciano"] = unir(campana()[: int(0.3 * SR)], campana())
    e["meta"] = unir(*[0.4 * square(hz(m), t(d), 0.25) * env(int(d * SR), r=0.03, sustain=0.5, decay=0.2)
                       for m, d in ((C5, 0.09), (E5, 0.09), (G5, 0.09), (C6, 0.45))])
    e["dialogo"] = 0.3 * sine(900, t(0.035)) * env(int(0.035 * SR), a=0.002, r=0.015)
    e["elegir"] = unir(0.3 * square(660, t(0.04), 0.25) * env(int(0.04 * SR), r=0.01),
                       0.3 * square(990, t(0.06), 0.25) * env(int(0.06 * SR), r=0.02))
    e["mash"] = 0.3 * square(1200, t(0.018), 0.3) * env(int(0.018 * SR), a=0.001, r=0.008)
    e["pausa"] = unir(0.3 * square(880, t(0.08), 0.25) * env(int(0.08 * SR), r=0.02),
                      0.3 * square(660, t(0.12), 0.25) * env(int(0.12 * SR), r=0.04))
    return e


# ---------------------------------------------------------------- guardar

def guardar(nombre, x, pico=0.8):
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
    print("Música:")
    for fn in (musica_menu, musica_nivel1, musica_nivel2, musica_nivel3, musica_victoria, musica_derrota):
        guardar(fn.__name__, fn(), 0.7)
    print("Efectos:")
    for nombre, x in efectos().items():
        guardar(nombre, x)
