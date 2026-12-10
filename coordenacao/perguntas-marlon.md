# Perguntas ao Marlon

Juntar tudo numa mensagem só. Quando ele responder, anotar a resposta embaixo de cada pergunta e levar a decisão para a
spec do épico.

## Status

1. Você está mexendo em algum dos três (ADA-319, ADA-326, ADA-327) ou em algo que encoste neles?
2. O ADA-318 (Slack) ficou com você? Se ainda está aberto para o freela, o que falta, dado que a ADR-200 escolheu um app
   por bot e sem vínculo de contas, e o Notion pede app por workspace com vínculo?

## ADA-319 · Controles do admin

3. Aprova a seção Ajustes › Segurança? (prints reais em claro, escuro e 390 px no PR #1; 100% em componentes existentes
   do DS, sem chips novos)
4. Domínios: vale mais de um por workspace? A lista barra também o convite por e-mail que o próprio admin manda para
   fora dela? Provedores públicos (`gmail.com`) ficam sempre recusados?
5. Subdomínio (`time.empresa.com.br`) conta como `empresa.com.br`?
6. "Compartilhar bots" trava o quê hoje: bot da equipe, exportar/instalar pacote, quadro compartilhado, ou tudo?
7. No modo "Desligado", nem o dono cria bot. É isso?
8. Membro novo num workspace "Só admins" cria o primeiro bot no onboarding, ou fica sem?
9. A lista de apps vale só para membros ou também para admins? Conector que já estava ligado antes da trava: some da
   tela e é recusado no servidor, mantendo a credencial para quando o admin liberar?
10. Proativas desligadas bloqueiam só os avisos espontâneos (`avisar_pessoa`) ou também as rotinas agendadas?
11. A aprovação do link de convite é do workspace (todo link exige) ou de cada link na hora de criar?

## ADA-326 · Galeria

12. Aprova o rascunho da revisão de instalação e da galeria (a enviar)?
13. "Skill" na galeria é o item `skill` da memória de time (ADR-172) ou um pacote novo de instruções?
14. Quais os 5 itens de exemplo da galeria?
15. Importar "por link" aceita qualquer endereço https de um `nod-pacote.json` ou só links do GitHub (repositório,
    arquivo e gist)?
16. Repositório GitHub privado: o nod lê com o GitHub que a pessoa conectou em Apps ou com outra credencial?
17. As rotinas de um bot instalado nascem pausadas, para a pessoa ligar depois de conectar os apps?
18. Bot instalado de um pacote que ganha versão nova: segue a regra de atualização da ADR-164 (§7) ou é sempre uma
    cópia que não acompanha?

## ADA-327 · Bot em reuniões

19. Aprova o Recall.ai (custo por hora, retenção mínima, mídia apagada)? Quem paga a conta?
20. O resumo que o bot manda depois da reunião conta como mensagem proativa (e o interruptor do ADA-319 o bloqueia)?
21. O Recall.ai entra na lista de apps permitidos do ADA-319?
22. Aprova o cartão de estado e o aviso de gravação (prints a enviar)?
23. O Notion pede "o cartão e os chips do design system", mas `componentes.md` não tem chip: qual cartão e qual chip
    usar para o estado e o modo?
24. Região do Recall: `us-east-1` ou `eu-central-1` (por causa da LGPD)?
25. A transcrição fica no nod até a pessoa apagar, como a ligação, ou apaga sozinha depois de um prazo?
26. Transcrição pelo transcritor do Recall ou pelas legendas da plataforma (sem custo extra, qualidade a medir em
    português)?
27. O bot entra sem login (precisa ser admitido na sala) ou com conta própria no Google e na Microsoft?
28. Zoom em reunião de outra conta: se o Zoom exigir que a pessoa conecte a conta dela (OBF), entra na v1 ou a v1 fica
    com reuniões da própria conta?
29. No modo participar, o bot responde a qualquer participante que o mencionar ou só à pessoa dona do bot?
