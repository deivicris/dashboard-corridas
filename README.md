# Dashboard SL & TN — No Alto Giro

Site de dados ao vivo e histórico da Stock Light e Turismo Nacional, para uso na transmissão.
Hospedado no Netlify, com atualização automática dos resultados oficiais.

## Páginas
- `index.html` — dashboard principal (histórico, campeonatos, estatísticas).
- `painel-apontamentos.html` — mesa de corrida ao vivo: classificação + apontamentos (troca de ponta, ultrapassagens, briga do vice, melhor volta).
- `campeonato-ao-vivo.html` — tela dedicada do campeonato ao vivo (projeção "se terminar agora").
- `netlify/functions/griiip.js` — "ponte" (proxy) que resolve o CORS da API da Griiip.

## Como conectar no Netlify (deploy automático)
1. Suba este repositório no GitHub.
2. No Netlify: **Add new site → Import an existing project → GitHub** e escolha este repositório.
3. Build: deixe o comando de build vazio e **Publish directory = `.`** (raiz). As Functions são detectadas por `netlify.toml`.
4. Pronto: a cada `git push`, o Netlify republica sozinho.

## Automação de resultados oficiais
Ver `automation/` — busca os PDFs oficiais da CBA/Audace Tech, lê e atualiza os dados.
Fonte oficial: `https://crono.audacetech.com.br/arquivos/{ano}/{N}a-{cat}/...`
