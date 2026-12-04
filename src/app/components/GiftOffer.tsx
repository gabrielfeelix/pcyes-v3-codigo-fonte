import { Check, Gift, RefreshCw } from "lucide-react";
import { useState } from "react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { allProducts, type Product } from "./productsData";
import type { GiftDef } from "./PreOrderData";
import { useCart, type CartItem } from "./CartContext";
import { getGiftInfo as getGiftInfoRaw } from "./PreOrderData";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";

const getGiftInfoLocal = (id: number) => getGiftInfoRaw(id)?.gift ?? null;

type GiftInfo = { gift?: GiftDef; productId?: number } | null | undefined;

/**
 * Compre e ganhe — o brinde aparece com FOTO e nome, não só "ganhe brinde".
 *
 *   GiftBand       — faixa verde colada na base da imagem do card (opção C)
 *   GiftInline     — a mesma faixa, solta, para o card em lista
 *   GiftOfferBlock — bloco na PDP, um brinde por linha
 *
 * Aceita mais de um brinde (ex.: 2 fones + 1 mouse): as fotos empilham com
 * a quantidade em cada uma, o texto vira "N brindes" e o valor é o total.
 * O carrinho já adiciona os brindes; aqui é só comunicação.
 */

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

type ResolvedItem = { product: Product; qty: number };

function useGift(info: GiftInfo) {
  const items: ResolvedItem[] = (info?.gift?.items ?? [])
    .map((it) => ({ product: allProducts.find((p) => p.id === it.productId)!, qty: it.qty ?? 1 }))
    .filter((it) => it.product);
  if (!items.length) return null;
  const count = items.reduce((n, it) => n + it.qty, 0);
  const value = items.reduce((n, it) => n + it.product.priceNum * it.qty, 0);
  const pick = info?.gift?.pick;
  if (pick) {
    /* Escolha: leva UM. Valor é o de uma opção, não a soma; o texto diz as opções. */
    const one = Math.max(...items.map((it) => it.product.priceNum));
    const label = `Escolha 1 entre ${items.length} brindes`;
    return { items, count: 1, value: one, multi: false, label, pick };
  }
  const multi = items.length > 1 || count > 1;
  const label = items.map((it) => `${it.qty > 1 ? `${it.qty}× ` : ""}${it.product.name}`).join(" + ");
  return { items, count, value, multi, label, pick: undefined };
}

const GREEN = "#5fd068";
const bandBg = "linear-gradient(90deg, rgba(22,101,52,0.96) 0%, rgba(21,128,61,0.92) 100%)";
const eyebrow = {
  fontFamily: "var(--font-family-inter)",
  fontSize: "9.5px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase" as const,
};

/** Fotos dos brindes como grupo de avatares: círculos sobrepostos com aro
    da cor da faixa e um círculo "+N" no fim (padrão "+85 curtiram").
    Conta por unidade (2 fones + 1 mouse = 3): até 2 fotos e o resto no
    contador, sem selo de quantidade em cima da foto. */
function GiftThumbs({ items, size }: { items: ResolvedItem[]; size: string }) {
  const units = items.flatMap((it) => Array.from({ length: it.qty }, () => it.product));
  const shown = units.slice(0, 2);
  const rest = units.length - shown.length;
  const ring = "0 0 0 2px #17783d";
  return (
    <span className="flex flex-shrink-0 items-center">
      {shown.map((product, i) => (
        <span
          key={`${product.id}-${i}`}
          className={`relative ${size} flex-shrink-0 rounded-full ${i > 0 ? "-ml-2.5" : ""}`}
          style={{ background: "#fff", boxShadow: ring, zIndex: i + 1 }}
        >
          <ImageWithFallback src={product.image} alt={product.name} className="h-full w-full rounded-full object-contain p-1" />
        </span>
      ))}
      {rest > 0 && (
        <span
          className={`relative ${size} -ml-2.5 flex flex-shrink-0 items-center justify-center rounded-full text-white`}
          style={{ background: "rgba(255,255,255,0.22)", boxShadow: ring, backdropFilter: "blur(6px)", fontFamily: "var(--font-family-inter)", fontSize: "11px", fontWeight: 800, zIndex: 5 }}
        >
          +{rest}
        </span>
      )}
    </span>
  );
}

