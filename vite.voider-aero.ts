import fs from 'fs'
import path from 'path'
import type { Plugin } from 'vite'

/**
 * HTML próprio para /voider-aero, o destino do anúncio pago.
 *
 * Sem ele, o rewrite da Vercel entrega o HTML da home: título e prévia de compartilhamento da home, o banner da home
 * na frente da fila de download, e tela vazia até o JS da loja inteira chegar. Aqui a página inteira já vem no HTML, numa
 * casca (#lp-casca), e se liga sozinha com cadeiras.js: dá para rolar o filme todo antes de a loja chegar. Quando a loja
 * monta, a VoiderAeroPage leva esse mesmo elemento, vivo e no mesmo ponto da rolagem, para dentro do layout dela.
 *
 * cabecalho.html é uma cópia do header da loja; se a Navbar mudar, refazer com lp-cadeiras-voider-aero/captura_cabecalho.cjs.
 * corpo.html e estilo.css são gerados por marcas/pcyes/projetos/lp-cadeiras-voider-aero/publicar_v3.sh.
 */
const PASTA = 'src/app/components/pages/voider-aero'
const TITULO = 'Voider e Aero: as novas cadeiras gamer PCYES | PCYES'
const DESCRICAO = 'O conforto em outra dimensão. Voider e Aero: as novas cadeiras gamer PCYES apoiam onde importa e se ajustam do seu jeito.'
const URL_PAGINA = 'https://www.pcyes.com.br/voider-aero/'

export function voiderAeroHtml(outDir: string): Plugin {
  let pedaco = ''
  return {
    name: 'voider-aero-html',
    apply: 'build',
    generateBundle(_, bundle) {
      for (const f of Object.values(bundle))
        if (f.type === 'chunk' && f.facadeModuleId?.endsWith('/VoiderAeroPage.tsx')) pedaco = f.fileName
    },
    closeBundle() {
      const raiz = path.resolve(__dirname, outDir), modelo = path.join(raiz, 'index.html')
      if (!fs.existsSync(modelo)) return
      const le = (p: string) => fs.readFileSync(path.resolve(__dirname, PASTA, p), 'utf8')
      const corpo = le('corpo.html'), versao = le('../VoiderAeroPage.tsx').match(/LP_VERSAO = "(\d+)"/)![1]
      // o header da loja, igual ao que a Navbar monta depois; o shadow DOM impede que o CSS dele e o da página se misturem
      const cabeca = `<div id="lp-cabeca" inert><template shadowrootmode="open">${le('cabecalho.html').trim()}</template></div>`
      const estilo = `#lp-casca{position:absolute;z-index:40;inset:0 0 auto;background:#000;padding-top:65px}@media(min-width:768px){#lp-casca{--header-h:161px;padding-top:161px}}@media(min-width:1024px){#lp-casca{--header-h:141px;padding-top:141px}}`
      const liga = `var e=document.querySelector('#lp-casca .lp-cad');if(e)window.fimCadeiras=montaCadeiras(e,{base:'/lp/cadeiras/',v:'${versao}'})`
      const casca = `<div id="lp-casca">${cabeca}<style>${estilo}</style><style>${le('estilo.css')}</style><div class="lp-cad loja">${corpo.trim()}</div></div><script id="lp-cadeiras-js" async src="/lp/cadeiras/js/cadeiras.js?v=${versao}" onload="${liga}"></script>`
      // re sempre com dois grupos: o que fica antes e o que fica depois do valor
      const troca = (h: string, re: RegExp, v: string) => { if (!re.test(h)) throw new Error(`[voider-aero] index.html mudou: ${re}`); return h.replace(re, (_m: string, a: string, b: string) => a + v + b) }

      let html = fs.readFileSync(modelo, 'utf8')
      html = troca(html, /(<title>)[^<]*(<\/title>)/, TITULO)
      for (const re of [/(<meta name="description" content=")[^"]*(")/, /(<meta property="og:description" content=")[^"]*(")/]) html = troca(html, re, DESCRICAO)
      html = troca(html, /(<meta property="og:title" content=")[^"]*(")/, TITULO)
      html = troca(html, /(<link rel="canonical" href=")[^"]*(")/, URL_PAGINA)
      html = troca(html, /(<meta property="og:url" content=")[^"]*(")/, URL_PAGINA)
      html = html.replace(/<div id="seo-prerender"[\s\S]*?<\/div>/, '')   // o texto da home não vale aqui; a casca já traz o desta página
      const imagem = (t: string, media: string) => `<link rel="preload" as="image" href="/lp/cadeiras/img/hero.${t}.webp?v=${versao}" media="${media}" fetchpriority="high" />`
      const cena = (i: number, t: string, media: string) => `<link rel="preload" as="image" href="/lp/cadeiras/img/cena/${i}.${t}.webp?v=${versao}" media="${media}" />`
      const cel = '(max-width: 859px)', note = '(min-width: 860px)'
      // na fila: a foto da abertura, cadeiras.js, as próximas fotos da cena; o filme é pedido por cadeiras.js
      const logo = le('cabecalho.html').match(/<img[^>]*src="([^"]+)"[^>]*alt="PCYES"/)
      if (!logo) throw new Error('[voider-aero] cabecalho.html sem o logo')
      html = troca(html, /()<link rel="preload" as="image" href="[^"]*banner-1\.webp"[^>]*>()/, imagem('p', cel) + imagem('g', note) + `<link rel="preload" as="image" href="${logo[1]}" fetchpriority="high" />`)
      html = troca(html, /()(<\/head>)/, `${pedaco ? `<link rel="modulepreload" crossorigin href="/${pedaco}">` : ''}<link rel="preload" as="script" href="/lp/cadeiras/js/cadeiras.js?v=${versao}" fetchpriority="high" />${[1, 2].map((i) => cena(i, 'p', cel) + cena(i, 'g', note)).join('')}`)
      html = troca(html, /()(<div id="root">)/, casca)
      const dir = path.join(raiz, 'voider-aero'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html)
      console.log(`[voider-aero] HTML próprio com a abertura pronta (${Math.round(html.length / 1024)} KB)`)
    },
  }
}
