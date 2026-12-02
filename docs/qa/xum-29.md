# XUM-29 — Nitidez e controle do navegador

## Causa reproduzida

Chrome real, agent-browser 0.43.0, Linux, perfil descartável. Abrir página, mudar viewport para
1280×1500, só então habilitar o stream: a página continua 1280×1500, mas o stream começa com
metadados 1280×720 e JPEG 614×720. A captura é reduzida e o cliente calcula o clique como se a
imagem tivesse a proporção dos metadados. O botão visível recebe coordenadas de outro ponto.
Habilitar o stream antes do resize ou reaplicar o tamanho depois do enable produz metadados e
JPEG 1280×1500; o clique funciona. Não é só um problema de CSS.

O motor agora sincroniza a geometria ao habilitar a captura; JPEG do stream e do print usam
qualidade 95. O mesmo motor roda no servidor e no executor da máquina (Mac/PC); o transporte
remoto repassa os quadros e inputs sem redimensionamento adicional. A correção do motor exige
atualização do app/motor remoto; uma mudança só no servidor não altera o código já instalado.

A ajuda já entrega `controle=pessoa` no servidor. A pílula agora mostra isso explicitamente,
preserva o motivo na faixa e permite devolver pelo caminho existente. Ajuda antiga com
`precisa_de_voce` pode assumir pelo botão/toque. Uma entrada aguardando preparação é descartada
se o controle for devolvido nesse intervalo. As guardas de dona, token de máquina e segredo
na página permanecem; a sincronização lê somente `innerWidth`/`innerHeight`.

## Sobreposição

- #446 / XUM-15: entrega do primeiro quadro e preservação do quadro ao abrir o pedido.
- #443 / XUM-22: cartão de login e espaçamento.
- #444 / XUM-23: abrir a URL correta ao entrar manualmente e persistência do login.

Nenhum desses commits foi copiado. Este PR parte da main e corrige captura/geometria e
controle. Há proximidade de arquivos com #446; conferir integração quando ambos forem aprovados.

## Provas e limites

Testes do motor, canal ao vivo e interface; fumaça opcional com Chrome real e página local,
sem rede ou credencial. Teste de regressão do motor falhou antes da correção. Vídeo e resultados
completos são acrescentados ao terminar a bancada. Sem prova de macOS físico, leitura por câmera,
login real ou conversas do WhatsApp. Não houve merge nem deploy.
