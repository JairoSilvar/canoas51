# Como publicar o Canoas 51 online (teste no celular)

O jogo é um **site estático**: não tem servidor próprio nem banco de dados. **Publique só a pasta `jogo/`.** As pastas `runtime/` (Python portátil) e `ferramentas/` são para uso local e não sobem.

## Opção recomendada: GitHub + Vercel (o mesmo caminho dos seus outros projetos)

1. Crie um repositório no GitHub, por exemplo `canoas51`, de preferência **privado** enquanto estiver em teste.
2. Envie o **conteúdo** da pasta `jogo/` para a raiz do repositório. O `index.html` precisa ficar na raiz.
   - Pelo site: "Add file → Upload files" e arraste tudo o que está dentro de `jogo/`, inclusive as subpastas `assets/` e `vendor/`.
   - O maior arquivo tem cerca de 6,4 MB, abaixo do limite de 100 MB por arquivo do GitHub.
3. Na Vercel, faça "Add New → Project", importe o repositório e configure:
   - Framework Preset: **Other**
   - Build Command: vazio
   - Output Directory: `.` (raiz)
4. Faça o deploy. O `vercel.json` incluído já define o tipo dos arquivos `.mjs`, o cache e `index.html` sem cache, para cada versão nova aparecer na hora.
5. Opcional: aponte um subdomínio, como `jogo.bahh.in`, em Settings → Domains.

**Alternativas:** Netlify ou Cloudflare Pages funcionam do mesmo jeito: envie a pasta `jogo/` e deixe o build vazio. O GitHub Pages também funciona.

## No celular
- Abra o endereço no **Chrome (Android)** ou no **Safari (iPhone)** e gire para paisagem.
- **Instalar como app (opcional):** no Chrome, "Adicionar à tela inicial". No Safari, "Compartilhar → Adicionar à Tela de Início". Assim o jogo abre em tela cheia e na horizontal, com o ícone do Canoas 51.
- Ao tocar em JOGAR, o jogo pede tela cheia, trava a orientação em paisagem (onde o navegador permite) e mantém a tela ligada durante a partida.

## Rádio Total Hits
- **Transmissão oficial:** `https://thits.bahh.in/`, na raiz, o mesmo endereço do site `th.bahh.in`.
  - Na verificação de 16/12, o antigo `/totalhits` respondia com erro e a raiz tocava. Foi por isso que a rádio falhava.
- **Reserva automática:** `https://eu8.fastcast4u.com/proxy/breaktroy?mp=/stream`.
- O navegador só deixa tocar som depois de um toque na tela. Se a rádio estiver ligada e o jogo abrir sem toque, ela entra no primeiro toque.
- **Dentro do Claude a rádio não toca**, porque a página de lá bloqueia áudio de outros sites. No seu domínio ela funciona.

## Checklist de teste no celular
- [ ] A abertura passa e o jogo entra direto no menu, sem nova espera.
- [ ] Rádio: ligar e desligar no menu e no botão RÁDIO, com o nome da música aparecendo.
- [ ] Acelerador, freio, nitro (um toque liga) e setas.
- [ ] Bater num carro **perto de uma viatura** gera procura. Correr sozinho não gera.
- [ ] Batidas laterais derrubam viaturas.
- [ ] Fugir da vista faz as estrelas apagarem.
- [ ] Mapa (abrir e fechar), Garagem, Ajustes.
- [ ] Desempenho: o FPS aparece na faixa inferior. Em Ajustes → Qualidade, "Leve" para aparelhos mais simples.
