# XUM-30 · Logos dos apps em contas adicionais

[Vídeo antes/depois](antes-depois.mp4) · [PR #455](https://github.com/marlonwlv/nod/pull/455)

O vídeo usa o frontend completo no Chrome Linux, servido por Vite, com respostas REST de teste baseadas em
`tests/fixtures/logos-contas.ts`. Os arquivos de marca são os do provedor; não houve login nem alteração em contas
reais. A gravação mostra Ajustes > Acessos e o detalhe de Notion (Pessoal), com Slack, Notion (Pessoal) e Slack
(Trabalho). Os nomes da fixture são exemplos.

Antes: arquivo `marketplace.ts` da main `4d7e2634a`, uma imagem carregada e duas iniciais. Depois: três imagens
carregadas, duas delas usando a mesma URL do Slack, com os nomes e os acessos separados. O detalhe também recebe a
marca. O script da captura confirmou `complete && naturalWidth > 0` em cada imagem esperada.

O vídeo tem 20 segundos e 500 quadros decodificados com ffmpeg (framemd5). A inspeção dos quadros distintos da região
do painel (mpdecimate, sem descartar as mudanças visuais) e da sequência temporal confirmou o defeito e a correção.
O recorte e a legenda foram aplicados depois da captura, sem alterar o conteúdo do painel.

Regressão: 5 testes falham na main; 9 casos novos passam no PR. Com os testes existentes de logos, Marketplace,
acessos em lote e perfil, são 45 unitários aprovados; os 15 testes direcionados do Marketplace React também passaram.
`npm run typecheck`, lint dos arquivos alterados e gitleaks passaram. Suíte completa e CI de lançamento não executadas
nesta etapa de rascunho.

Auditoria: todos os consumidores de `logoApp` e `fonteDoLogo` usam o mesmo resolvedor: painel e detalhe de acesso,
Dar acesso, Marketplace antigo/React, perfil, pedidos de acesso/liberação, cartões recolhidos, necessidades de
rotinas e provedores fora do ar. A mudança é só na identidade usada para buscar a imagem; nenhum contrato, chamada
de ferramenta, permissão, nome ou slug de conexão foi alterado. Logos de IA usam outro catálogo.
