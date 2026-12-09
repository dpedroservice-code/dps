# Painel Administrativo Central — D.PEDRO SOLUÇÕES LDA

## Objetivo
Um único painel para visão global da empresa, com módulos de departamentos, serviços, produtos, pedidos, clientes, stock, orçamentos, equipa, integrações e relatórios.

## Arquitetura proposta
- O repositório `dpedroservice-code/dps` é a origem do website principal `https://dpedrosolucoeslda.netlify.app/`, incluindo homepage, loja, catálogo e painel central.
- O repositório `dpedroservice-code/dpedrosolucoes` é um website institucional separado e não é a origem do deploy de produção deste site.
- O painel central e o catálogo completo devem ser mantidos no repositório DPS, sem duplicar a fonte de verdade.
- Kanawa Soft ERP mantém as responsabilidades de ERP, stock/documentos e processos financeiros/fiscais que a API suportar.
- O painel não deve duplicar funções fiscais/contabilísticas do ERP.

## Estado desta entrega
A página admin-central.html é uma interface inicial de consulta. Carrega os catálogos JSON publicados e apresenta a estrutura de gestão. Não executa operações de escrita nem acede a dados privados.

## Bloqueios obrigatórios antes de ativar gestão real
1. Remover autenticação baseada em palavra-passe embutida em JavaScript e flags de localStorage.
2. Implementar autenticação administrativa com fornecedor suportado e controlo de sessão.
3. Implementar autorização no servidor (claims/roles verificados no backend); não confiar em campos de perfil que o próprio utilizador possa editar.
4. Configurar e testar regras Firestore/Supabase para negar acesso por omissão e limitar dados por empresa e papel.
5. Criar API/backend para CRUD de produtos, serviços, encomendas, clientes, stock, orçamentos e equipa.
6. Guardar chaves e segredos apenas em ambiente servidor/gestor de segredos.
7. Registar auditoria das ações administrativas.
8. Definir a fonte de verdade de cada entidade e o contrato real da API Kanawa Soft antes de sincronizar.

## Papéis propostos
- Proprietário / Administrador: acesso total autorizado.
- Comercial: clientes, leads, orçamentos e pedidos.
- Catálogo: produtos, categorias, imagens e preços.
- Operações técnicas: ordens de serviço, projetos e tarefas.
- Compras / Logística: fornecedores, compras e movimentos de stock.
- Financeiro: processos financeiros autorizados e integração ERP.
- Marketing: conteúdos e campanhas sem acesso a dados financeiros sensíveis.

Os papéis acima são uma proposta de organização, não utilizadores ou permissões já criados.

## Regras de integridade
- Não inventar stock, preço, garantia, certificação, parceiro oficial ou disponibilidade.
- Famílias novas permanecem sob consulta até validação comercial.
- Não enviar segredos para o browser.
- Não ativar ações administrativas antes dos testes de autenticação, autorização e regras de base de dados.
- Não integrar por suposição: validar endpoints, autenticação, payloads e respostas reais do Kanawa Soft.
