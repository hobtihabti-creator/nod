import type { AppComLogo } from "../../src/contracts/marketplace.ts";
import type { ModoCriacaoBotsDto, SegurancaWorkspaceDto, WorkspaceAtualDto } from "../../src/contracts/workspace-time.ts";
import { grupoConfig, linhaConfig } from "../lib/linha-config.ts";
import type { TelaPessoas } from "../lib/pessoas-workspace.ts";
import { esc } from "../lib/render.ts";
import { gere } from "../lib/workspaces.ts";

/**
 * ADA-319: Ajustes › Segurança (escopo do workspace).
 * Controles de domínios permitidos, aprovação de links, criação de bots, rotinas proativas e allowlist de apps.
 * Dono/admin edita; membro vê resumo somente leitura. Segue estritamente o Nod Design System.
 */

const APPS_CATALOGO: readonly Pick<AppComLogo, "slug" | "nome">[] = [
  { slug: "slack", nome: "Slack" },
  { slug: "github", nome: "GitHub" },
  { slug: "gmail", nome: "Gmail" },
  { slug: "notion", nome: "Notion" },
  { slug: "linear", nome: "Linear" },
  { slug: "googlesheets", nome: "Google Sheets" },
  { slug: "googlecalendar", nome: "Google Calendar" },
  { slug: "clickup", nome: "ClickUp" },
  { slug: "googledrive", nome: "Google Drive" },
  { slug: "supabase", nome: "Supabase" },
  { slug: "sentry", nome: "Sentry" },
  { slug: "github_mcp", nome: "GitHub MCP" },
  { slug: "paper", nome: "Paper" },
  { slug: "outlook", nome: "Microsoft Outlook" },
  { slug: "microsoft-teams", nome: "Microsoft Teams" },
  { slug: "one-drive", nome: "Microsoft OneDrive" },
  { slug: "share-point", nome: "Microsoft SharePoint" },
];

const POLITICAS_PADRAO: SegurancaWorkspaceDto = {
  dominiosPermitidos: [],
  linkAprovacao: false,
  criacaoBots: "todos",
  proativas: true,
  appsRestrito: false,
  appsPermitidos: [],
};

const ROTULO_CRIACAO: Record<ModoCriacaoBotsDto, string> = {
  todos: "Todos",
  admins: "Só admins e dono",
  desligado: "Ninguém",
};

function politicasDe(d: WorkspaceAtualDto): SegurancaWorkspaceDto {
  return d.politicas ?? POLITICAS_PADRAO;
}

function cabecalho(d: WorkspaceAtualDto): string {
  const n = d.membros.length;
  return `<div class="wsp-cab"><div><h2>Segurança</h2><p class="intro">${esc(d.nome)} · ${n} ${n === 1 ? "pessoa" : "pessoas"}</p></div></div>`;
}

function listaDeApps(permitidos: readonly string[], gestao: boolean, restrito: boolean, ocupado: boolean, campoApp: string, erroApp: string | null, marketplace: readonly Pick<AppComLogo, "slug" | "nome">[]): string {
  const baseCatalogo = marketplace.length ? marketplace : APPS_CATALOGO;
  const selecionados = new Set(permitidos.map((s) => s.toLowerCase()));
  const nomesPorSlug = new Map(baseCatalogo.map((a) => [a.slug.toLowerCase(), a.nome]));
  const extras = [...selecionados].filter((slug) => !nomesPorSlug.has(slug));
  const catalogo = [
    ...baseCatalogo.map((a) => ({ slug: a.slug, nome: a.nome })),
    ...extras.map((slug) => ({ slug, nome: slug })),
  ];
  const chips = catalogo.map(({ slug, nome }) => {
    const ativo = selecionados.has(slug.toLowerCase());
    if (!gestao) {
      return ativo ? `<span class="wsp-dominio-chip">${esc(nome)}</span>` : "";
    }
    return `<button type="button" class="wsp-app-chip${ativo ? " ativo" : ""}" data-act="wsp-app-alternar" data-slug="${esc(slug)}" aria-pressed="${ativo ? "true" : "false"}"${ocupado ? " disabled" : ""}>${esc(nome)}</button>`;
  }).filter(Boolean).join("");
  const form = gestao
    ? `<form class="wsp-seg-form" data-form="wsp-app-adicionar" novalidate>
        <input type="text" name="app" placeholder="outro-app (slug)" autocomplete="off" spellcheck="false" value="${esc(campoApp)}"${ocupado ? " disabled" : ""} aria-label="Adicionar slug de app permitido" />
        <button type="submit" class="bt sm wsp-acao-pri"${ocupado ? " disabled" : ""}>Permitir</button>
      </form>
      ${erroApp ? `<p class="wsp-erro-inline" role="alert">${esc(erroApp)}</p>` : ""}`
    : "";
  const titulo = gestao ? "Apps permitidos" : "Apps liberados";
  const detalhe = gestao
    ? (restrito ? "Toque para ligar ou desligar apps, ou adicione outro pelo identificador (slug)" : "Ative a restrição acima para aplicar esta lista aos membros")
    : (permitidos.length ? "Só estes apps podem ser conectados no workspace" : "Nenhum app liberado enquanto a restrição estiver ligada");
  const corpo = chips || (!gestao ? '<span class="wsp-valor-passivo">Nenhum app liberado</span>' : "");
  return `<div class="lc-linha wsp-seg-bloco"><span class="lc-txt"><b>${esc(titulo)}</b><small>${esc(detalhe)}</small><div class="wsp-apps-grade" role="group" aria-label="Apps permitidos">${corpo}</div>${form}</span></div>`;
}

