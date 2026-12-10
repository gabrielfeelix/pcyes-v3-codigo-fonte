import type { Product } from "./productsData";
import { getNewArrivals } from "./productPresentation";

/**
 * Produto novo = hoje entre "Definir Produto como Novo de" e "Até" do Magento
 * (GraphQL: `new_from_date` / `new_to_date`). Na loja real o card lê esses dois
 * campos; aqui a janela fica por SKU. Fora da janela a pill some sozinha.
 */
export type NoveltyWindow = { from: string; to: string };

const NOVELTY: Record<string, NoveltyWindow> = {
  // Cadeiras Voider e Aero (Magento, lançamento 10/12/2026)
  "395780": { from: "2026-12-09", to: "2027-01-27" },
  "395776": { from: "2026-12-10", to: "2027-01-25" },
  // Demo do protótipo: os "Recém-chegados" da home
  "319242": { from: "2026-12-01", to: "2027-01-31" },
  "207002": { from: "2026-12-01", to: "2027-01-31" },
  "332489": { from: "2026-12-01", to: "2027-01-31" },
  "31577": { from: "2026-12-01", to: "2027-01-31" },
  "255025": { from: "2026-12-01", to: "2027-01-31" },
  "31579": { from: "2026-12-01", to: "2027-01-31" },
  // Demo: lançamentos de hardware (com desconto, para ver as duas pills juntas)
  "346204": { from: "2026-12-01", to: "2027-01-31" },
  "346017": { from: "2026-12-01", to: "2027-01-31" },
  "346015": { from: "2026-12-01", to: "2027-01-31" },
  "157400": { from: "2026-12-01", to: "2027-01-31" },
  "341936": { from: "2026-12-01", to: "2027-01-31" },
};

/** Tudo o que a listagem Novidades mostra também leva a pill (mesma regra). */
let newArrivalIds: Set<number> | null = null;
function inNovidades(id: number) {
  newArrivalIds ??= new Set(getNewArrivals().map((p) => p.id));
  return newArrivalIds.has(id);
}

export function isNovelty(product: Pick<Product, "id" | "sku">, now: Date = new Date()): boolean {
  if (inNovidades(product.id)) return true;
  const w = product.sku ? NOVELTY[product.sku] : undefined;
  if (!w) return false;
  const from = new Date(`${w.from}T00:00:00`);
  const to = new Date(`${w.to}T23:59:59`);
  return now >= from && now <= to;
}
