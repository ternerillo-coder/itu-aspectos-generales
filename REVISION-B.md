# Clase B, «¿Tratar o no tratar?»: revisión adversarial del guion

Punto de partida: guion literal de 50 minutos. Se conserva su hilo (Rosario, Laura, Carmen, Teresa) y su tesis. Esto es lo que se ha cambiado y por qué.

## Lo que había que corregir

| Guion | Problema | Qué hace la clase |
|---|---|---|
| Unas 2.750 palabras para 50 minutos | A 110 palabras por minuto son unos 25 minutos | Votaciones, un diálogo por parejas y tres casos de cierre |
| IDSA 2024 para gramnegativos resistentes | Hay versión de 2026, según prensa especializada; no comprobado en la web de IDSA | Cita la de 2026 en notas y fuentes |
| Pielonefritis sin duraciones | Es lo que un médico joven necesita para firmar | Pantalla con fármaco, días y condición del 10 % de resistencia |
| La imagen, en segundo plano | EAU 2026: descartar obstrucción, fuerte | Ecografía en la primera hora |
| Preguntas finales de sí o no | Repiten respuestas ya dadas | Tres casos nuevos con cuatro opciones |

## Lo que faltaba

- Tratar la bacteriuria asintomática en mujeres con ITU de repetición es **perjudicial** (EAU 2026, nivel 1b; no cribar ni tratar, fuerte).
- Las dos excepciones no pesan igual: cirugía que rompe mucosa, fuerte (1a); embarazo, **débil**, con evidencia antigua.
- No había ningún varón ni ninguna embarazada. Ahora están Andrés, Carlos y una gestante.
- Cuándo sí pedir urocultivo, y no pedir cultivo de control tras curarse.
- Fosfomicina oral, nitrofurantoína y pivmecilinam no sirven en la pielonefritis (fuerte).
- Gérmenes por escenario.

## Discrepancia entre guías

Delirium con bacteriuria, sin fiebre ni inestabilidad. IDSA 2019: buscar otras causas y observar (fuerte, evidencia muy baja). EAU 2026 incluye el delirium entre los signos posibles de ITU sistémica, y advierte de que puede tener otra explicación. La clase sigue a la IDSA y lo dice en las notas.

## Evidencia que conviene no sobrevender

- Ibuprofeno en la cistitis: dos tercios sin antibiótico, pero más síntomas y más pielonefritis (Gágyor, BMJ 2015, [10.1136/bmj.h6544](https://doi.org/10.1136/bmj.h6544)).
- Más agua: 1,7 frente a 3,2 episodios al año, solo en mujeres que bebían poco; ensayo financiado por una empresa de agua (Hooton, 2018, [10.1001/jamainternmed.2018.4204](https://doi.org/10.1001/jamainternmed.2018.4204)). EAU: débil.
- Drenaje: 8,8 % frente a 19,2 % de mortalidad, en una cohorte retrospectiva (Borofsky, 2013, [10.1016/j.juro.2012.09.088](https://doi.org/10.1016/j.juro.2012.09.088)). Asociación, no causalidad. La recomendación EAU de descomprimir es fuerte.
- MV140: el dato frente a placebo sale de un solo ensayo. EAU: débil y dentro de ensayo clínico.

## Sin verificar

- Comercialización en España de pivmecilinam y nitroxolina: comprobar en CIMA.
- Resistencia local a quinolonas y cefalosporinas.
- Las 48 horas para reconsultar son un plazo práctico, no una cifra de guía.
- Carlos tiene obstrucción y fiebre que baja. La recomendación fuerte de la EAU es para la sepsis; aquí el drenaje el mismo día es práctica habitual.

## El balance final

Cada opción errónea está marcada en `src/escenas-b.js` (campo `er`): `+` trata de más, `-` trata de menos o tarde, `x` otro error. Es una clasificación docente, no una escala validada. Refleja la opción más votada, no la de cada alumno.
