// Lógica de los eventos de personajes.
//
// Cada evento recibe (esc, game, e):
//   esc   la escena del nivel, con estas herramientas:
//           esc.decir([{quien, texto}, ...], luego)      diálogo(s) seguidos
//           esc.elegir({quien, texto, opciones}, (i)=>{}) diálogo con opciones (i = índice elegido)
//           esc.mash({titulo, meta, limite, vejezSeg}, (exito)=>{}) machacar ESPACIO (sigues envejeciendo)
//           esc.edad(+/-años)                              sumar/restar años con texto flotante
//           esc.saltar(px)                                atajo: adelanta a Cuchi px píxeles
//           esc.acercarZorro(px)                          (solo N2) acerca al Zorro
//   game  game.state tiene: edad, tiempo (tardanza), yape, ayudoRata, pagoCoima, atajos
//   e     la entidad del spawn (por ejemplo e.salto si el nivel lo definió)
//
// Los textos están pensados para ser cortos y graciosos: es una jam.

export const EVENTOS = {
  // NIVEL 1: el Profe (un cerdo) te retiene con una "clase de refuerzo".
  cerdo(esc) {
    esc.decir(
      [
        {
          quien: "cerdo",
          texto:
            "¡Cuchi! Siéntate. Te perdiste la clase de ayer y hoy repasamos TODO el temario. Rapidísimo, cinco minutos.",
        },
        { quien: "cuchi", texto: "¡Profe, se me va el último bus!" },
      ],
      () => {
        esc.mash(
          {
            titulo: "¡Zafa de la clase! Machaca ESPACIO",
            meta: 14,
            limite: 4.5,
            vejezSeg: 1.2,
          },
          (exito) => {
            if (exito) {
              esc.game.logro("zafado");
              esc.decir([
                {
                  quien: "cuchi",
                  texto: "¡Me tengo que ir, profe! ¡Hablamos el lunes!",
                },
              ]);
            } else {
              esc.edad(6);
              esc.decir([
                {
                  quien: "cerdo",
                  texto:
                    "...y por eso hay que repasar todo el temario. (La clase te costó 6 años de vida.)",
                },
              ]);
            }
          },
        );
      },
    );
  },

  // El Oso perezoso te ofrece un emoliente: te rejuvenece (años de vida recuperados).
  oso(esc) {
    esc.elegir(
      {
        quien: "oso",
        texto: "¡Habla, sobrino! Tómate un emoliente, te fío. Ya me pagas más tarde.",
        opciones: ["Tomar emoliente (rejuvenece 6 años)", "No tengo tiempo"],
      },
      (i) => {
        if (i === 0) {
          esc.edad(-6);
          esc.contarEmoliente();
          esc.decir([
            {
              quien: "cuchi",
              texto: "Qué rico... ya me siento hasta escolar otra vez.",
            },
          ]);
        } else {
          esc.decir([{ quien: "oso", texto: "Qué apuro..." }]);
        }
      },
    );
  },

  // NIVEL 2: la Rata pide una ayudita por Yapa. Si la ayudas, el Perro te dará atajos.
  rata(esc, game) {
    const st = game.state;
    esc.elegir(
      {
        quien: "rata",
        texto:
          "Joven, deme una yapita... ¿me yapa unos solcitos? Tengo Yapa, no se preocupe.",
        opciones: ["Mandar S/ 5 por Yapa (te cuesta 4 años)", "Seguir de largo"],
      },
      (i) => {
        if (i === 0 && st.yape >= 5) {
          st.yape -= 5;
          st.ayudoRata = true;
          game.logro("causa");
          game.audio.efecto("yape");
          esc.edad(4); // pararse a sacar el celular cuesta años
          esc.decir([
            {
              quien: "rata",
              texto:
                "Dios se lo pague, joven. Si ve al Perro, dígale que va de mi parte.",
            },
          ]);
        } else if (i === 0) {
          esc.decir([
            { quien: "cuchi", texto: "No me alcanza ni para eso..." },
            { quien: "rata", texto: "Así es la vida en Lima." },
          ]);
        } else {
          st.ayudoRata = false;
          esc.decir([
            { quien: "rata", texto: "Qué fríos son los cuyes de ahora..." },
          ]);
        }
      },
    );
  },

  // NIVELES 2 y 3: el Perro conoce atajos, pero solo ayuda a quien ayudó a la Rata.
  perro(esc, game, e) {
    if (game.state.ayudoRata) {
      esc.decir(
        [
          {
            quien: "perro",
            texto:
              "¡Guau! La Rata me contó que eres buena gente. ¡Sígueme, conozco un atajo seguro!",
          },
          { quien: "cuchi", texto: "¡Gracias, perrito!" },
        ],
        () => esc.saltar(e.salto || 700),
      );
    } else {
      esc.decir([
        {
          quien: "perro",
          texto: "¡Guau! Tú no ayudas a nadie... Yo no te enseño mis atajos.",
        },
        {
          quien: "cuchi",
          texto: "Tenía que haberle dado el Yapa a la Rata...",
        },
      ]);
    }
  },

  // NIVEL 2: el Gallinazo (policía) quiere coima. Pagar cuesta Yapa y años; esquivarlo es un riesgo.
  gallinazo(esc, game) {
    const st = game.state;
    game.audio.efecto("silbato");

    const esquivar = () => {
      if (Math.random() < 0.5) {
        esc.decir([
          {
            quien: "cuchi",
            texto: "¡Se distrajo con un anticucho! ¡Corre, Cuchi!",
          },
        ]);
      } else {
        esc.edad(10); // los trámites te envejecen
        esc.acercarZorro(120);
        esc.decir([
          {
            quien: "gallinazo",
            texto:
              "¡Alto! ... Bueno, ya, pase. Pero me hizo perder el tiempo a mí también. (Perdiste 10 años y el Zorro se acerca)",
          },
        ]);
      }
    };

    esc.decir(
      [
        {
          quien: "gallinazo",
          texto:
            "Caballero, documentos de identidad, por favor. Control de identidad.",
        },
        { quien: "cuchi", texto: "No tengo, jefe." },
      ],
      () => {
        esc.elegir(
          {
            quien: "gallinazo",
            texto: "Uy, no sé... ¿cómo haríamos? Ayúdeme a ayudarlo.",
            opciones: [
              "Darle coima por Yapa (-S/ 10, +5 años)",
              "Intentar esquivarlo (50% de riesgo)",
            ],
          },
          (i) => {
            if (i === 0 && st.yape >= 10) {
              st.yape -= 10;
              st.pagoCoima = true;
              game.audio.efecto("yape");
              esc.edad(5);
              esc.decir([
                {
                  quien: "gallinazo",
                  texto: "Yapado. Buen viaje, ciudadano.",
                },
              ]);
            } else if (i === 0) {
              esc.decir(
                [{ quien: "cuchi", texto: "No tengo Yapa suficiente..." }],
                esquivar,
              );
            } else {
              esquivar();
            }
          },
        );
      },
    );
  },
  // NIVEL 1: Doña Alpaca vende chupetines en la puerta del colegio. Cuestan Yape, devuelven el aliento.
  vendedora(esc, game) {
    const st = game.state;
    const alpaca = (texto) => ({ quien: "alpaca", nombre: "Doña Alpaca", texto });
    esc.elegir(
      {
        ...alpaca("¡Chupetines, chupetines! Te devuelven el aliento, joven. Dos solcitos nomás, acepto Yape."),
        opciones: ["Comprar uno (S/ 2: recupera todo el aliento)", "No, gracias"],
      },
      (i) => {
        if (i === 0 && st.yape >= 2) {
          st.yape -= 2;
          esc.aliento = 1;
          esc.agotado = false;
          game.audio.efecto("yape");
          esc.flotante("¡Aliento a full!", "#9be3ff");
          game.logro("golosinero");
          esc.decir([alpaca("¡Yapadito! Y no le cuente a su mamá que comió dulce antes de cenar.")]);
        } else if (i === 0) {
          esc.decir([{ quien: "cuchi", texto: "No me alcanza ni para un chupetín..." }]);
        } else {
          esc.decir([alpaca("Ya, joven, pero después no venga llorando por aliento.")]);
        }
      },
    );
  },

  // VÍA EXPRESA: el cobrador de combi (primo del Profe) te ofrece llevarte. A veces cumple...
  cobrador(esc, game) {
    const st = game.state;
    const cobrador = (texto) => ({ quien: "cerdo", nombre: "Cobrador", texto });
    esc.elegir(
      {
        ...cobrador("¡Sube, sube, hay sitio! ¡Al fondo hay sitio! Te llevo hasta la salida, dos soles nomás. Soy primo de tu profe, confía."),
        opciones: ["Subir a la combi (S/ 2)", "Sigo a pie"],
      },
      (i) => {
        if (i === 0 && st.yape >= 2) {
          st.yape -= 2;
          game.audio.efecto("yape");
          if (Math.random() < 0.65) {
            esc.edad(2); // el tráfico igual te envejece un poco
            esc.saltar(1500);
            game.logro("pasajero");
            esc.decir([cobrador("¡Bajan en la salida! Bueno... casi en la salida. Pasos largos, joven.")]);
          } else {
            esc.edad(4);
            game.logro("estafado");
            esc.decir([
              cobrador("¡Bajan, bajan! Hasta aquí nomás, la combi se malogró."),
              { quien: "cuchi", texto: "¿Y mi vuelto?" },
              cobrador("¿Vuelto? ¿Qué vuelto? Saludos a tu profe."),
            ]);
          }
        } else if (i === 0) {
          esc.decir([{ quien: "cuchi", texto: "No tengo ni para el pasaje..." }]);
        } else {
          esc.decir([cobrador("¡Ya, ya! Sigue caminando nomás, que la Vía Expresa no se acaba nunca.")]);
        }
      },
    );
  },

  // NIVEL 3: la Tía Rata, la chismosa del barrio, te atrapa con un chisme. Hay que zafar.
  chismosa(esc, game) {
    const tia = (texto) => ({ quien: "rata", nombre: "Tía Rata", texto });
    esc.decir(
      [
        tia("¡Cuchi, hijito! ¿Ya sabes lo del vecino del cuarto piso? Ven, ven, que te cuento..."),
        { quien: "cuchi", texto: "¡Tía, estoy apurado!" },
      ],
      () => {
        esc.mash({ titulo: "¡Zafa del chisme! Machaca ESPACIO", meta: 14, limite: 4.5, vejezSeg: 1.2 }, (exito) => {
          if (exito) {
            esc.decir([{ quien: "cuchi", texto: "¡Después me cuenta, tía! ¡Bendición!" }]);
          } else {
            esc.edad(5);
            game.logro("chismoso");
            esc.decir([tia("...y por eso el vecino se mudó a Chorrillos. (El chisme te costó 5 años.)")]);
          }
        });
      },
    );
  },
};