/** Brinde à escolha: fotos SEPARADAS (não sobrepostas, que lê como "leva todos"),
    com "ou" antes da última: [A] [B] ou [C]. Até 3 fotos; mais que isso, as 2
    primeiras, "ou" e um círculo "+N". Com 3 as fotos encolhem para caber. */
function GiftChoiceThumbs({ items, size }: { items: ResolvedItem[]; size: string }) {
  const many = items.length > 3;
  const shown = many ? items.slice(0, 2) : items;
  const rest = items.length - shown.length;
  const sz = items.length >= 3 ? "h-6 w-6" : size;
  const ring = "0 0 0 2px #17783d";
  /* "ou" entre TODAS as fotos, com o mesmo espaço: [A] ou [B] ou [C]. Com "ou" só
     antes da última, as duas primeiras pareciam um par contra uma. */
  const ou = <span className="text-white/75" style={{ fontFamily: "var(--font-family-inter)", fontSize: items.length >= 3 ? "9px" : "10px", fontWeight: 800 }}>ou</span>;
  return (
    <span className={`flex flex-shrink-0 items-center ${items.length >= 3 ? "gap-[3px]" : "gap-1"}`}>
      {shown.map((it, i) => (
        <span key={it.product.id} className={`flex items-center ${items.length >= 3 ? "gap-[3px]" : "gap-1"}`}>
          {i > 0 && ou}
          <span className={`relative ${sz} flex-shrink-0 rounded-full`} style={{ background: "#fff", boxShadow: ring }}>
            <ImageWithFallback src={it.product.image} alt={it.product.name} className="h-full w-full rounded-full object-contain p-1" />
          </span>
        </span>
      ))}
      {many && (
        <>
          {ou}
          <span className={`${sz} flex flex-shrink-0 items-center justify-center rounded-full text-white`} style={{ background: "rgba(255,255,255,0.22)", boxShadow: ring, fontFamily: "var(--font-family-inter)", fontSize: "10.5px", fontWeight: 800 }}>+{rest}</span>
        </>
      )}
    </span>
  );
}

/* ---- Brinde à escolha: 4 propostas de miniatura, para comparar.
   Escolha pela URL: ?brinde=alterna | leque | selo | icone (padrão: alterna). ---- */
