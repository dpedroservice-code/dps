# D.PEDRO SOLUÇÕES — Plataforma Web 1.0

Plataforma empresarial estática em HTML, CSS e JavaScript, publicada no Netlify a partir da branch `main`.

## Estrutura funcional
- `index.html`: página principal e navegação da plataforma.
- `assets/css/`: estilos globais e da página inicial.
- `assets/js/products.js`: catálogo inicial e armazenamento local legado.
- `assets/js/cart.js`: carrinho e pedidos encaminhados por WhatsApp/e-mail.
- `assets/js/admin.js`: painel administrativo.
- `assets/js/catalog-import.js`: pré-importação de CSV, Excel e PDF com revisão humana.
- `assets/data/fornecedores/`: dados técnicos normalizados recebidos de fornecedores.
- `netlify/functions/admin-auth.js`: autenticação administrativa por token.
- `sw.js` e `manifest.webmanifest.json`: PWA e funcionamento offline básico.
- `netlify.toml`: configuração de publicação e cabeçalhos Netlify.

## Configuração obrigatória no Netlify
Criar em Site configuration → Environment variables:
- `DPEDRO_ADMIN_PASSWORD`: palavra-passe administrativa escolhida pelo responsável.
- `DPEDRO_ADMIN_SECRET`: segredo aleatório com pelo menos 32 caracteres.

Aplicar as variáveis ao contexto Production e ao âmbito Functions; depois executar um novo deploy. Não colocar estes valores no GitHub nem no JavaScript.

## Importação de fornecedores
No painel administrativo, a opção **Importar catálogo** permite pré-visualizar ficheiros CSV, XLSX e PDFs com texto selecionável. PDFs digitalizados exigem OCR e conversão/revisão manual. Os registos importados ficam em rascunho, sem publicação automática.

O catálogo Hanko foi extraído dos dois PDFs recebidos por e-mail em 14-12-2026. Os modelos e especificações técnicas estão em `assets/data/fornecedores/hanko-solar.json`. Os PDFs não incluem preços, stock disponível, MOQ nem cotação de transporte; por isso todos os modelos estão sem preço e com stock zero até resposta formal do fornecedor.

## Limitações técnicas que exigem fase seguinte
A versão atual ainda utiliza `localStorage` para catálogo, carrinho e pedidos. Isso significa que alterações feitas num navegador não são uma base de dados partilhada entre clientes, dispositivos e administradores. Antes de operar como loja multiutilizador, ligar catálogo, stock e pedidos a uma base de dados/API com autenticação e autorização no servidor, registo de auditoria, cópias de segurança e validação de preços.

A autenticação do painel já não usa uma senha fixa no código, mas depende das duas variáveis Netlify acima. A configuração dessas variáveis ainda é uma ação do responsável da conta.

## Versão
Manter a linha de produto **1.0**. As alterações incrementais nesta branch não alteram a designação comercial da versão.
