"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { Heart, ShoppingCart } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useAuth } from "./AuthContext";
import { useFavorites } from "./FavoritesContext";
import { allProducts, type Product } from "./productsData";
import { getPrimaryProductImage, getProductSwatches, getStockStatus, getCardSwatches } from "./productPresentation";
import { artFitClass, setupArtVariant } from "../lib/setupImages";
import { getGiftInfo, getPreOrderInfo, type GiftDef } from "./PreOrderData";
import { GiftBand } from "./GiftOffer";
import { isNovelty } from "./NoveltyData";
import { CTAButton, DiscountBadge, NoveltyPill, PreOrderPill, PriceBlock, RatingChip, SetupTierBadge } from "./section";

/**
 * ProductCard — organismo do catalogo (composto a partir dos primitivos do DS).
 *
 * Vive em components/ (nao em section/) porque depende de contexto/dados do app
 * (auth, swatches, pre-venda) — nao e um atomo puro como CTAButton.
 *
 * Variantes (Figma 1:1):
 *   variant="shelf" — card de prateleira: imagem 5/6, titulo 1 linha, quick-add "Comprar"
 *   variant="grid"  — card de grade compacto: imagem quadrada, titulo 2 linhas, quick-add "Comprar"
 *
 * Toggles: rank (medalhao Top N), swatches (cores), favorite (coracao, gated por login),
 * hoverMedia (slot de video/2a imagem no hover), emphasizeDiscount (deriva oldPrice).
 */

type ProductCardVariant = "shelf" | "grid";

const VARIANT = {
  shelf: {
    aspect: "aspect-[5/6]",
    pad: "p-2 md:p-8",
    clamp: "line-clamp-1",
    quickAddSize: "lg" as const,
    quickAddLabel: "Adicionar",
  },
  grid: {
    aspect: "aspect-square",
    pad: "p-2 md:p-6",
    clamp: "line-clamp-2",
    quickAddSize: "sm" as const,
    quickAddLabel: "Adicionar",
  },
};

interface ProductCardProps {
  product: Product;
  variant?: ProductCardVariant;
  href?: string;
  rank?: number;
  swatches?: boolean;
  favorite?: boolean;
  hoverMedia?: ReactNode;
  emphasizeDiscount?: boolean;
  onAdd?: (product: Product) => void;
  onFavorite?: (product: Product) => void;
  /** Força um brinde (vitrine de cenários). Sem isso, lê o mapa GIFTS. */
  gift?: GiftDef;
  className?: string;
  style?: CSSProperties;
}

