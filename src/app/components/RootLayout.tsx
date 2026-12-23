import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router";
import { CartProvider } from "./CartContext";
import { CheckoutPrefsProvider } from "./CheckoutPrefsContext";
import { AuthProvider } from "./AuthContext";
import { FavoritesProvider } from "./FavoritesContext";
import { CartDrawer } from "./CartDrawer";
import { AuthModal } from "./AuthModal";
import { WelcomePopup } from "./WelcomePopup";
import { CookieConsent } from "./CookieConsent";
import { Navbar } from "./Navbar";
import { AnnouncementBar } from "./AnnouncementBar";
import { ThemeProvider } from "./ThemeProvider";
import { VLibras } from "./VLibras";
import { CartAnnouncer } from "./CartAnnouncer";

export function RootLayout() {
  const { pathname } = useLocation();

  const showAnnouncement =
    pathname !== "/checkout" && pathname !== "/carrinho" && pathname !== "/monte-seu-pc" &&
    !pathname.startsWith("/voider-aero");   // página de lançamento, destino de anúncio: sem outra campanha por cima
  /* O checkout traz o próprio cabeçalho (CheckoutHeader). */
  const showNavbar = pathname !== "/monte-seu-pc" && pathname !== "/checkout";

  /* Página nova começa no topo. Em /voider-aero a página já vem viva no HTML (vite.voider-aero.ts): quando a loja
     monta, a pessoa pode estar no meio dela, e voltar ao topo seria um tranco. */
  const chegando = useRef(true);
  useEffect(() => {
    const jaRolando = chegando.current && pathname.startsWith("/voider-aero");
    chegando.current = false;
    if (!jaRolando) window.scrollTo(0, 0);
  }, [pathname]);

  /* `--announce-h` nasce em 40px no tema e é a AnnouncementBar que a mantém
     atualizada. Nas rotas onde a faixa não é renderizada ninguém zera a
     variável: num acesso direto a /carrinho ela continua em 40px, a navbar
     (que se posiciona por ela) desce 40px sem motivo e o conteúdo da página
     passa por baixo do cabeçalho. Quem decide se a faixa existe é este
     layout, então é aqui que a altura zera. */
  useEffect(() => {
    if (!showAnnouncement) {
      document.documentElement.style.setProperty("--announce-h", "0px");
    }
  }, [showAnnouncement]);

  return (
    <ThemeProvider>
      <AuthProvider>
        <FavoritesProvider>
          <CartProvider>
            <CheckoutPrefsProvider>
              <div className="min-h-dvh bg-background text-foreground overflow-x-clip transition-colors duration-300">
                {/* WCAG 2.4.1 Bypass Blocks — first focusable element jumps to main content. */}
                <a
                  href="#main-content"
                  className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-ink-strong focus:shadow-lg focus:outline-none"
                >
                  Pular para o conteúdo principal
                </a>
                {showAnnouncement && <AnnouncementBar />}
                {showNavbar && <Navbar />}
                {/* No celular a busca ganhou linha própria sob o logo (52px). As
                    páginas reservam no topo só a altura da linha do logo, então
                    o acréscimo entra aqui, uma vez, em vez de em cada página.
                    Do md pra cima o respiro das páginas já cobre. */}
                {showNavbar && <div aria-hidden="true" className="h-[52px] md:hidden" />}
                <div data-page-light-scope className="contents">
                  <CartDrawer />
                  <AuthModal />
                  <WelcomePopup />
                  <CookieConsent />
                  {/* O aviso de cookies é `fixed bottom-0`: sem reservar a altura
                      dele, o rodapé da página e o fim do card de compra ficam
                      permanentemente escondidos embaixo. Aceito ou recusado,
                      `--cookie-h` volta a 0px. */}
                  <main
                    id="main-content"
                    tabIndex={-1}
                    className="outline-none"
                    style={{ paddingBottom: "var(--cookie-h, 0px)" }}
                  >
                    <Outlet />
                  </main>
                </div>
                <CartAnnouncer />
                <VLibras />
              </div>
            </CheckoutPrefsProvider>
          </CartProvider>
        </FavoritesProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
