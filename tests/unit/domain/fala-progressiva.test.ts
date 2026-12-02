import { expect, it } from "vitest";
import { criarFalaPorBloco } from "../../../src/domain/fala-por-bloco.ts";
import { criarFalaDoMeio } from "../../../src/domain/mensagem-no-meio.ts";

it("publica cada comunicação fechada antes de qualquer próximo evento", () => {
  const meio = criarFalaDoMeio();
  const fala = criarFalaPorBloco(meio);
  const primeira = { tipo: "texto_bloco", texto: "Encontrei duas opções." } as const;
  expect(fala.avaliar(primeira)).toBe(primeira.texto);
  expect(meio.falados.has(primeira)).toBe(true);
  expect(fala.avaliar({ tipo: "fase", fase: "pensando" })).toBeNull();
  const segunda = { tipo: "texto_bloco", texto: "A segunda tem entrega amanhã." } as const;
  expect(fala.avaliar(segunda)).toBe(segunda.texto);
  expect(fala.avaliar(segunda)).toBeNull();
});
