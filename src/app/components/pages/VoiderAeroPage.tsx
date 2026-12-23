import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Footer } from "../Footer";
import { SEO } from "../SEO";
import CORPO from "./voider-aero/corpo.html?raw";
import ESTILO from "./voider-aero/estilo.css?raw";

/**
 * Lançamento das cadeiras Voider e Aero — página DA LOJA (rota /voider-aero), com o header e o footer da v3.
 * Destino do anúncio pago: os links de compra levam os parâmetros de campanha para o pcyes.com.br.
 *
 * O filme da cena é preso à rolagem e ocupa a tela abaixo do header. Fonte: ux/empresas/pcyes/lp-cadeiras;
 * publicar com marcas/pcyes/projetos/lp-cadeiras-voider-aero/publicar_v3.sh (gera public/lp/cadeiras/ e ./voider-aero/, e troca a versão).
 * O CSS é escopado em .lp-cad.
 *
 * Quem chega direto na rota já recebe a página viva no HTML (vite.voider-aero.ts, #lp-casca) e pode estar no meio dela quando
 * a loja monta: o elemento é levado como está para dentro do layout. Quem vem navegando pela loja, monta aqui.
 */
const BASE = "/lp/cadeiras/";
const LP_VERSAO = "1798035847";
const FONTES = "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap";

declare global {
  interface Window {
    montaCadeiras?: (raiz: HTMLElement, opt: { base: string; v: string }) => () => void;
    /** a página já ligada pela casca: desliga tudo */
    fimCadeiras?: () => void;
  }
}

function anexa<T extends HTMLElement>(id: string, cria: () => T): T {
  const ja = document.getElementById(id) as T | null;
  if (ja) return ja;
  const el = cria(); el.id = id; document.head.appendChild(el); return el;
}

function scriptPronto(): Promise<void> {
  if (window.montaCadeiras) return Promise.resolve();
  const script = anexa("lp-cadeiras-js", () => Object.assign(document.createElement("script"), { src: `${BASE}js/cadeiras.js?v=${LP_VERSAO}` }));
  return new Promise((ok) => script.addEventListener("load", () => ok(), { once: true }));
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
  const lugar = useRef<HTMLDivElement>(null);
  const [pronto, setPronto] = useState(false);

  useEffect(calaConviteDoChat, []);

  useLayoutEffect(() => {
    const casca = document.getElementById("lp-casca"), html = document.documentElement, y = window.scrollY;
    let lp = casca?.querySelector<HTMLElement>(".lp-cad");
    if (casca && lp) {
      // a altura do header da casca vale até a Navbar medir a dela: sem isso a página pularia por um quadro
      const h = getComputedStyle(casca).getPropertyValue("--header-h");
      if (h && !html.style.getPropertyValue("--header-h")) html.style.setProperty("--header-h", h);
    } else {
      lp = Object.assign(document.createElement("div"), { className: "lp-cad loja", innerHTML: CORPO });
    }
    lugar.current!.replaceChildren(lp);
    casca?.remove();
    if (window.scrollY !== y) window.scrollTo({ top: y, behavior: "instant" });
  }, []);

  useEffect(() => {
    let desmonta: (() => void) | undefined, vivo = true;
    anexa("lp-cadeiras-fontes", () => Object.assign(document.createElement("link"), { rel: "stylesheet", href: FONTES }));
    if (window.fimCadeiras) {
      desmonta = window.fimCadeiras; window.fimCadeiras = undefined; setPronto(true);
    } else scriptPronto().then(() => {
      const lp = lugar.current?.querySelector<HTMLElement>(".lp-cad");
      if (!vivo || !lp || !window.montaCadeiras) return;
      desmonta = window.montaCadeiras(lp, { base: BASE, v: LP_VERSAO });
      setPronto(true);
    });
    return () => { vivo = false; desmonta?.(); };
  }, []);

  return (
    <>
      <SEO
        title="Voider e Aero: as novas cadeiras gamer PCYES"
        description="O conforto em outra dimensão. Voider e Aero: as novas cadeiras gamer PCYES apoiam onde importa e se ajustam do seu jeito."
        canonicalPath="/voider-aero/"
      />
      {/* No celular o header recolhe para 65px ao rolar e o layout já reserva 52px acima do conteúdo: somam-se 13px. */}
      <div className="bg-black pt-[13px] md:pt-[var(--header-h,181px)]" style={{ minHeight: "100vh" }}>
        <style>{ESTILO}</style>
        <div ref={lugar} />
      </div>
      {pronto && <Footer />}
    </>
  );
}