function blocoDominios(d: WorkspaceAtualDto, seg: SegurancaWorkspaceDto, t: TelaPessoas, gestao: boolean): string {
  const doms = seg.dominiosPermitidos;
  const detalhe = doms.length
    ? "Só e-mails destes domínios recebem convite ou entram neste workspace"
    : "Qualquer e-mail convidado ou com link pode entrar";
  const chips = doms.length
    ? `<ul class="wsp-dominios-lista">${doms.map((dom) => `<li class="wsp-dominio-chip"><span>@${esc(dom)}</span>${gestao ? `<button type="button" class="wsp-chip-remover" data-act="wsp-dominio-remover" data-dominio="${esc(dom)}" aria-label="Remover domínio ${esc(dom)}"${t.ocupado ? " disabled" : ""}>×</button>` : ""}</li>`).join("")}</ul>`
    : (gestao ? "" : '<p class="wsp-valor-passivo">Sem restrição de domínio</p>');
  const sugestao = d.meuDominio && !doms.includes(d.meuDominio) ? d.meuDominio : "empresa.com.br";
  const form = gestao
    ? `<form class="wsp-seg-form" data-form="wsp-dominio-adicionar" novalidate>
        <input type="text" name="dominio" placeholder="${esc(sugestao)}" autocomplete="off" spellcheck="false" value="${esc(t.campoDominio)}"${t.ocupado ? " disabled" : ""} aria-label="Adicionar domínio corporativo" />
        <button type="submit" class="bt sm wsp-acao-pri"${t.ocupado ? " disabled" : ""}>Adicionar</button>
      </form>
      ${t.erroDominio ? `<p class="wsp-erro-inline" role="alert">${esc(t.erroDominio)}</p>` : ""}`
    : "";
  return `<div class="lc-linha wsp-seg-bloco" id="ajuste-seguranca-dominios" data-ajuste="seguranca-dominios"><span class="lc-txt"><b>Domínios de e-mail permitidos</b><small>${esc(detalhe)}</small>${chips}${form}</span></div>`;
}

function renderSomenteLeitura(d: WorkspaceAtualDto, seg: SegurancaWorkspaceDto, marketplace: readonly Pick<AppComLogo, "slug" | "nome">[]): string {
  const passivo = (texto: string) => ({ tipo: "html" as const, html: `<span class="wsp-valor-passivo">${esc(texto)}</span>` });
  const acesso = grupoConfig("Acesso ao workspace", [
    blocoDominios(d, seg, { campoDominio: "", erroDominio: null } as TelaPessoas, false),
    linhaConfig({
      titulo: "Aprovação para entrar pelo link",
      ajuste: "seguranca-link-aprovacao",
      detalhe: "Quem abre um link de convite aguarda aprovação de admin ou dono",
      controle: passivo(seg.linkAprovacao ? "Obrigatória" : "Desligada"),
    }),
  ]);
  const bots = grupoConfig("Bots e proatividade", [
    linhaConfig({
      titulo: "Quem pode criar e compartilhar bots",
      ajuste: "seguranca-criacao-bots",
      detalhe: "Define quem cria e compartilha bots neste workspace",
      controle: passivo(ROTULO_CRIACAO[seg.criacaoBots]),
    }),
    linhaConfig({
      titulo: "Mensagens proativas dos bots",
      ajuste: "seguranca-proativas",
      detalhe: "Avisos espontâneos enviados pelos bots sem pedido direto",
      controle: passivo(seg.proativas ? "Permitidas" : "Pausadas"),
    }),
  ]);
  const apps = grupoConfig("Apps conectados", [
    linhaConfig({
      titulo: "Restringir catálogo de apps",
      ajuste: "seguranca-apps",
      detalhe: seg.appsRestrito ? "Só os apps da lista podem se conectar" : "Todos os apps do catálogo podem se conectar",
      controle: passivo(seg.appsRestrito ? "Restrito" : "Liberado"),
    }),
    ...(seg.appsRestrito ? [listaDeApps(seg.appsPermitidos, false, seg.appsRestrito, false, "", null, marketplace)] : []),
  ]);
  return `<section class="espaco-secao cfg-secao wsp-secao wsp-seguranca">
    ${cabecalho(d)}
    <p class="lc-nota wsp-so-ler">Só o dono e os admins alteram as regras de segurança.</p>
    ${acesso}
    ${bots}
    ${apps}
  </section>`;
}

