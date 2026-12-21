import { LegalPageLayout } from "./LegalPageLayout";

/* Espelha a CMS page "regras-de-cupom" (id 39) do Magento de produção.
   Mudou lá, muda aqui: magento/pcyes/producao/cms/regras-de-cupom.html */
const sections = [
  {
    id: "como-usar",
    heading: "Como usar um cupom",
    body: [
      "No carrinho ou no checkout, clique em Tenho um cupom, digite o código e clique em Aplicar. Não faz diferença usar letras maiúsculas ou minúsculas.",
      "Se o cupom for aceito, o desconto aparece no resumo do pedido antes da finalização. Confira o valor antes de clicar em Finalizar Pedido: o desconto que vale é o que aparece no resumo.",
      "Só é possível usar um cupom por pedido. Para usar outro, remova o que está aplicado.",
    ],
  },
  {
    id: "onde-nao-vale",
    heading: "Produtos que não participam",
    body: [
      "Nenhum cupom de desconto vale para os produtos abaixo, inclusive quando vendidos dentro do Monte seu PC:",
      "- Placas de vídeo",
      "- Placas-mãe",
      "- Memórias RAM",
      "O BEMVINDO10 também não vale para:",
      "- Produtos em condição especial ou em campanha promocional",
      "- SSDs e HDs",
      "- Placas de rede",
      "- Cadeira de Massagem Sublime Backrobo (por tempo limitado)",
      "Se o carrinho tiver produtos que participam e produtos que não participam, o desconto é aplicado só nos que participam. Alguns cupons têm restrições a mais, descritas na seção seguinte ou na divulgação do cupom.",
    ],
  },
  {
    id: "cupons",
    heading: "Regras de cada tipo de cupom",
    body: [
      "- BEMVINDO10: 10% de desconto, só na primeira compra no site, uma vez por CPF. Não vale para produtos em condição especial ou campanha promocional, nem para os demais produtos listados na seção anterior.",
      "- Cupons de parceiros e criadores de conteúdo: desconto informado na divulgação. Podem ser usados mais de uma vez. Alguns não valem para monitores.",
      "- Cupons promocionais e de uso único: desconto, prazo e limite de usos informados na divulgação. Os de uso único valem uma vez por cliente.",
      "Quando houver diferença entre esta página e as condições divulgadas para um cupom específico, valem as condições do cupom.",
    ],
  },
  {
    id: "calculo",
    heading: "Como o desconto é calculado",
    body: [
      "- O percentual do cupom é calculado sobre o valor dos produtos que participam, como aparecem no carrinho.",
      "- O frete não recebe desconto de cupom.",
      "- Descontos por forma de pagamento, como o do Pix, seguem regras próprias e são mostrados no checkout.",
      "- O cupom não gera troco, saldo ou crédito para compras futuras, e não pode ser trocado por dinheiro.",
    ],
  },
  {
    id: "validade",
    heading: "Validade e encerramento",
    body: [
      "Cada cupom vale pelo prazo e pela quantidade de usos informados na divulgação. Quando não há prazo divulgado, o cupom vale até ser encerrado pela PCYES, o que pode acontecer a qualquer momento, sem aviso prévio. O encerramento não afeta pedidos já finalizados.",
    ],
  },
  {
    id: "cancelamento",
    heading: "Cancelamento, troca e devolução",
    body: [
      "- Em caso de devolução ou de exercício do direito de arrependimento, o valor restituído é o valor efetivamente pago, já com o desconto do cupom.",
      "- Se só parte dos produtos do pedido for devolvida, o desconto é considerado proporcionalmente em cada item.",
      "- Na troca de um produto, o novo item segue as condições do pedido original.",
      "Mais detalhes na Política de Garantia, Trocas e Devoluções.",
    ],
  },
  {
    id: "uso-indevido",
    heading: "Uso indevido",
    body: [
      "A PCYES pode cancelar pedidos em que o cupom foi usado de forma indevida ou em desacordo com estas regras, como contas criadas só para repetir um cupom de primeira compra (o BEMVINDO10 vale uma vez por CPF) ou o uso de cupons obtidos de forma irregular. Nesses casos, o valor pago é devolvido integralmente.",
    ],
  },
  {
    id: "duvidas",
    heading: "Dúvidas",
    body: [
      "Se o seu cupom não funcionou ou se você tiver qualquer dúvida, fale com a gente pelo e-mail contato@pcyes.com.br, pelo telefone (44) 2101-1400 ou pela página Fale Conosco.",
      "Estas regras podem ser atualizadas a qualquer momento. A versão publicada nesta página é a que vale.",
    ],
  },
];

export function CouponRulesPage() {
  return (
    <LegalPageLayout
      badge="CUPONS"
      title="Regras de Cupom"
      updatedAt="21 de dezembro de 2026"
      intro="Aqui estão as condições para usar cupons de desconto no site da PCYES. Elas complementam os nossos Termos de Uso e valem para todos os cupons, junto com as condições divulgadas em cada um."
      sections={sections}
    />
  );
}
