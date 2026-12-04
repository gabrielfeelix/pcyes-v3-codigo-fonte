/** Um item de brinde. `qty` padrão 1. */
export interface GiftItem {
  productId: number;
  qty?: number;
}

/** Compre e ganhe: um ou mais produtos de brinde. */
export interface GiftDef {
  items: GiftItem[];
  /** Brinde de escolha: o cliente leva UM dos `items` (no Magento: regra de brinde
      "um dos SKUs"). Sem rótulo próprio: a tela usa nome, foto e preço de cada
      produto, então serve para 2 teclados quase iguais ou 3 produtos sem nada em
      comum. O carrinho põe o primeiro sozinho e deixa trocar. */
  pick?: boolean;
}

export interface PreOrderInfo {
  productId: number;
  releaseDate: string; // ISO date
  preOrderPrice?: string;
  reservedUnits: number;
  totalUnits: number;
  highlight: string;
}

/**
 * ATENÇÃO: `releaseDate` no PASSADO tira o item da pré-venda.
 *
 * Produto lançado é produto normal: `getPreOrderInfo` devolve null e a PDP, os
 * cards e o carrinho mostram "Adicionar ao carrinho" em verde, não "Comprar
 * agora" em laranja. Antes a pré-venda vencida ficava pela metade: o bloco
 * dizia "Já disponível" e o botão seguia de pré-venda (a RTX 3060, id 433,
 * lançou em 12/09 e em 15/10 ainda dizia "Comprar agora"). Com datas fixas os
 * itens vencem sozinhos com o tempo; para manter a vitrine de pré-venda cheia,
 * empurre as datas para frente.
 */
export const PRE_ORDER_ITEMS: PreOrderInfo[] = [
  {
    productId: 500,
    releaseDate: "2026-10-08T20:00:00",
    preOrderPrice: "R$ 8.999,00",
    reservedUnits: 1247,
    totalUnits: 3000,
    highlight: "Ray Tracing + DLSS 3 · entrega no lançamento",
  },
  {
    productId: 433,
    releaseDate: "2026-09-12T19:00:00",
    preOrderPrice: "R$ 2.499,00",
    reservedUnits: 642,
    totalUnits: 1500,
    highlight: "Edição limitada PCYES",
  },
  {
    productId: 446,
    releaseDate: "2026-09-18T18:00:00",
    preOrderPrice: "R$ 1.099,00",
    reservedUnits: 312,
    totalUnits: 800,
    highlight: "Maringá FC Limited Edition",
  },
  {
    productId: 164,
    releaseDate: "2026-09-08T19:00:00",
    preOrderPrice: "R$ 2.199,00",
    reservedUnits: 720,
    totalUnits: 800,
    highlight: "Monitor 240Hz QHD · cores 100% sRGB",
  },
  {
    productId: 509,
    releaseDate: "2026-12-20T20:00:00", // demo: pré-venda + brinde à escolha (era 2026-11-30)
    preOrderPrice: "R$ 3.499,00",
    reservedUnits: 180,
    totalUnits: 600,
    highlight: "Monitor curvo 49\" · 5K 120Hz",
  },
  {
    productId: 30,
    releaseDate: "2026-10-28T20:00:00",
    preOrderPrice: "R$ 5.499,00",
    reservedUnits: 410,
    totalUnits: 500,
    highlight: "PC Gamer pronto · i7 + RTX 4070 + 32GB",
  },
  {
    productId: 35,
    releaseDate: "2026-11-15T20:00:00",
    preOrderPrice: "R$ 9.799,00",
    reservedUnits: 95,
    totalUnits: 400,
    highlight: "PC Workstation · Ryzen 9 + 64GB RAM",
  },
  {
    productId: 43,
    releaseDate: "2026-09-25T19:00:00",
    preOrderPrice: "R$ 4.299,00",
    reservedUnits: 188,
    totalUnits: 250,
    highlight: "Build streamer · entrega expressa",
  },
  {
    productId: 233,
    releaseDate: "2026-10-02T18:00:00",
    preOrderPrice: "R$ 799,00",
    reservedUnits: 540,
    totalUnits: 1200,
    highlight: "Gabinete RGB · vidro temperado",
  },
  {
    productId: 250,
    releaseDate: "2026-11-20T20:00:00",
    preOrderPrice: "R$ 1.299,00",
    reservedUnits: 220,
    totalUnits: 700,
    highlight: "Gabinete dual-chamber premium",
  },
  {
    productId: 260,
    releaseDate: "2026-10-12T19:00:00",
    preOrderPrice: "R$ 1.899,00",
    reservedUnits: 76,
    totalUnits: 500,
    highlight: "Monitor 4K 144Hz · IPS Nano",
  },
  {
    productId: 262,
    releaseDate: "2026-10-16T19:00:00",
    preOrderPrice: "R$ 1.499,00",
    reservedUnits: 612,
    totalUnits: 700,
    highlight: "Monitor 27\" 240Hz · resposta 0.5ms",
  },
  {
    productId: 31,
    releaseDate: "2026-09-05T20:00:00",
    preOrderPrice: "R$ 6.999,00",
    reservedUnits: 152,
    totalUnits: 350,
    highlight: "PC Gamer high-end · RTX 4080 SUPER",
  },
  {
    productId: 32,
    releaseDate: "2026-12-02T20:00:00",
    preOrderPrice: "R$ 12.499,00",
    reservedUnits: 41,
    totalUnits: 200,
    highlight: "Build flagship · RTX 5090 + i9 14ª gen",
  },
  {
    productId: 38,
    releaseDate: "2026-11-06T19:00:00",
    preOrderPrice: "R$ 3.799,00",
    reservedUnits: 268,
    totalUnits: 400,
    highlight: "PC compacto ITX · perfeito pra office",
  },
];

