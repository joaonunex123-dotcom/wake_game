# Snow Castor — snowboard com o celular como prancha

Jogo de snowboard em 3D (Three.js) no navegador do PC. O mapa é o Cerro Castor, em Ushuaia: a descida vai do cume (1057 m) até a base (195 m), passando por Gran Castor, Snowpark, bosque de lengas e Cota 480. A pista é estreita (~22 m), sinuosa e tem barrancos dos lados, com bosque fechado e neve fofa logo na beira. São 20 rampas: 14 espalhadas pela pista e 6 no snowpark, que tem duas linhas.

- `index.html` + `game.js`: o jogo (PC)
- `controller.html`: o controle (celular, via QR code)
- `index.html?demo`: piloto automático

## Controle
Segure o celular deitado, em pé (topo = bico), com a tela pra cima. Aponte pra tela e toque em **Calibrar**.
- **Apontar**: direção da prancha. Topo do celular apontando pra tela = morro abaixo.
- **Inclinar pros lados**: borda. A prancha só segura de lado com borda; reta, ela derrapa.
- **Toque rápido ou puxão pra cima**: pop.
- **No ar**: aponte pro lado pra girar (volte ao centro e ele completa o 180/360). Incline forte (~26° além da borda da decolagem) pra fazer flip (Wildcat/Tamedog); passou de ~1/3 de volta, ele completa sozinho. Segure numa parte da prancha pra fazer grab (Nose, Tail, Indy, Stalefish). No switch, os botões trocam de lado.

Teclado: ← → curva · ↓ freia · ↑ agacha · Espaço pop · no ar ← → giro, W/S flip, 1–4 grabs · R levanta · Esc pausa.

## Física
- Gravidade ao longo da encosta, arrasto do ar e atrito da base.
- A borda segura a prancha de lado; sem borda ela escorrega. Derrapar freia e solta spray.
- **Pegar a borda**: escorregar de lado pro lado da borda enterrada derruba.
- **Neve fofa** fora da pista: a prancha afunda mais quando está devagar e flutua com velocidade. Afundar freia, e enterrar o bico derruba (levante o bico).
- **Neve que afunda**: a prancha marca a neve por onde passa. Na pista fica um risco raso; na neve fofa abre uma vala com bordinha. Quedas deixam cratera.
- Pouso: cai se a prancha estiver tombada demais (> 58°), atravessada em relação à direção (52°–128°) ou se o impacto no flat for muito forte.

## Ajustes (game.js)
`THK` perfil da montanha · `KT`/`KICK` tamanho e posição das rampas · `sinkEq()` quanto afunda · `rideForces()` atrito e borda · `airControl()` velocidade de giro/flip.