type ChoiceVariant = "alterna" | "leque" | "selo" | "icone" | "ou" | "bolinhas";
function choiceVariant(): ChoiceVariant {
  if (typeof window === "undefined") return "bolinhas";
  const v = new URLSearchParams(window.location.search).get("brinde");
  return (["alterna", "leque", "selo", "icone", "ou", "bolinhas"] as const).find((x) => x === v) ?? "bolinhas";
}
const STEP = 1.6;
function ChoiceAlterna({ items }: { items: ResolvedItem[] }) {
  const n = items.length, total = n * STEP;
  const name = `gift-fade-${n}`;
  const vis = (100 / n).toFixed(2);
  return (
    <span className="relative h-9 w-9 flex-shrink-0">
      <style>{`@keyframes ${name}{0%{opacity:0}4%{opacity:1}${vis}%{opacity:1}${(+vis + 4).toFixed(2)}%{opacity:0}100%{opacity:0}}
        @keyframes ${name}-dot{0%{background:#fff}${vis}%{background:#fff}${(+vis + .01).toFixed(2)}%{background:rgba(255,255,255,.35)}100%{background:rgba(255,255,255,.35)}}
        @media (prefers-reduced-motion: reduce){.gift-fade-img{animation:none!important;opacity:0}.gift-fade-img:first-child{opacity:1}}`}</style>
      <span className="absolute inset-0 overflow-hidden rounded-full" style={{ background: "#fff", boxShadow: "0 0 0 2px #17783d" }}>
        {items.map((it, i) => (
          <ImageWithFallback key={it.product.id} src={it.product.image} alt="" className="gift-fade-img absolute inset-0 h-full w-full object-contain p-1"
            style={{ opacity: 0, animation: `${name} ${total}s ${i * STEP}s infinite` }} />
        ))}
      </span>
      <span className="absolute -bottom-1.5 left-1/2 flex -translate-x-1/2 gap-[3px]">
        {items.map((it, i) => (
          <span key={it.product.id} className="h-[4px] w-[4px] rounded-full" style={{ background: "rgba(255,255,255,.35)", animation: `${name}-dot ${total}s ${i * STEP}s infinite` }} />
        ))}
      </span>
    </span>
  );
}
function ChoiceLeque({ items }: { items: ResolvedItem[] }) {
  const shown = items.slice(0, 3);
  const rot = shown.length === 2 ? [-10, 10] : [-16, 0, 16];
  return (
    <span className="relative h-9 flex-shrink-0" style={{ width: shown.length === 2 ? 40 : 50 }}>
      {shown.map((it, i) => (
        <span key={it.product.id} className="absolute bottom-0 h-8 w-6 rounded-[5px]"
          style={{ left: i * (shown.length === 2 ? 14 : 12), background: "#fff", boxShadow: "0 0 0 1.5px #17783d, 0 2px 4px rgba(0,0,0,.35)", transform: `rotate(${rot[i]}deg)`, transformOrigin: "50% 100%", zIndex: i }}>
          <ImageWithFallback src={it.product.image} alt="" className="h-full w-full rounded-[5px] object-contain p-[2px]" />
        </span>
      ))}
    </span>
  );
}
function ChoiceSelo({ items }: { items: ResolvedItem[] }) {
  return (
    <span className="relative h-9 w-9 flex-shrink-0">
      <span className="absolute inset-0 rounded-full" style={{ background: "#fff", boxShadow: "0 0 0 2px #17783d" }}>
        <ImageWithFallback src={items[0].product.image} alt="" className="h-full w-full rounded-full object-contain p-1" />
      </span>
      <span className="absolute -bottom-1 -right-3 whitespace-nowrap rounded-full px-1.5 py-[1px] text-[#0d4d26]"
        style={{ background: "#d9f99d", fontFamily: "var(--font-family-inter)", fontSize: "8.5px", fontWeight: 900, boxShadow: "0 0 0 1.5px #17783d" }}>
        {items.length} opções
      </span>
    </span>
  );
}
function ChoiceIcone() {
  return (
    <span className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-white" style={{ background: "rgba(255,255,255,.16)", boxShadow: "0 0 0 2px rgba(255,255,255,.25)" }}>
      <Gift size={17} strokeWidth={2.2} />
      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full text-[#0d4d26]" style={{ background: "#d9f99d", fontFamily: "var(--font-family-inter)", fontSize: "10px", fontWeight: 900 }}>?</span>
    </span>
  );
}
/* Bolinhas sobrepostas, como o brinde múltiplo (GiftThumbs): até 3 fotos, o resto em "+N". */
function ChoiceBolinhas({ items }: { items: ResolvedItem[] }) {
  const shown = items.length > 3 ? items.slice(0, 2) : items;
  const rest = items.length - shown.length;
  const ring = "0 0 0 2px #17783d";
  return (
    <span className="flex flex-shrink-0 items-center">
      {shown.map((it, i) => (
        <span key={it.product.id} className={`relative h-6 w-6 flex-shrink-0 rounded-full @min-[230px]:h-8 @min-[230px]:w-8 ${i > 0 ? "-ml-3 @min-[230px]:-ml-2.5" : ""}`}
          style={{ background: "#fff", boxShadow: ring, zIndex: i + 1 }}>
          <ImageWithFallback src={it.product.image} alt={it.product.name} className="h-full w-full rounded-full object-contain p-1" />
        </span>
      ))}
      {rest > 0 && (
        <span className="relative -ml-3 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-white @min-[230px]:-ml-2.5 @min-[230px]:h-8 @min-[230px]:w-8"
          style={{ background: "rgba(255,255,255,0.22)", boxShadow: ring, backdropFilter: "blur(6px)", fontFamily: "var(--font-family-inter)", fontSize: "11px", fontWeight: 800, zIndex: 5 }}>
          +{rest}
        </span>
      )}
    </span>
  );
}
function ChoiceThumb({ items }: { items: ResolvedItem[] }) {
  const v = choiceVariant();
  if (v === "bolinhas") return <ChoiceBolinhas items={items} />;
  if (v === "leque") return <ChoiceLeque items={items} />;
  if (v === "selo") return <ChoiceSelo items={items} />;
  if (v === "icone") return <ChoiceIcone />;
  if (v === "ou") return <GiftChoiceThumbs items={items} size="h-8 w-8" />;
  return <ChoiceAlterna items={items} />;
}

/** Card do brinde à escolha: diz O QUE se ganha pela 1ª palavra comum aos nomes
    ("Teclado Mecânico ... Blue" / "... Red" → "Teclado"); se diferem, "Brinde". */
function pickKind(items: ResolvedItem[]): string {
  const first = items.map((it) => it.product.name.trim().split(/\s+/)[0]);
  return first.every((w) => w === first[0]) && first[0] ? first[0] : "Brinde";
}

function BandContent({ gift }: { gift: NonNullable<ReturnType<typeof useGift>> }) {
  /* Duas linhas. Um brinde: chamada + valor, e o nome. Vários: as fotos
     contam o que é; o texto só diz quantos (nomes e valor total na PDP —
     no card o valor não cabia ao lado das fotos). */
  const strike = (
    <span className={`hidden ${gift.pick && gift.items.length >= 3 ? "@min-[340px]:inline" : "@min-[230px]:inline"} min-w-0 truncate text-white/60 line-through`} style={{ fontFamily: "var(--font-family-inter)", fontSize: "10.5px" }}>
      {BRL.format(gift.value)}
    </span>
  );
  return (
    <>
      {gift.pick ? <GiftThumbs items={gift.items.slice(0, 1).map((it) => ({ ...it, qty: 1 }))} size="h-7 w-7 @min-[230px]:h-8 @min-[230px]:w-8" /> : <GiftThumbs items={gift.items} size="h-8 w-8" />}
      {gift.multi ? (
        <span className="min-w-0 flex-1 leading-tight">
          <span className="flex items-baseline gap-2">
            <span className="whitespace-nowrap text-white/75" style={eyebrow}>
              <span className="@min-[260px]:hidden">Ganhe</span>
              <span className="hidden @min-[260px]:inline">Compre e ganhe</span>
            </span>
            {strike}
          </span>
          <span className="mt-0.5 block whitespace-nowrap text-white text-[12px] md:text-[13px]" style={{ fontFamily: "var(--font-family-inter)", fontWeight: 800 }}>
            {gift.count} brindes<span className="hidden @min-[260px]:inline"> grátis</span>
          </span>
        </span>
      ) : (
        <span className="min-w-0 flex-1 leading-tight">
          <span className="flex items-baseline gap-2">
            {/* Gancho comercial igual nos três casos (1 brinde, vários, à escolha);
                só a segunda linha muda. */}
            <span className="whitespace-nowrap text-white/75" style={eyebrow}>
              <span className="@min-[260px]:hidden">Ganhe</span>
              <span className="hidden @min-[260px]:inline">Compre e ganhe</span>
            </span>
            {strike}
          </span>
          <span
            className={`mt-0.5 block truncate text-white ${gift.pick ? "text-[11px] @min-[230px]:text-[12px] md:@min-[230px]:text-[13px]" : "text-[12px] md:text-[13px]"}`}
            title={gift.label}
            style={{ fontFamily: "var(--font-family-inter)", fontWeight: 700 }}
          >
            {gift.pick ? `${pickKind(gift.items)} · ${gift.items.length} opções` : gift.label}
          </span>
        </span>
      )}
    </>
  );
}

/** Faixa no pé da imagem do card, de borda a borda. */
export function GiftBand({ info, className = "" }: { info: GiftInfo; className?: string }) {
  const gift = useGift(info);
  if (!gift) return null;
  return (
    <div
      className={`@container absolute inset-x-0 bottom-0 z-10 flex items-center gap-2 @min-[230px]:gap-2.5 px-3 py-2 ${className}`}
      style={{ background: bandBg, borderTop: "1px solid rgba(134,239,172,0.35)" }}
    >
      <BandContent gift={gift} />
    </div>
  );
}

/** A mesma faixa, solta, para o card em lista (foto pequena demais pra sobrepor). */
export function GiftInline({ info, className = "" }: { info: GiftInfo; className?: string }) {
  const gift = useGift(info);
  if (!gift) return null;
  return (
    <div
      className={`@container flex max-w-[520px] items-center gap-2.5 rounded-[12px] px-2.5 py-2 ${className}`}
      style={{ background: bandBg, border: "1px solid rgba(134,239,172,0.35)" }}
    >
      <BandContent gift={gift} />
    </div>
  );
}

/** Bloco da PDP: cabeçalho com o total e um brinde por linha. */
export function GiftOfferBlock({ info, className = "" }: { info: GiftInfo; className?: string }) {
  const gift = useGift(info);
  if (!gift) return null;
  if (gift.pick && info?.productId != null) return <GiftPickBlock gift={gift} productId={info.productId} className={className} />;

  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{ borderRadius: "var(--radius-card-md)", border: "1px solid rgba(95,208,104,0.35)", background: "rgba(22,163,74,0.06)" }}
    >
      <div className="flex items-center justify-between gap-3 px-3.5 py-2.5" style={{ background: bandBg }}>
        <span className="flex min-w-0 items-center gap-1.5 whitespace-nowrap text-white" style={{ ...eyebrow, fontSize: "11px", fontWeight: 900, letterSpacing: "0.08em" }}>
          <Gift size={13} strokeWidth={2.4} className="flex-shrink-0" /> {gift.multi ? `Compre e ganhe ${gift.count} brindes` : "Compre e ganhe"}
        </span>
        <span className="flex items-baseline gap-2 whitespace-nowrap" style={{ fontFamily: "var(--font-family-inter)" }}>
          <span className="text-white/60 line-through" style={{ fontSize: "11px" }}>{BRL.format(gift.value)}</span>
          <span className="text-white" style={{ fontSize: "12px", fontWeight: 900, letterSpacing: "0.08em" }}>GRÁTIS</span>
        </span>
      </div>

      <ul className="divide-y divide-white/[0.06]">
        {gift.items.map((it) => (
          <li key={it.product.id} className="flex items-center gap-3 px-3 py-2.5">
            <span className="relative h-14 w-14 flex-shrink-0 rounded-[12px]" style={{ background: "#fff" }}>
              <ImageWithFallback src={it.product.image} alt={it.product.name} className="h-full w-full rounded-[12px] object-contain p-1" />
            </span>
            <span className="min-w-0 flex-1">
              <span
                className="line-clamp-2 text-ink-strong"
                title={it.product.name}
                style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)", fontWeight: 600, lineHeight: 1.3 }}
              >
                {it.qty > 1 && <span style={{ color: GREEN, fontWeight: 900 }}>{it.qty}× </span>}
                {it.product.name}
              </span>
              {/* Um brinde só: o valor já está no cabeçalho, não repete. */}
              {gift.multi && (
                <span className="mt-0.5 block text-ink-subtle line-through" style={{ fontFamily: "var(--font-family-inter)", fontSize: "11px" }}>
                  {BRL.format(it.product.priceNum * it.qty)}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Lista de opções do brinde de escolha. Só usa o que vem do produto (foto,
    nome completo, preço): nada de rótulo escrito à mão por campanha. */
/* O que diferencia as opções, tirado dos próprios nomes: as palavras de cada
   nome que não aparecem em todos os outros. Variações do mesmo produto ("…Blue
   Switch KMVY60BL" × "…Red Switch KMVY60RD") viram um destaque curto; produtos
   sem nada em comum (diferença = quase o nome todo) não ganham destaque. */
function nameDiffs(names: string[]): (string | null)[] {
  const words = names.map((n) => n.split(/\s+/));
  const lower = words.map((ws) => new Set(ws.map((w) => w.toLowerCase())));
  return words.map((ws, i) => {
    const differs = ws.map((w) => lower.some((set, j) => j !== i && !set.has(w.toLowerCase())));
    const first = differs.indexOf(true), last = differs.lastIndexOf(true);
    if (first < 0) return null;
    // trecho contínuo do primeiro ao último termo diferente: "Blue Switch KMVY60BL"
    const span = ws.slice(first, last + 1);
    return span.length <= ws.length * 0.5 ? span.join(" ") : null;
  });
}

/* Destaque comparando com a opção mais parecida (Blue × Red), não com todas:
   uma 3ª opção de outra linha (White Ghost) apagaria o destaque das duas. */
function closestDiff(name: string, others: string[]): string | null {
  if (!name || !others.length) return null;
  const mine = new Set(name.toLowerCase().split(/\s+/));
  const common = (o: string) => o.toLowerCase().split(/\s+/).filter((w) => mine.has(w)).length;
  const closest = [...others].sort((a, b) => common(b) - common(a))[0];
  return nameDiffs([name, closest])[0];
}

function GiftChoiceList({ ids, chosen, onChoose, dense = false }: { ids: number[]; chosen: number; onChoose: (id: number) => void; dense?: boolean }) {
  const products = ids.map((id) => allProducts.find((p) => p.id === id));
  const diffs = products.map((p, i) => closestDiff(p?.name ?? "", products.filter((_, j) => j !== i).map((o) => o?.name ?? "")));
  return (
    <div role="radiogroup" aria-label="Escolha seu brinde" className="flex flex-col gap-2">
      {ids.map((id, idx) => {
        const product = products[idx];
        if (!product) return null;
        const diff = diffs[idx];
        const active = id === chosen;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChoose(id)}
            className="flex w-full items-center gap-3 p-2 text-left transition-colors cursor-pointer"
            style={{
              borderRadius: 12,
              border: active ? `1.5px solid ${GREEN}` : "1px solid rgba(var(--foreground-rgb),0.12)",
              background: active ? "rgba(95,208,104,0.10)" : "rgba(var(--foreground-rgb),0.02)",
            }}
          >
            <span
              aria-hidden
              className="h-4 w-4 flex-shrink-0 rounded-full"
              style={{ border: active ? `5px solid ${GREEN}` : "1.5px solid rgba(var(--foreground-rgb),0.3)" }}
            />
            <span className={`${dense ? "h-10 w-10" : "h-12 w-12"} flex-shrink-0 rounded-[10px]`} style={{ background: "#fff" }}>
              <ImageWithFallback src={product.image} alt="" className="h-full w-full rounded-[10px] object-contain p-1" />
            </span>
            <span className="min-w-0 flex-1">
              {diff && (
                <span className="mb-0.5 block truncate" style={{ fontFamily: "var(--font-family-inter)", fontSize: dense ? "12px" : "13px", fontWeight: 800, color: GREEN }}>
                  {diff}
                </span>
              )}
              <span className={`${diff ? "line-clamp-1 text-ink-muted" : "line-clamp-2 text-ink-strong"}`} title={product.name} style={{ fontFamily: "var(--font-family-inter)", fontSize: dense ? "12px" : "var(--text-sm)", fontWeight: 600, lineHeight: 1.3 }}>
                {product.name}
              </span>
              <span className="mt-0.5 block text-ink-subtle line-through" style={{ fontFamily: "var(--font-family-inter)", fontSize: "11px" }}>
                {BRL.format(product.priceNum)}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** PDP do brinde de escolha: bloco curto que AVISA que há escolha. A escolha em
    si acontece no modal que abre ao adicionar ao carrinho (GiftChoiceDialog). */
function GiftPickBlock({ gift, productId, className }: { gift: NonNullable<ReturnType<typeof useGift>>; productId: number; className: string }) {
  const { giftChoice } = useCart();
  const n = gift.items.length;
  const chosen = giftChoice[productId];
  const chosenName = chosen != null ? allProducts.find((p) => p.id === chosen)?.name : null;
  return (
    <div
      className={`@container flex items-center gap-3 px-3 py-2.5 ${className}`}
      style={{ borderRadius: "var(--radius-card-md)", background: bandBg, border: "1px solid rgba(134,239,172,0.35)" }}
    >
      <ChoiceThumb items={gift.items} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="flex items-baseline gap-2">
          <span className="whitespace-nowrap text-white" style={{ ...eyebrow, fontWeight: 900 }}>Compre e ganhe</span>
          <span className="text-white/60 line-through" style={{ fontFamily: "var(--font-family-inter)", fontSize: "10.5px" }}>{BRL.format(gift.value)}</span>
        </span>
        <span className="mt-0.5 block truncate text-white" title={chosenName ?? undefined} style={{ fontFamily: "var(--font-family-inter)", fontSize: "13px", fontWeight: 700 }}>
          {chosenName ? `Brinde: ${chosenName}` : `Brinde à sua escolha · ${n} opções`}
        </span>
        <span className="mt-0.5 block text-white/70" style={{ fontFamily: "var(--font-family-inter)", fontSize: "11px" }}>
          Você escolhe ao adicionar ao carrinho
        </span>
      </span>
    </div>
  );
}

/** Modal da escolha do brinde, aberto pelo "Adicionar ao carrinho" da PDP. */
export function GiftChoiceDialog({ productId, open, onClose, onConfirm, confirmLabel = "Adicionar ao carrinho com este brinde" }: { productId: number; open: boolean; onClose: () => void; onConfirm: (giftId: number) => void; confirmLabel?: string }) {
  const def = getGiftInfoLocal(productId);
  const ids = def ? def.items.map((g) => g.productId) : [];
  const { giftChoice } = useCart();
  const [sel, setSel] = useState<number | null>(null);
  const current = sel ?? giftChoice[productId] ?? ids[0];
  if (!def) return null;
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { setSel(null); onClose(); } }}>
      <DialogContent className="max-w-[460px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Gift size={16} style={{ color: GREEN }} /> Escolha seu brinde</DialogTitle>
          <DialogDescription>Este produto vem com 1 brinde grátis. Escolha qual você quer levar.</DialogDescription>
        </DialogHeader>
        <GiftChoiceList ids={ids} chosen={current} onChoose={setSel} />
        <DialogFooter>
          <button
            type="button"
            onClick={() => { onConfirm(current); setSel(null); }}
            className="w-full cursor-pointer py-3 text-white transition-opacity hover:opacity-90"
            style={{ borderRadius: 999, background: "linear-gradient(180deg,#22c55e,#16a34a)", fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)", fontWeight: 800 }}
          >
            {confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** No carrinho: "Trocar brinde" abre a mesma lista, compacta. */
export function GiftOptionSwitch({ item }: { item: CartItem }) {
  const { chooseProductGift } = useCart();
  const [open, setOpen] = useState(false);
  if (!item.giftOptions || item.giftOf == null) return null;
  return (
    <div className="w-full">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 text-foreground/60 hover:text-foreground transition-colors cursor-pointer"
        style={{ fontFamily: "var(--font-family-inter)", fontSize: "12px", fontWeight: 600 }}
      >
        <RefreshCw size={12} /> {open ? "Fechar" : `Trocar brinde (${item.giftOptions.length} opções)`}
      </button>
      {open && (
        <div className="mt-2">
          <GiftChoiceList dense ids={item.giftOptions} chosen={item.id} onChoose={(id) => { chooseProductGift(item.giftOf!, id); setOpen(false); }} />
        </div>
      )}
    </div>
  );
}

/** Carrinho e checkout: aviso no topo com o brinde escolhido e "Trocar", no
    mesmo desenho do cartão "Brinde no carrinho" da campanha (CartPage). Dá pra
    trocar até finalizar o pedido; um aviso por produto com brinde à escolha. */
export function GiftChoiceNotice({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const { items, chooseProductGift } = useCart();
  const [openFor, setOpenFor] = useState<number | null>(null);
  const gifts = items.filter((i) => i.giftOf != null && (i.giftOptions?.length ?? 0) > 1);
  if (!gifts.length) return null;
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {gifts.map((g) => {
        const parent = items.find((i) => i.id === g.giftOf && !i.isGift);
        // O que distingue a opção escolhida (ex.: "Blue Switch KMVY60BL"): no resumo
        // estreito o nome corta antes dessa parte.
        const diff = closestDiff(g.name, (g.giftOptions ?? []).filter((id) => id !== g.id).map((id) => allProducts.find((p) => p.id === id)?.name ?? ""));
        return (
          <div
            key={g.cartKey}
            className={`flex items-center justify-between gap-3 overflow-hidden ${compact ? "p-3" : "p-4 md:p-5"}`}
            style={{
              borderRadius: "var(--radius-card-md)",
              background: "linear-gradient(135deg, rgba(34,197,94,0.10) 0%, rgba(34,197,94,0.03) 100%)",
              border: "1px solid rgba(34,197,94,0.3)",
            }}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className={`relative ${compact ? "h-9 w-9" : "h-10 w-10"} flex-shrink-0 rounded-full`} style={{ background: "#fff" }}>
                <ImageWithFallback src={g.image} alt="" className="h-full w-full rounded-full object-contain p-1" />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full text-white" style={{ background: "var(--gradient-buy)" }}>
                  <Check size={10} strokeWidth={3} />
                </span>
              </div>
              <div className="min-w-0">
                <p style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#22c55e" }}>
                  Seu brinde
                </p>
                <p className="line-clamp-2 text-ink-strong" title={g.name} style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)", fontWeight: 600, lineHeight: 1.3 }}>
                  {g.name}
                </p>
                {diff ? (
                  <p className="truncate" style={{ fontFamily: "var(--font-family-inter)", fontSize: "12px", fontWeight: 800, color: GREEN }}>
                    {diff}
                  </p>
                ) : parent && (
                  <p className="truncate text-ink-subtle" title={parent.name} style={{ fontFamily: "var(--font-family-inter)", fontSize: "11px" }}>
                    Na compra de {parent.name}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpenFor(g.giftOf!)}
              className="inline-flex flex-shrink-0 items-center gap-1 cursor-pointer text-ink-muted transition-colors hover:text-ink-strong min-h-[44px] px-1 md:min-h-[24px] md:px-0"
              style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}
            >
              <RefreshCw size={12} /> Trocar
            </button>
          </div>
        );
      })}
      {openFor != null && (
        <GiftChoiceDialog
          productId={openFor}
          open
          confirmLabel="Trocar para este brinde"
          onClose={() => setOpenFor(null)}
          onConfirm={(id) => { chooseProductGift(openFor, id); setOpenFor(null); }}
        />
      )}
    </div>
  );
}
