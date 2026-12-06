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

## Modos (v4)
- **Lancha**: lago com margem. A lancha anda numa pista fechada e faz curvas de 180°; a marola dela fica na água (as cristas abrem e perdem força com o tempo). Depois da curva você cruza a marola antiga — pule ela também (manobra ganha o prefixo **Roller**).
- **Cable park**: cabo aéreo com torres, carrinho e corda vindo de cima; kickers, rail e box nas retas.
- Troca no lobby ou com a tecla **M**. `?cable` na URL abre direto no cable park; `?demo` liga o piloto automático.
- A direção do controle é **relativa ao rumo** da lancha/cabo: na curva você não precisa girar o celular junto.
- Grabs segurados por mais tempo viram **Tweaked** (a prancha torce). Nos giros, o manete passa por trás das costas.
