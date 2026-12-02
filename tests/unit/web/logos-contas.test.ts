import { describe, expect, it } from "vitest";
import { fonteDoLogo, logoApp } from "../../../web/telas/marketplace.ts";
import { renderDetalhes } from "../../../web/telas/detalhes.ts";
import { estadoLogos, sessao, marketplace, contas } from "../../fixtures/logos-contas.ts";


describe("logos de contas adicionais", () => {
  it.each(["slack--trabalho", "notion--pessoal", "microsoft-teams--equipe-2"])("%s usa o logo do app base", (slug) => {
    expect(fonteDoLogo({ sessao, marketplace }, slug)).toBe(`/api/t/t-logo/marketplace/${slug.split("--")[0]}/logo`);
  });
  it("conta adicional usa também os arquivos oficiais", () => {
    expect(fonteDoLogo({ marketplace: [] }, "linear--trabalho")).toBe("/logos/linear.svg");
  });
  it.each(["desconhecido--pessoal", "slack--", "slack--x--y"])("%s conserva a inicial", (slug) => {
    expect(logoApp({ sessao, marketplace }, slug, "Teste")).not.toContain("<img");
  });
  it("sem sessão ou sem logo mantém o fallback", () => {
    expect(fonteDoLogo({ marketplace }, "slack--trabalho")).toBeNull();
    expect(fonteDoLogo({ sessao, marketplace: [{ ...marketplace[0]!, logo: null }] }, "slack--trabalho")).toBeNull();
  });
  it("painel Ajustes > Acessos mostra três logos preservando contas e destinos", () => {
    const html = renderDetalhes(estadoLogos);
    for (const [slug, nome] of contas) {
      expect(html).toContain(`<b>${nome}</b>`);
      expect(html).toContain(`data-origem="acesso:${slug}"`);
      expect(html).toContain(`class="app-logo app-${slug}" aria-hidden="true">${nome[0]}<img src="/api/t/t-logo/marketplace/${slug.split("--")[0]}/logo"`);
    }
    expect(html.match(/só leitura/g)).toHaveLength(3);
    expect(estadoLogos.conectores.map((c) => c.slug)).toEqual(contas.map(([slug]) => slug));
  });
});
