/** Selo "NEW" do card de produto.
    Aparece enquanto o produto está dentro da janela "Novo de / Até" do Magento
    (ou na lista de Novidades). Posição fixa no card: canto superior DIREITO;
    o desconto fica sempre no canto esquerdo. */
type NoveltyPillProps = { compact?: boolean; className?: string };

export function NoveltyPill({ compact = false, className = "" }: NoveltyPillProps) {
  return (
    <span
      className={`inline-flex flex-shrink-0 items-center whitespace-nowrap rounded-pill ${className}`}
      style={{
        fontFamily: "var(--font-family-inter)",
        fontSize: compact ? "9.5px" : "11px",
        fontWeight: 900,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        padding: compact ? "4px 8px" : "5px 11px",
        background: "var(--gradient-novelty)",
        color: "#fff",
        textShadow: "0 1px 1px rgba(15,23,42,.35)",
        boxShadow: "0 4px 14px -4px rgba(79,70,229,.6), inset 0 1px 0 rgba(255,255,255,.25)",
      }}
    >
      New
    </span>
  );
}