export function getPreOrderInfo(productId: number): PreOrderInfo | null {
  const info = PRE_ORDER_ITEMS.find((p) => p.productId === productId);
  return info && new Date(info.releaseDate).getTime() > Date.now() ? info : null;
}

/**
 * Compre e ganhe, por produto (pré-venda ou não). O carrinho já adiciona os
 * brindes; aqui é a vitrine: selo no card (faixa C) e bloco na PDP.
 */
const KUROMORI_ESCOLHA: GiftDef = { items: [{ productId: 379 }, { productId: 378 }], pick: true };

export const GIFTS: Record<number, GiftDef> = {
  // pré-venda
  32: { items: [{ productId: 322, qty: 2 }, { productId: 339 }] },    // Mini PC → 2 fones + 1 mouse
  35: { items: [{ productId: 175 }] },                               // One B500 → kit teclado e mouse
  // venda normal
  // Monitores (dez/2026): qualquer monitor → Kuromori Voyager, cliente escolhe o switch.
  ...Object.fromEntries([260].map((id) => [id, KUROMORI_ESCOLHA])),
  509: { items: [{ productId: 379 }, { productId: 378 }, { productId: 380 }], pick: true }, // demo pré-venda, 3 opções
  // Q10: 3 opções, para ver o caso comum (Voyager Blue, Voyager Red, White Ghost Red).
  262: { items: [{ productId: 379 }, { productId: 378 }, { productId: 380 }], pick: true },
  72: { items: [{ productId: 296 }] },                               // Arkeum → mouse pad
  446: { items: [{ productId: 181 }, { productId: 295 }, { productId: 339 }, { productId: 322 }] }, // cadeira Maringá → 4 brindes
  436: { items: [{ productId: 333 }] },                              // Forcefield Dome → mouse Basaran
};

export function getGiftInfo(productId: number): { gift: GiftDef; productId: number } | null {
  const gift = GIFTS[productId];
  return gift ? { gift, productId } : null;
}
