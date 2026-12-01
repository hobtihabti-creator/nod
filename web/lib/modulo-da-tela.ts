/**
 * NOD-506: a tela que a web baixa sob demanda (o Marketplace, o onboarding — ADR-179) vem de um chunk com hash em
 * /assets. O build apaga /assets a cada deploy (vite.config.ts, `emptyOutDir`): a aba aberta ANTES do deploy pede o
 * chunk velho no primeiro clique, leva 404 e o `import()` rejeita. O navegador guarda a falha no mapa de módulos —
 * tentar de novo falha igual até recarregar a página, mesmo que o arquivo volte. Só recarregar resolve: a página nova
 * traz os nomes novos. Este módulo reconhece essa falha e guarda o que reabrir depois de recarregar, sem laço.
 */

/**
 * As frases com que cada navegador rejeita o `import()` de um módulo que não veio, e a do preload de CSS do Vite
 * (`__vitePreload`, quando o .css do chunk some). Só o texto: a mensagem nunca vai para a tela nem para o registro.
 */
const FALHAS_DE_MODULO = [
  /Failed to fetch dynamically imported module/i, // Chrome, Edge, Electron
  /error loading dynamically imported module/i, // Firefox
  /Importing a module script failed/i, // Safari
  /Failed to load module script/i, // Chrome, MIME errado (index.html no lugar do .js)
  /Unable to preload CSS/i, // Vite, o .css do chunk
];

export function ehFalhaDeCarregarModulo(e: unknown): boolean {
  if (!(e instanceof Error)) return false;
  if (e.name === "ChunkLoadError") return true;
  return FALHAS_DE_MODULO.some((r) => r.test(e.message));
}

/** A tela a reabrir quando a página voltar. Só o Marketplace reabre sozinho; o onboarding volta pelo próprio estado. */
export type TelaParaReabrir = { abrir: "marketplace" } | { abrir: "nada" };

/** No máximo uma recarga por este prazo: se a página nova também não carrega a tela, para e mostra o aviso. */
export const PRAZO_ENTRE_RECARGAS_MS = 60_000;
/** A intenção guardada só vale logo depois da recarga; uma aba reaberta horas depois não abre o Marketplace sozinha. */
export const VALIDADE_DA_INTENCAO_MS = 120_000;
export const CHAVE_RECARGA_DA_TELA = "nod.recargaDaTela";

type Guardado = { em: number; tela: TelaParaReabrir; consumida: boolean };
export type ArmazemDaRecarga = Pick<Storage, "getItem" | "setItem">;

function ler(armazem: ArmazemDaRecarga | null): Guardado | null {
  try {
    const v = JSON.parse(armazem?.getItem(CHAVE_RECARGA_DA_TELA) ?? "null") as Partial<Guardado> | null;
    if (!v || typeof v.em !== "number" || !Number.isFinite(v.em)) return null;
    const tela: TelaParaReabrir = v.tela?.abrir === "marketplace" ? { abrir: "marketplace" } : { abrir: "nada" };
    return { em: v.em, tela, consumida: v.consumida === true };
  } catch {
    return null;
  }
}

function gravar(armazem: ArmazemDaRecarga | null, g: Guardado): boolean {
  try {
    if (!armazem) return false;
    armazem.setItem(CHAVE_RECARGA_DA_TELA, JSON.stringify(g));
    return true;
  } catch {
    return false;
  }
}

export type RecargaDaTela = {
  /**
   * Pede a recarga para trazer a tela que não carregou. `false` = não recarregou: já recarregou há menos de
   * PRAZO_ENTRE_RECARGAS_MS (a página nova também falhou) ou não há onde guardar a marca — sem a marca, recarregar
   * poderia virar laço. Quem chama mostra o aviso com o botão Recarregar.
   */
  pedir(tela: TelaParaReabrir): boolean;
  /** No boot: a tela a reabrir, uma vez só e só se a recarga foi agora há pouco. A marca de tempo continua (anti-laço). */
  consumir(): TelaParaReabrir | null;
};

export function criarRecargaDaTela(o: { armazem: () => ArmazemDaRecarga | null; agora?: () => number; recarregar: () => void }): RecargaDaTela {
  const agora = o.agora ?? Date.now;
  return {
    pedir(tela) {
      const armazem = o.armazem();
      const antes = ler(armazem);
      const t = agora();
      if (antes && t - antes.em >= 0 && t - antes.em < PRAZO_ENTRE_RECARGAS_MS) return false;
      if (!gravar(armazem, { em: t, tela, consumida: false })) return false;
      o.recarregar();
      return true;
    },
    consumir() {
      const armazem = o.armazem();
      const g = ler(armazem);
      if (!g || g.consumida) return null;
      gravar(armazem, { ...g, consumida: true });
      const idade = agora() - g.em;
      if (idade < 0 || idade > VALIDADE_DA_INTENCAO_MS) return null;
      return g.tela;
    },
  };
}
