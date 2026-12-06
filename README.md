# D.PEDRO SOLUÇÕES LDA — Website principal

Repositório principal do website publicado em https://dpedrosolucoeslda.netlify.app/.

## Conteúdo
- `index.html`: homepage e navegação principal.
- `catalogo-completo.html`: catálogo público de serviços, produtos e parceiros.
- `data/catalogo-servicos.json`: departamentos e catálogo de serviços.
- `data/catalogo-produtos.json`: famílias de produtos, marcas e regras de publicação.
- `admin-central.html`: painel administrativo inicial em modo de consulta.
- `docs/`: organização empresarial, arquitetura do painel e infraestrutura Supabase.
- `supabase/`: exemplo de configuração e migrações documentadas.

## Desenvolvimento
- Produção: branch `main`.
- Alterações desta entrega: `feat/dps-catalogo-servicos-organizacao`.
- Validar o Deploy Preview e os testes antes de integrar na produção.

## Regras comerciais
Não inventar preços, stock, garantias, certificações, prazos, credenciais de parceiros ou disponibilidade. Novas famílias de produtos permanecem sob consulta até validação.


## Catálogo operacional e imagens
- `assets/js/products.js`: a base contém 79 registos distintos; não completar listas repetindo produtos com sufixos artificiais.
- Os registos de produto usam `assets/product-placeholder.svg` enquanto não existir fotografia própria verificada para cada artigo.
- Os ficheiros `assets/1.png` a `assets/9.png` são legados e não devem ser associados automaticamente a artigos sem revisão visual.
- Os preços e stocks que já constam da base são dados existentes do projeto e devem ser confirmados pela equipa antes de qualquer campanha ou encomenda.
