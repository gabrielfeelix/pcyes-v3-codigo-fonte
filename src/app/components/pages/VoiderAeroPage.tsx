import { useEffect, useRef, useState } from "react";
import { Footer } from "../Footer";
import { SEO } from "../SEO";
import VAZIO from "./voider-aero-vazio.html?raw";

/**
 * Lançamento das cadeiras Voider e Aero — página DA LOJA (rota /voider-aero), com o header e o footer da v3.
 * Destino do anúncio pago: os links de compra levam os parâmetros de campanha para o pcyes.com.br.
 *
 * O filme 3D (Three.js) é preso à rolagem e ocupa a tela abaixo do header. Fonte: ux/empresas/pcyes/lp-cadeiras;
 * publicar com marcas/pcyes/projetos/lp-cadeiras-voider-aero/publicar_v3.sh (gera public/lp/cadeiras/ e troca a versão).
 * O CSS é escopado em .lp-cad.
 */
const BASE = "/lp/cadeiras/";
const LP_VERSAO = "1798025539";
const FONTES = "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap";

declare global {
  interface Window {
    montaCadeiras?: (raiz: HTMLElement, opt: { base: string; v: string; vazio: HTMLElement | null }) => () => void;
  }
}

function anexa<T extends HTMLElement>(id: string, cria: () => T): T {
  const ja = document.getElementById(id) as T | null;
  if (ja) return ja;
  const el = cria(); el.id = id; document.head.appendChild(el); return el;
}

/** Folha pronta antes de montar: o filme mede a altura das seções. */
function folhaPronta(): Promise<void> {
  const ja = document.getElementById("lp-cadeiras-css") as HTMLLinkElement | null;
  if (ja?.sheet) return Promise.resolve();
  const link = anexa("lp-cadeiras-css", () => Object.assign(document.createElement("link"), { rel: "stylesheet", href: `${BASE}css/lp.css?v=${LP_VERSAO}` }));
  return new Promise((ok) => { link.addEventListener("load", () => ok(), { once: true }); link.addEventListener("error", () => ok(), { once: true }); });
}

function scriptPronto(): Promise<void> {
  if (window.montaCadeiras) return Promise.resolve();
  const script = anexa("lp-cadeiras-js", () => Object.assign(document.createElement("script"), { src: `${BASE}js/cadeiras.js?v=${LP_VERSAO}` }));
  return new Promise((ok) => script.addEventListener("load", () => ok(), { once: true }));
}

/** As cadeiras começam a baixar já, sem esperar o JS da LP chegar. Endereço igual ao que js/palco.js pede (?v=). */
function adiantaCadeiras() {
  const tipo = window.innerWidth < 860 ? "p" : "g";
  for (const nome of ["voider", "aero"])
    anexa(`lp-cadeiras-${nome}`, () => Object.assign(document.createElement("link"), { rel: "preload", as: "fetch", crossOrigin: "anonymous", href: `${BASE}3d/${nome}.${tipo}.glb?v=${LP_VERSAO}` }));
}

/**
 * O convite do chat ("Olá! Como podemos ajudar?") abre em cima dos botões de compra. Nesta página fica só o botão
 * redondo. O chat carrega depois e vive em shadow DOM, por isso a espera e o estilo colocado lá dentro.
 */
function calaConviteDoChat(): () => void {
  const estilo = document.createElement("style");
  estilo.textContent = ".convite{display:none!important}";
  const tenta = () => {
    const dentro = document.querySelector('[data-autofluxos="chat"]')?.shadowRoot;
    if (dentro) dentro.appendChild(estilo);
    return !!dentro;
  };
  const espera = new MutationObserver(() => { if (tenta()) espera.disconnect(); });
  if (!tenta()) espera.observe(document.body, { childList: true });
  return () => { espera.disconnect(); estilo.remove(); };
}

export function VoiderAeroPage() {
  const raiz = useRef<HTMLDivElement>(null);
  const vazio = useRef<HTMLDivElement>(null);
  const [pronto, setPronto] = useState(false);

  useEffect(calaConviteDoChat, []);

  useEffect(() => {
    let desmonta: (() => void) | undefined, vivo = true;
    anexa("lp-cadeiras-fontes", () => Object.assign(document.createElement("link"), { rel: "stylesheet", href: FONTES }));
    adiantaCadeiras();
    Promise.all([folhaPronta(), scriptPronto()]).then(() => {
      if (!vivo || !raiz.current || !window.montaCadeiras) return;
      desmonta = window.montaCadeiras(raiz.current, { base: BASE, v: LP_VERSAO, vazio: vazio.current?.querySelector<HTMLElement>(".vazio") ?? null });
      setPronto(true);
    });
    return () => { vivo = false; desmonta?.(); };
  }, []);

  return (
    <>
      <SEO
        title="Voider e Aero · As novas cadeiras PCYES"
        description="Voider e Aero: as novas cadeiras ergonômicas gamer da PCYES. Conheça as duas e escolha a sua."
        canonicalPath="/voider-aero/"
      />
      {/* No celular o header recolhe para 65px ao rolar e o layout já reserva 52px acima do conteúdo: somam-se 13px. */}
      <div className="bg-black pt-[13px] md:pt-[var(--header-h,181px)]" style={{ minHeight: "100vh" }}>
        <div className="relative" style={{ minHeight: "100vh" }}>
          <div ref={raiz} className="lp-cad loja" />
          {/* O carregando: o anel do buraco negro se fecha e vira o da cena. Gerado por publicar_v3.sh (css/vazio.css + index.html da LP). */}
          <div ref={vazio} dangerouslySetInnerHTML={{ __html: VAZIO }} />
        </div>
      </div>
      {pronto && <Footer />}
    </>
  );
}
