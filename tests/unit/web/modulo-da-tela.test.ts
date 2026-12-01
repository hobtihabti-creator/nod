import { describe, expect, it, vi } from "vitest";
import { CODIGO_TELA_NAO_CARREGOU, FRASE_ERRO_DA_TELA, FRASE_TELA_NAO_CARREGOU, detalhesDoErro, erroDe } from "../../../web/lib/erro-da-tela.ts";
import { CHAVE_RECARGA_DA_TELA, PRAZO_ENTRE_RECARGAS_MS, VALIDADE_DA_INTENCAO_MS, criarRecargaDaTela, ehFalhaDeCarregarModulo } from "../../../web/lib/modulo-da-tela.ts";

/** O Storage da aba, em memória (o sessionStorage do navegador). */
function armazem(): Storage {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, clear: () => m.clear(), key: () => null, get length() { return m.size; } };
}

describe("ehFalhaDeCarregarModulo (NOD-506)", () => {
  it.each([
    ["Chrome", new TypeError("Failed to fetch dynamically imported module: https://nod.exemplo/assets/regiao-DBmFd76y.js")],
    ["Firefox", new TypeError("error loading dynamically imported module: https://nod.exemplo/assets/regiao-DBmFd76y.js")],
    ["Safari", new TypeError("Importing a module script failed.")],
    ["MIME errado", new TypeError("Failed to load module script: Expected a JavaScript module script but the server responded with a MIME type of \"text/html\".")],
    ["preload de CSS do Vite", new Error("Unable to preload CSS for /assets/regiao-Dq2vVzIc.css")],
  ])("reconhece a falha do %s", (_n, e) => {
    expect(ehFalhaDeCarregarModulo(e)).toBe(true);
  });

  it("um bug de verdade, um texto qualquer ou algo que não é Error não é falha de módulo", () => {
    expect(ehFalhaDeCarregarModulo(new TypeError("Cannot read properties of undefined (reading 'x')"))).toBe(false);
    expect(ehFalhaDeCarregarModulo("Failed to fetch dynamically imported module")).toBe(false);
    expect(ehFalhaDeCarregarModulo(null)).toBe(false);
  });
});

describe("erroDe com a tela que não carregou (NOD-506)", () => {
  it("o chunk que sumiu no deploy vira tela_nao_carregou (Recarregar), não o 'Algo deu errado' de bug", () => {
    const registrar = vi.fn();
    const erro = erroDe(new TypeError("Failed to fetch dynamically imported module: https://nod.exemplo/assets/regiao-DBmFd76y.js"), registrar, "conversa");
    expect(erro?.codigo).toBe(CODIGO_TELA_NAO_CARREGOU);
    expect(erro?.mensagem).toBe(FRASE_TELA_NAO_CARREGOU);
    expect(erro?.mensagem).not.toBe(FRASE_ERRO_DA_TELA);
    expect(registrar).toHaveBeenCalledTimes(1);
  });

  it("Detalhes traz o nome da exceção e o primeiro quadro, nunca a mensagem nem a query", () => {
    const e = new TypeError("o texto da pessoa: segredo");
    e.stack = "TypeError: o texto da pessoa: segredo\n    at montarFoto (https://nod.exemplo/assets/regiao-DBmFd76y.js?t=tok:1:2345)\n    at ler (https://nod.exemplo/assets/regiao-DBmFd76y.js:1:99)";
    const erro = erroDe(e, vi.fn(), "conversa");
    expect(erro?.codigo).toBe("erro_da_tela");
    const d = detalhesDoErro(erro!);
    expect(d).toContain("exceção: TypeError at montarFoto (https://nod.exemplo/assets/regiao-DBmFd76y.js:1:2345)");
    expect(d).not.toContain("segredo");
    expect(d).not.toContain("tok");
  });
});

describe("criarRecargaDaTela (NOD-506)", () => {
  it("recarrega uma vez e, na página nova, devolve a tela a reabrir uma vez só", () => {
    const s = armazem();
    let t = 1_000_000;
    const recarregar = vi.fn();
    const r = criarRecargaDaTela({ armazem: () => s, agora: () => t, recarregar });
    expect(r.pedir({ abrir: "marketplace" })).toBe(true);
    expect(recarregar).toHaveBeenCalledTimes(1);
    t += 3000;
    const depois = criarRecargaDaTela({ armazem: () => s, agora: () => t, recarregar });
    expect(depois.consumir()).toEqual({ abrir: "marketplace" });
    expect(depois.consumir()).toBeNull();
  });

  it("não vira laço: a página nova que também falha não recarrega de novo dentro do prazo", () => {
    const s = armazem();
    let t = 1_000_000;
    const recarregar = vi.fn();
    const r = criarRecargaDaTela({ armazem: () => s, agora: () => t, recarregar });
    expect(r.pedir({ abrir: "marketplace" })).toBe(true);
    t += 5000;
    r.consumir();
    expect(r.pedir({ abrir: "marketplace" })).toBe(false);
    expect(recarregar).toHaveBeenCalledTimes(1);
    t += PRAZO_ENTRE_RECARGAS_MS;
    expect(r.pedir({ abrir: "marketplace" })).toBe(true);
    expect(recarregar).toHaveBeenCalledTimes(2);
  });

  it("a intenção vencida (aba reaberta bem depois) não abre o Marketplace sozinha", () => {
    const s = armazem();
    let t = 1_000_000;
    const r = criarRecargaDaTela({ armazem: () => s, agora: () => t, recarregar: vi.fn() });
    r.pedir({ abrir: "marketplace" });
    t += VALIDADE_DA_INTENCAO_MS + 1;
    expect(r.consumir()).toBeNull();
  });

  it("sem storage (aba privada, cota) não recarrega: sem a marca, recarregar podia virar laço", () => {
    const recarregar = vi.fn();
    const quebrado = { getItem: () => { throw new Error("SecurityError"); }, setItem: () => { throw new Error("QuotaExceededError"); } };
    expect(criarRecargaDaTela({ armazem: () => null, recarregar }).pedir({ abrir: "marketplace" })).toBe(false);
    expect(criarRecargaDaTela({ armazem: () => quebrado, recarregar }).pedir({ abrir: "marketplace" })).toBe(false);
    expect(recarregar).not.toHaveBeenCalled();
  });

  it("valor estranho na sessionStorage não derruba o boot nem abre nada", () => {
    const s = armazem();
    s.setItem(CHAVE_RECARGA_DA_TELA, "{nao é json");
    const r = criarRecargaDaTela({ armazem: () => s, recarregar: vi.fn() });
    expect(r.consumir()).toBeNull();
    s.setItem(CHAVE_RECARGA_DA_TELA, JSON.stringify({ em: Date.now(), tela: { abrir: "outra-coisa" } }));
    expect(r.consumir()).toEqual({ abrir: "nada" });
  });
});
