# Melhorias propostas — catálogo e presença digital

## Estado observado na branch de desenvolvimento

- Catálogo de serviços: 79 serviços organizados em 9 departamentos.
- Catálogo de produtos: 7 categorias operacionais listadas e 7 famílias adicionais sob consulta.
- Catálogo público: lê os ficheiros JSON, mas apresenta cartões apenas com texto.
- Painel central: modo de consulta; operações de escrita continuam desativadas.
- Catálogo operacional legado: `assets/js/products.js` contém registos de produtos com preços e quantidades. Esses valores devem ser confirmados com a direção antes de serem considerados stock ou preços atuais.

## Melhorias recomendadas

### Prioridade 1 — confiança e exatidão comercial
1. Validar artigo a artigo os preços, marcas, modelos e quantidades do catálogo operacional.
2. Identificar claramente artigos disponíveis, sob encomenda e sob consulta.
3. Confirmar a localização comercial publicada nas páginas antes de a manter como endereço de atendimento.
4. Manter marcas e parceiros como referências indicadas pela empresa, sem sugerir certificação, representação oficial ou exclusividade sem documentação.
5. Publicar apenas fotografias próprias ou imagens com licença e origem verificáveis.

### Prioridade 2 — catálogo visual
1. Criar uma imagem individual para cada serviço e família de produto, com nomes de ficheiro estáveis por slug.
2. Guardar imagens de serviços em `assets/catalogo/servicos/` e de produtos em `assets/catalogo/produtos/`.
3. Preparar texto alternativo descritivo em português para acessibilidade e SEO.
4. Usar imagens reais de trabalhos da empresa quando disponíveis; imagens geradas devem ser ilustrativas e não apresentadas como instalações ou clientes reais.
5. Otimizar imagens para WebP/AVIF, tamanhos responsivos e carregamento lazy.

### Prioridade 3 — experiência do cliente
1. Pesquisa por palavra-chave e filtros por departamento/categoria.
2. Botão de pedido de orçamento em cada serviço e família de produto, com mensagem WhatsApp já preenchida com o item escolhido.
3. Formulário de orçamento com nome, contacto, município, descrição e possibilidade de anexar fotografias — sujeito a consentimento e proteção dos dados.
4. Secção de perguntas frequentes sobre visita técnica, orçamento, disponibilidade e área de atendimento.
5. Galeria de projetos reais com autorização para publicação e descrição do trabalho executado.

### Prioridade 4 — operação e administração
1. Definir uma única fonte de verdade para produtos, preços e stock.
2. Só ligar o painel a operações de escrita depois de autenticação, autorização server-side, RLS e testes autenticados.
3. Registar pedidos de orçamento com estado, data, responsável e histórico.
4. Preparar integração com Kanawa Soft ERP apenas após validar API, autenticação, mapeamento e sincronização.
5. Adicionar testes automáticos para validar JSON, imagens em falta, links e acessibilidade.

## Alteração realizada nesta revisão

A secção de métricas não verificadas da página `empresa.html` foi substituída por áreas de atuação, e a promessa de respostas instantâneas do assistente foi retirada. A localização apresentada no cabeçalho não foi alterada, pois precisa de confirmação da empresa.

## Próximos passos

- Confirmar o endereço/localização comercial que deve aparecer no site.
- Validar os dados reais de produtos e preços antes de os publicar.
- Gerar e adicionar as imagens individuais quando a geração de imagens estiver disponível.
- Testar o Deploy Preview em computador e telemóvel antes de qualquer integração na branch `main`.

## Limites de publicação

Esta documentação e as alterações associadas pertencem à branch `feat/dps-catalogo-servicos-organizacao`. Não fazer merge para `main` sem revisão e aprovação.
