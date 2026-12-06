# Wake — celular como prancha (lancha + cable park)

Jogo de wakeboard em 3D (Three.js) no navegador do PC. A prancha copia a orientação do celular em todos os eixos.

- `index.html` — o jogo (PC)
- `controller.html` — o controle (celular, via QR code)
- `index.html?demo` — piloto automático (o mesmo do trailer)

## Como segurar
Celular deitado, em pé (topo = bico), tela pra cima. Toque **Calibrar** com ele apontado pra tela do PC.
O celular manda a orientação completa (quaternion, ~60/s). Girar aponta a prancha, inclinar dá borda, levantar o bico freia, capotar no ar = backroll/tantrum. Toque ou puxão = pop. No ar, dedo parado numa parte da prancha = grab.

## Física
Massa única na prancha, passo fixo (6 subpassos por frame). Cinco pontos de contato (bico, rabeta, centro, bordas), e cada ponto abaixo da água recebe:
- **empuxo**: mola + amortecimento ao longo da normal da superfície
- **planeio**: sustentação ∝ v² ao longo da normal da prancha
- **placa plana**: água empurra a face quando a prancha se move "através" dela (é o que faz a borda cavar e o bico enterrar)
- **quilhas**: resistem a escorregar de lado (prancha reta de lado = slide)
- **atrito** ao longo da prancha

Mais gravidade e **corda** (mola-amortecedor de 17 m presa na torre, só puxa esticada). A esteira é um campo de altura com face e crista; você decola quando a água "cai" mais rápido que você. Manobras são medidas pela rotação real da prancha no ar (spin no eixo do mundo, flip/roll nos eixos da prancha).

Quedas: bico/rabeta enterrados, borda errada enterrando, prancha tombada > 70°, aterrissar torto ou atravessado (> 55° da direção do movimento).

## Rodar (precisa HTTPS pros sensores)
Roda no Mac, dentro da pasta `wake`:
```
npx vercel --prod
```
Abra a URL no PC e escaneie o QR.

Só teclado — roda no Mac: `npx serve .` → `http://localhost:3000`
← → apontar/girar · ↑ cavar · Espaço pop · no ar W/S flip, A/D roll · 1–7 grabs · P liga/desliga o celular na tela

## Ajustes (topo do script e função step)
`U` velocidade do barco · `ROPE` corda · `WH`/`FACE` marola · coeficientes em `step()`: 300 (empuxo), .12 (planeio), 1.3 (placa), 2.2 (quilhas) · pop = `P.v.y+=3.6` em `doPop()`.

## Versão 6 — base de jogabilidade (de pouco em pouco)
Só o básico, pra afinar antes de voltar com giros e grabs:
- **Carving**: na água a prancha copia o celular. Girar aponta, inclinar pros lados dá borda. A prancha desliza fácil pra frente e só segura de lado com borda do lado certo.
- **Toe air / Heel air**: cave contra a marola e dê o pop (puxão pra cima no celular) na crista. O pop soma pouco (no máx. 1,5 m/s) e a subida tem teto, pra não virar mega pop.
- **Toe 180 / Heel 180**: no ar, gire o celular **rápido** passando de ~45° pro lado (mais de 250°/s). Devagar não acontece nada. Cai switch; volte o celular pro centro.
- **Indy**: único botão no celular; segure no ar.
- **Ollie**: pop no flat.
- **Slide**: com a prancha reta (sem borda), aponte ~70° pro lado.
- **Surface 180**: no slide, passe de ~95°; a prancha completa o 180 e, quando você volta o celular pro centro, já está switch (inclinar pra direita continua sendo direita).
- No ar a prancha fica como saiu e nivela sozinha; só cai se pousar muito atravessado (> 70°).
- Pausa (botão, Esc ou no celular) troca entre Lancha e Cable park.
