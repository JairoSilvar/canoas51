# Canoas 51 — manifesto de licenças (GDD v2.0, GEO-001)

Atualizado em 28/12/2026. Os créditos visíveis no jogo ficam no menu "Créditos e fontes". As versões e arquivos vêm de `jogo/assets/CREDITOS_RECURSOS.txt`.

## Dados geográficos

| Dado | Fonte | Licença | Situação |
|---|---|---|---|
| Ruas, sentidos, pontes, edificações, trilhos e pontos de interesse | OpenStreetMap | ODbL 1.0, com atribuição "© colaboradores do OpenStreetMap" | Em uso, com atribuição no jogo. A base derivada (`assets/canoas.json`) segue a ODbL |
| Eixos e larguras de vias, bairros, cotas altimétricas, monumentos e ortofoto 2025 | GeoCanoas, da Prefeitura de Canoas | **A confirmar com a Prefeitura** | **BLOQUEIO para publicação comercial**. Uso liberado só para protótipo |
| Espelho com ondas nos rios (v10.17, só no Alto) | three.js r160, Water.js | MIT | Em uso, em vendor/three/examples/jsm/objects/ |
| Rios de Canoas (v10.17) | Recorte da foto aérea do GeoCanoas já usada no jogo | Mesma condição da foto aérea (GEO-001 pendente) | Em uso |
| Carros do trânsito (v10.16): sedã, SUV, SUV grande, picape, van, hatch | Kenney Car Kit 3.1 | CC0 1.0 | Em uso |
| Reflexo noturno dos carros (v10.16) | Poly Haven, Modern Buildings Night (Greg Zaal) | CC0 1.0 | Em uso |
| Mobiliário de calçada (v10.15): contêiner de lixo, hidrante, banco, sacos de lixo | KayKit City Builder Bits 1.0, Kay Lousberg (GitHub KayKit-Game-Assets) | CC0 1.0 | Em uso, em assets/kaykit115/ |
| Altura dos prédios de 3 andares ou mais (v10.14) | Google Open Buildings 2.5D Temporal v1 (retrato de 30/06/2023, células de 7,5 m) | CC BY 4.0 / ODbL 1.0, com atribuição | Em uso. O contorno dos prédios continua do GeoCanoas; só a altura foi ajustada |
| Estações de trem | TRENSURB (Carta de Serviços) | Informação pública | Só nomes e posições |
| Código do município | IBGE | Informação pública | — |

## Arte, modelos e áudio

| Recurso | Fonte | Licença |
|---|---|---|
| Texturas de asfalto, calçada e concreto e céus HDRI | Poly Haven | CC0 |
| Asphalt031 e Concrete049 (v10.4) | ambientCG | CC0 |
| Car Kit (táxi, ambulância, lixo, viatura, bombeiros, entrega) e City Kit Roads (cones, barreiras, sinalizadores, placa) | Kenney | CC0 |
| Car Concept | Khronos glTF Sample Assets | CC-BY 4.0 |
| Motocicletas | Poly by Google | CC BY 3.0 |
| Caminhão, pedestres e pilotos | Quaternius | CC0 |
| Carros adaptados (Guri Turbo e Bagual R) | IvOfficial e David Sirera | CC BY 3.0. Marcas de origem removidas |
| Sons (motores, buzina, passos, partida) | OpenGameArt (domasx2, GGBotNet, looneybits, GboxMikeFozzy: CC0; dklon: CC BY-SA 3.0) | Conforme cada autor |

## Software

| Biblioteca | Licença |
|---|---|
| three.js r160 | MIT |
| three-mesh-bvh | MIT |
| nipplejs | MIT |
| hls.js 1.5.17 (light) | Apache 2.0 |

## Rádio

| Item | Situação |
|---|---|
| Total Hits | Rádio do próprio Jairo |
| Atlântida, Gaúcha, Antena 1, Guaíba, Mix FM, Eldorado, Continental e Jovem Pan | O jogo toca o stream público de cada emissora, direto do servidor dela, e não grava nada. Os endereços vêm do Radio Browser. **O GDD (AUD-002) pede direito de stream registrado: falta autorização das emissoras antes da publicação comercial.** Desde a v10.10 o rádio só conecta depois que o jogador liga |


## Adicionado na v10.13
- **KTX2Loader, WorkerPool** (three.js r160, MIT) e **ktx-parse**, **zstddec** (MIT): em `jogo/vendor/three/examples/jsm/`.
- **Basis Universal transcoder** (`basis_transcoder.js/.wasm`, Binomial LLC, Apache-2.0): em `jogo/vendor/three/examples/jsm/libs/basis/`.
- `assets/ortho.ktx2`: a mesma foto aérea de `assets/ortho.jpg`, só recomprimida para a placa de vídeo (2048×4096, ETC1S), com a ferramenta `ktx2-encoder` (MIT). Licença e fonte da foto: as mesmas do JPG original.
