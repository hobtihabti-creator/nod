import { createServer, type ServerResponse } from "node:http";
import { appendFile, chmod, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { criarClaudeCliDriver } from "../../src/adapters/executor/drivers/claude-cli.ts";
import { criarCodexCliDriver } from "../../src/adapters/executor/drivers/codex-cli.ts";
import type { Driver } from "../../src/adapters/executor/spi.ts";
import type { Mensagem } from "../../src/contracts/mensagem.ts";
import { cookieDeSessao } from "../../src/adapters/http/rotas/tela.ts";
import { abrirChrome, avaliar } from "../../scripts/carga-tela/cdp.ts";
import { describeIntegracao } from "../helpers/integracao.ts";
import { servidorCompleto } from "../helpers/servidor-completo.ts";
import { limparPessoaE2E } from "./limpeza-e2e.ts";

// Drivers de produção, CLI simulado; HTTP, Postgres, SSE, REST e Chrome reais.
// O emissor fica bloqueado no portão HTTP até o DOM provar a fala anterior.
describeIntegracao("XUM-35: falas completas com executor ainda bloqueado", () => {
  for (const harness of ["claude-cli", "codex-cli"] as const) for (const fim of ["sucesso", "erro", "cancelar"] as const) it(`${harness} ${fim}`, async () => {
    const dir = await mkdtemp(join(tmpdir(), "nod-falas-"));
    const portoes = new Map<string, ServerResponse>();
    const controle = createServer((req, res) => { portoes.set(req.url!, res); });
    await new Promise<void>((r) => controle.listen(0, "127.0.0.1", r));
    const endereco = controle.address();
    if (!endereco || typeof endereco === "string") throw new Error("sem porta");
    const url = `http://127.0.0.1:${endereco.port}`;
    const bin = join(dir, "cli");
    const fixture = fileURLToPath(new URL(`../fixtures/${harness === "claude-cli" ? "claude" : "codex"}-falso.mjs`, import.meta.url));
    await writeFile(bin, `#!${process.execPath}\nprocess.env.TESTE_NOD_FALAS_URL=${JSON.stringify(url)};\nprocess.env.NOD_FALSO_HELP="--input-format --output-format --verbose --include-partial-messages --permission-mode --mcp-config --strict-mcp-config --session-id --resume --model --system-prompt --allowedTools --disallowedTools";\nawait import(${JSON.stringify(fixture)});\n`);
    await chmod(bin, 0o700);
    let terminou = false;
    const emitidos = new Map<string, number>();
    const srv = await servidorCompleto({ env: { NOD_STATIC_DIR: join(process.cwd(), "dist/web") }, drivers: ({ urlNod }) => {
      const lig = { urlNod, proxyPath: fileURLToPath(new URL("../../src/adapters/mcp-proxy/proxy.ts", import.meta.url)), prazoSondaMs: 30_000 };
      const real = harness === "claude-cli" ? criarClaudeCliDriver(lig) : criarCodexCliDriver(lig);
      const driver: Driver = { meta: { ...real.meta, id: "catcher" }, async create() {
        const instancia = await real.create({ bin, bins: { [harness]: bin }, env: { HOME: dir, PATH: process.env.PATH ?? "" }, cwdBase: join(dir, "turnos") });
        return { ...instancia, sondar: async () => ({ estado: "pronto", versao: "teste", em: Date.now() }), adapter(plano) {
          const adapter = instancia.adapter({ ...plano, harness, entrada: { ...plano.entrada, modelo: harness === "claude-cli" ? "sonnet" : "gpt-5.6-sol" } });
          return { ...adapter, async rodarTurno(sinks) { const r = await adapter.rodarTurno({ ...sinks, evento(e) { if (e.tipo === "texto_bloco") emitidos.set(e.texto, Date.now()); sinks.evento(e); } }); terminou = true; return r; } };
        } };
      } };
      return [driver];
    } });
    const bots: string[] = [], conversas: string[] = [];
    const { cdp, chrome } = await abrirChrome(0, join(dir, "chrome"));
    const mensagens = async (cid: string) => (await srv.json<{ mensagens: Mensagem[] }>("GET", `conversas/${cid}/mensagens`)).mensagens;
    const ate = async (expressao: string) => srv.esperar(async () => (await avaliar<boolean>(cdp, expressao)) || null, { timeoutMs: 20_000, nome: expressao });
    try {
      const onb = await srv.json<{ guia?: { id: string; conversaId: string } }>("GET", "onboarding");
      if (onb.guia) { bots.push(onb.guia.id); conversas.push(onb.guia.conversaId); }
      await srv.json("POST", "onboarding/concluir", {});
      const bot = await srv.json<{ agente: { id: string }; conversa: { id: string } }>("POST", "agentes", { dono: "pessoa", nome: "Mensagens", descricao: "Teste de entrega" });
      bots.push(bot.agente.id); conversas.push(bot.conversa.id);
      await cdp.enviar("Network.enable");
      await cdp.enviar("Network.setCookie", { name: "nod_sessao", value: cookieDeSessao(srv.pessoa.cookie), domain: "127.0.0.1", path: "/" });
      await cdp.enviar("Page.navigate", { url: `${srv.url}/` });
      await ate(`!!document.querySelector('[data-bot-contexto="${bot.agente.id}"]')`);
      await avaliar(cdp, `document.querySelector('[data-bot-contexto="${bot.agente.id}"] [data-act="abrir-conversa"], button[data-bot-contexto="${bot.agente.id}"]').click()`);
      await ate(`!!document.querySelector('#composer-texto')`);
      await srv.json("POST", `conversas/${bot.conversa.id}/mensagens`, { texto: "Mostre as etapas." });
      for (const [i, texto] of ["Primeira mensagem pronta.", "Segunda mensagem pronta."].entries()) {
        await srv.esperar(async () => portoes.has(`/${i}`) || null, { nome: `emissor bloqueado ${i}`, timeoutMs: 20_000 });
        await ate(`document.querySelector('#timeline')?.textContent.includes(${JSON.stringify(texto)}) ?? false`);
        if (process.env.XUM35_MEDIR) await appendFile(process.env.XUM35_MEDIR, JSON.stringify({ harness, fim, texto, entregaMs: Date.now() - emitidos.get(texto)! }) + "\n");
        expect(terminou).toBe(false);
        await ate(`!!document.querySelector('.fala-viva.indicador:not(.saindo)')`);
        expect((await mensagens(bot.conversa.id)).filter((m) => m.texto === texto)).toHaveLength(1);
        // Reload abre outro SSE e reidrata pelos mesmos IDs, ainda sem liberar o emissor.
        if (i === 1) {
          const ids = (await mensagens(bot.conversa.id)).map((m) => m.id);
          await cdp.enviar("Page.reload");
          await ate(`document.querySelector('#timeline')?.textContent.includes(${JSON.stringify(texto)}) ?? false`);
          expect((await mensagens(bot.conversa.id)).map((m) => m.id)).toEqual(ids);
          expect(terminou).toBe(false);
        }
        if (i === 1 && fim === "cancelar") {
          await srv.json("POST", `conversas/${bot.conversa.id}/parar`, {});
        } else portoes.get(`/${i}`)!.end(i === 1 && fim === "erro" ? "falhar" : "ok");
      }
      if (fim === "sucesso") await ate(`document.querySelector('#timeline')?.textContent.includes('Trabalho concluído.') ?? false`);
      await srv.esperar(async () => terminou || null);
      const falas = (await mensagens(bot.conversa.id)).filter((m) => m.autoria.autor_tipo === "agente" && m.kind === "texto");
      expect(falas.map((m) => m.texto)).toEqual(["Primeira mensagem pronta.", "Segunda mensagem pronta.", ...(fim === "sucesso" ? ["Trabalho concluído."] : [])]);
      await cdp.enviar("Page.reload");
      await ate(`document.querySelector('#timeline')?.textContent.includes('Segunda mensagem pronta.') ?? false`);
      await ate(`[...document.querySelectorAll('#timeline .bubble')].filter(el => el.textContent === 'Primeira mensagem pronta.').length === 1`);
      expect(await avaliar<string>(cdp, "document.body.textContent")).not.toContain("SEGREDO_INTERNO");
    } finally {
      for (const res of portoes.values()) res.end("ok");
      cdp.fechar(); chrome.kill();
      await srv.fechar();
      await limparPessoaE2E(srv.db, srv.dbDono, srv.pessoa, { agentes: bots, conversas });
      await srv.desligar();
      controle.closeAllConnections();
      await new Promise<void>((r) => controle.close(() => r()));
      await rm(dir, { recursive: true, force: true });
    }
  }, 120_000);
});