export function ProductCard({
  product,
  variant = "shelf",
  href = `/produto/${product.id}`,
  rank,
  swatches = false,
  favorite = true,
  hoverMedia,
  emphasizeDiscount = false,
  onAdd,
  onFavorite,
  gift,
  className = "",
  style,
}: ProductCardProps) {
  const cfg = VARIANT[variant];
  const [selectedSwatchId, setSelectedSwatchId] = useState<number | null>(null);
  const { isLoggedIn } = useAuth();
  /* O coração lê e grava na lista de favoritos da conta, a mesma do contador
     do header e da PDP. Antes era um estado só do card: marcava aqui e não
     aparecia em lugar nenhum. */
  const { isFavorite, toggleFavorite } = useFavorites();
  const isFavorited = isFavorite(product.id);

  /* Toda card mostra a linha de cor (uma bolinha ou mais), como no catálogo:
     sem ela o preço dos cards vizinhos desalinhava. */
  const swatchList = getCardSwatches(product, swatches ? getProductSwatches(product) : []);
  const selectedProduct = selectedSwatchId
    ? allProducts.find((p) => p.id === selectedSwatchId)
    : product;
  const image = getPrimaryProductImage(selectedProduct);

  const oldPriceNum =
    product.oldPriceNum ?? (emphasizeDiscount ? product.priceNum * 1.18 : 0);
  const discount =
    oldPriceNum > product.priceNum
      ? Math.round(((oldPriceNum - product.priceNum) / oldPriceNum) * 100)
      : 0;
  const preOrderInfo = getPreOrderInfo(product.id);
  const novelty = isNovelty(product);
  const stockStatus = getStockStatus(product);
  const outOfStock = stockStatus !== "in-stock";

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product.id);
    onFavorite?.(product);
  };

  const well = (
    <>
      <div
        className={`deal-card-img relative ${cfg.aspect} overflow-hidden transition-all duration-300`}
        style={{
          background:
            "linear-gradient(135deg, rgba(var(--foreground-rgb), 0.10) 0%, rgba(var(--foreground-rgb), 0.03) 100%)",
          borderRadius: "var(--radius-card-lg)",
          border: "1px solid rgba(var(--foreground-rgb), 0.08)",
        }}
      >
        {/* Subtle inner shine */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 30% 25%, rgba(var(--foreground-rgb), 0.06) 0%, transparent 55%)",
            borderRadius: "var(--radius-card-lg)",
          }}
        />

        <ImageWithFallback
          /* Prateleira é 5:6, grade é quadrada — cada uma pede a sua arte. */
          src={variant === "shelf" ? setupArtVariant(image, "tall") : image}
          alt={product.name}
          /* Arte de setup sangra; foto de produto mantém contain + padding. */
          className={`absolute inset-0 h-full w-full ${artFitClass(image, cfg.pad)} transition-transform duration-500 group-hover:scale-[1.05] ${outOfStock ? "opacity-60 grayscale-[0.5]" : ""}`}
        />

        {hoverMedia}

        {outOfStock && (
          <span
            className="absolute right-14 top-3 z-20 bg-foreground/80 px-2.5 py-1 text-background shadow-sm"
            style={{ borderRadius: "var(--radius)", fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)", fontWeight: 600 }}
          >
            {stockStatus === "discontinued" ? "Fora de linha" : "Esgotado"}
          </span>
        )}

        {rank !== undefined && (
          <span
            className="absolute left-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full text-ink-strong"
            style={{
              background: "var(--gradient-brand)",
              fontFamily: "var(--font-family-figtree)",
              fontSize: "var(--text-base)",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              boxShadow:
                "0 6px 18px -4px rgba(225,6,0,0.55), inset 0 1px 0 rgba(var(--foreground-rgb), 0.18)",
            }}
          >
            {rank}
          </span>
        )}

        {/* Desconto sempre no canto esquerdo. */}
        {discount > 0 && !preOrderInfo && (
          <span className="absolute z-20" style={{ left: rank !== undefined ? "60px" : "12px", top: "12px" }}>
            <DiscountBadge percent={discount} />
          </span>
        )}

        {/* Selo New sempre no canto direito, com ou sem desconto; logado, encosta ao lado do coração. */}
        {novelty && !preOrderInfo && (
          <span className="absolute z-20" style={{ right: favorite && isLoggedIn ? "56px" : "12px", top: "12px" }}>
            <NoveltyPill />
          </span>
        )}

        {preOrderInfo && (
          <span className="absolute z-20" style={{ left: rank !== undefined ? "60px" : "12px", top: "12px" }}>
            {variant === "grid" ? (
              /* Grade no celular (2 colunas, ~170px): com a data, a pill passava
                 por baixo do coração. A data fica no desktop e na PDP. */
              <>
                <span className="md:hidden"><PreOrderPill info={preOrderInfo} hideDate /></span>
                <span className="hidden md:inline"><PreOrderPill info={preOrderInfo} /></span>
              </>
            ) : (
              <PreOrderPill info={preOrderInfo} />
            )}
          </span>
        )}


        {/* Compre e ganhe. No desktop sai no hover, quando entra o "Adicionar". */}
        <GiftBand
          info={gift ? { gift } : getGiftInfo(product.id)}
          className={`z-20 transition-opacity duration-200 ${onAdd && !outOfStock ? "md:group-hover:opacity-0" : ""}`}
        />

        {/* Só logado: favorito é da conta. Sempre visível, não só no hover:
            escondido, ninguém achava onde favoritar. */}
        {favorite && isLoggedIn && (
          <button
            onClick={handleFavorite}
            aria-pressed={isFavorited}
            className="absolute right-3 top-3 z-20 flex h-9 w-9 md:h-8 md:w-8 items-center justify-center rounded-full border transition-all duration-200 hover:scale-105 cursor-pointer"
            style={{
              background: isFavorited ? "rgba(225, 6, 0, 0.2)" : "rgba(0, 0, 0, 0.55)",
              border: isFavorited
                ? "1px solid rgba(225, 6, 0, 0.8)"
                : "1px solid rgba(var(--foreground-rgb), 0.15)",
              color: isFavorited ? "#ff2419" : "rgba(var(--foreground-rgb), 0.85)",
              backdropFilter: "blur(8px)",
            }}
            aria-label={isFavorited ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          >
            <Heart size={14} strokeWidth={isFavorited ? 0 : 1.8} fill={isFavorited ? "#ff2419" : "none"} />
          </button>
        )}

        {onAdd && !outOfStock && (
          <CTAButton
            variant="buy"
            size={cfg.quickAddSize}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAdd(product);
            }}
            className="hidden md:inline-flex absolute bottom-4 left-4 right-4 z-20 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 cursor-pointer shadow-[var(--shadow-buy-cta-sm)]"
          >
            <ShoppingCart size={14} strokeWidth={2} /> {cfg.quickAddLabel}
          </CTAButton>
        )}
      </div>

      <div className="mt-4 px-1">
        <SetupTierBadge product={product} />

        <h3
          className={`${cfg.clamp} text-ink-strong`}
          style={{
            fontFamily: "var(--font-family-figtree)",
            fontSize: "var(--text-base)",
            fontWeight: 600,
            lineHeight: 1.25,
            letterSpacing: "-0.01em",
            // Cap rígido em N×line-height (em) além do -webkit-line-clamp: em zoom
            // fracionário o clamp pode vazar 1px da linha seguinte; o max-height
            // em `em` acompanha o zoom e recorta limpo.
            maxHeight: cfg.clamp === "line-clamp-2" ? "2.5em" : "1.25em",
            overflow: "hidden",
          }}
        >
          {product.name}
        </h3>

        {/* Nota abaixo do título — mesmo lugar do card do catálogo. */}
        <RatingChip rating={product.rating} reviews={product.reviews} className="mt-1.5" />

      </div>
    </>
  );

  return (
    /* Coluna: nome, nota e cor em cima; preço no pé (mt-auto) e botão por
       último. Em grade, cards da mesma linha ficam com preço e botão na
       mesma altura, seja qual for o tamanho do nome ou do selo. */
    <div className={`group flex flex-col ${className}`} style={style}>
      {href ? (
        <Link to={href} className="block">
          {well}
        </Link>
      ) : (
        well
      )}

      {swatchList.length > 0 && (
        <div className="mt-2.5 px-1 flex items-center gap-1.5">
          {swatchList.slice(0, 5).map((s) => (
            <button
              key={s.productId}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (swatchList.length > 1) setSelectedSwatchId(s.productId === selectedSwatchId ? null : s.productId);
              }}
              className="inline-flex items-center justify-center p-4 -m-4 md:p-1.5 md:-m-1.5 cursor-pointer transition-all hover:scale-110"
              aria-label={s.label}
              type="button"
            >
              <span
                className="block h-3 w-3 rounded-full"
                style={{
                  background: s.color,
                  border:
                    swatchList.length > 1 && selectedSwatchId === s.productId
                      ? "2px solid rgba(225, 6, 0, 0.9)"
                      : "1px solid rgba(var(--foreground-rgb), 0.3)",
                  boxShadow: swatchList.length > 1 && selectedSwatchId === s.productId ? "0 0 8px rgba(225, 6, 0, 0.5)" : "none",
                }}
              />
            </button>
          ))}
          {swatchList.length > 5 && (
            <span
              style={{
                fontFamily: "var(--font-family-inter)",
                fontSize: "var(--text-caption)",
                color: "rgba(var(--foreground-rgb), 0.45)",
              }}
            >
              +{swatchList.length - 5}
            </span>
          )}
        </div>
      )}

      {href ? (
        <Link to={href} className="mt-auto block px-1 pt-3">
            <PriceBlock
                        reserveOldPrice
              priceNum={product.priceNum}
              oldPriceNum={oldPriceNum > product.priceNum ? oldPriceNum : undefined}
            />
        </Link>
      ) : (
        <div className="mt-auto px-1 pt-3">
            <PriceBlock
                        reserveOldPrice
              priceNum={product.priceNum}
              oldPriceNum={oldPriceNum > product.priceNum ? oldPriceNum : undefined}
            />
        </div>
      )}

      {/* Mobile buy button — below info so the image stays clean.
          Desktop uses the floating hover pill inside the image instead. */}
      {onAdd && !outOfStock && (
        <CTAButton
          variant="buy"
          size="sm"
          block
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onAdd(product);
          }}
          className="md:hidden mt-4"
        >
          <ShoppingCart size={14} strokeWidth={2} /> {cfg.quickAddLabel}
        </CTAButton>
      )}
    </div>
  );
}