export function renderSeguranca(t: TelaPessoas, marketplace: readonly Pick<AppComLogo, "slug" | "nome">[] = APPS_CATALOGO): string {
  const d = t.dados;
  if (!d) {
    const corpo = t.erro
      ? `<p class="wsp-aviso" role="alert">${esc(t.erro)} <button type="button" class="bt sm fantasma" data-act="wsp-reler">Tentar de novo</button></p>`
      : '<p class="lc-vazio">Carregando…</p>';
    return `<section class="espaco-secao cfg-secao wsp-secao wsp-seguranca"><h2>Segurança</h2>${corpo}</section>`;
  }
  const seg = politicasDe(d);
  const gestao = gere(d.papel) && !d.pessoal;
  if (!gestao) return renderSomenteLeitura(d, seg, marketplace);

  const aviso = t.aviso ? `<p class="wsp-aviso" role="alert">${esc(t.aviso)}</p>` : "";
  const acesso = grupoConfig("Acesso ao workspace", [
    blocoDominios(d, seg, t, true),
    linhaConfig({
      titulo: "Aprovação para entrar pelo link",
      ajuste: "seguranca-link-aprovacao",
      detalhe: "Quem abre um link de convite aguarda aprovação de admin ou dono em Pessoas",
      controle: { tipo: "switch", ligado: seg.linkAprovacao, acao: "wsp-link-aprovacao", desabilitado: t.ocupado },
    }),
  ], { nota: "Domínios públicos gratuitos (como Gmail ou Outlook) não podem ser usados como restrição corporativa." });

  const bots = grupoConfig("Bots e proatividade", [
    linhaConfig({
      titulo: "Quem pode criar e compartilhar bots",
      ajuste: "seguranca-criacao-bots",
      detalhe: "Controla quem cria e compartilha bots neste workspace",
      controle: {
        tipo: "seletor",
        acao: "wsp-criacao-bots",
        rotulo: "Quem pode criar e compartilhar bots",
        opcoes: [
          { valor: "todos", rotulo: "Todos", selecionado: seg.criacaoBots === "todos" },
          { valor: "admins", rotulo: "Só admins e dono", selecionado: seg.criacaoBots === "admins" },
          { valor: "desligado", rotulo: "Ninguém", selecionado: seg.criacaoBots === "desligado" },
        ],
      },
    }),
    linhaConfig({
      titulo: "Mensagens proativas dos bots",
      ajuste: "seguranca-proativas",
      detalhe: "Quando desligado, os bots não enviam avisos espontâneos sem pedido direto",
      controle: { tipo: "switch", ligado: seg.proativas, acao: "wsp-proativas", desabilitado: t.ocupado },
    }),
  ]);

  const nApps = seg.appsPermitidos.length;
  const apps = grupoConfig("Apps conectados", [
    linhaConfig({
      titulo: "Restringir catálogo de apps",
      ajuste: "seguranca-apps",
      detalhe: seg.appsRestrito
        ? `${nApps} ${nApps === 1 ? "app permitido" : "apps permitidos"} para conexão neste workspace`
        : "Qualquer app do catálogo pode ser conectado",
      controle: { tipo: "switch", ligado: seg.appsRestrito, acao: "wsp-apps-restrito", desabilitado: t.ocupado },
    }),
    ...(seg.appsRestrito || nApps > 0 ? [listaDeApps(seg.appsPermitidos, true, seg.appsRestrito, t.ocupado, t.campoApp, t.erroApp, marketplace)] : []),
  ]);

  return `<section class="espaco-secao cfg-secao wsp-secao wsp-seguranca">
    ${cabecalho(d)}
    ${aviso}
    ${acesso}
    ${bots}
    ${apps}
  </section>`;
}
