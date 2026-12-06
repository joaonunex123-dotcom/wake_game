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

## Modos (v5)
- **Lancha**: lago comprido e infinito, a lancha anda reto (sem curva).
- **Cable park**: cabo aéreo com torres, corda vindo de cima, kickers, rail e box.
- Troque pelo botão **Pausa** (na tela ou no celular), pelo lobby ou pela tecla **M**. **Esc** pausa.
- Na água o celular comanda a prancha 1:1 (apontar + borda), relativo ao rumo da lancha/cabo.
- **No ar**: aponte o celular pro lado em relação à posição do pulo — ~25° = 180, ~60° = 360, ~95° = 540, ~130° = 720. O maior ângulo vale (voltar não desfaz) e a prancha gira suave até lá. Inverts (backroll etc.) desligados por enquanto.
- **Switch**: depois de um 180 você não precisa virar o celular; inclinar pra direita continua sendo a direita e o topo do celular continua sendo a ponta da frente.
- **Grabs**: só 4 botões — Nose, Tail, Indy, Stalefish. Quando você está **switch**, Nose e Tail trocam de lugar no celular.
- Qualidade gráfica cai sozinha se o PC não aguentar 45 fps.
