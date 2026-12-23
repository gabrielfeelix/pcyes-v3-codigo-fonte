import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Footer } from "../Footer";
import { SEO } from "../SEO";
import CORPO from "./voider-aero/corpo.html?raw";
import ESTILO from "./voider-aero/estilo.css?raw";

/**
 * Lançamento das cadeiras Voider e Aero — página DA LOJA (rota /voider-aero), com o header e o footer da v3.
 * Destino do anúncio pago: os links de compra levam os parâmetros de campanha para o pcyes.com.br.
 *
 * O filme 3D (Three.js) é preso à rolagem e ocupa a tela abaixo do header. Fonte: ux/empresas/pcyes/lp-cadeiras;
 * publicar com marcas/pcyes/projetos/lp-cadeiras-voider-aero/publicar_v3.sh (gera public/lp/cadeiras/ e ./voider-aero/, e troca a versão).
 * O CSS é escopado em .lp-cad.
 *
 * Ordem de chegada: 1) o HTML da rota já traz a abertura com uma foto da cena (vite.voider-aero.ts, #lp-casca);
 * 2) esta página monta no mesmo lugar e retira a casca; a história inteira já anda em fotos da cena; 3) o 3D chega por trás e assume.
 */
const BASE = "/lp/cadeiras/";
const LP_VERSAO = "1798032718";
const FONTES = "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap";

const MARCACAO = { __html: CORPO };

declare global {
  interface Window {
    montaCadeiras?: (raiz: HTMLElement, opt: { base: string; v: string }) => () => void;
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
  const [pronto, setPronto] = useState(false);

  useEffect(calaConviteDoChat, []);

  // a foto da casca muda de lugar em vez de ser criada de novo: não pisca nem repete a entrada
  useLayoutEffect(() => {
    const casca = document.getElementById("lp-casca");
    const foto = casca?.querySelector(".vazio");
    const novo = raiz.current?.querySelector(".vazio");
    if (foto && novo) { foto.classList.add("ja"); if (foto.classList.contains("posto")) foto.classList.add("visto"); novo.replaceWith(foto); }
    casca?.remove();
  }, []);

  useEffect(() => {
    let desmonta: (() => void) | undefined, vivo = true;
    anexa("lp-cadeiras-fontes", () => Object.assign(document.createElement("link"), { rel: "stylesheet", href: FONTES }));
    adiantaCadeiras();
    scriptPronto().then(() => {
      if (!vivo || !raiz.current || !window.montaCadeiras) return;
      desmonta = window.montaCadeiras(raiz.current, { base: BASE, v: LP_VERSAO });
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
        <div ref={raiz} className="lp-cad loja" dangerouslySetInnerHTML={MARCACAO} />
      </div>
      {pronto && <Footer />}
    </>
  );
}
