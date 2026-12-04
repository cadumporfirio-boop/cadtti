# Catálogo comercial

O catálogo está em comercial/. Categorias, tipos, escopos, recursos incluídos e compatibilidade de adicionais ficam em catalogo.js. Valores são compartilhados no Supabase existente, em tabelas exclusivas da Cadentti; não são snapshots do Ritmo.

## Acesso

Usuários autenticados não recebem acesso comercial automaticamente. cadentti_commercial_members permite os perfis admin e sales. Apenas admin altera preços. Contas existentes podem ser autorizadas pelo proprietário no SQL Editor, inserindo o UUID e o perfil na tabela de membros. Nunca conceder esse INSERT ao navegador.

Novos usuários pré-autorizados podem usar Criar meu acesso. Após confirmação do e-mail, um trigger privado associa somente os e-mails previamente cadastrados em cadentti_private.commercial_invites. A senha nunca é definida ou armazenada pelo catálogo; o formulário envia as credenciais ao Supabase Auth. A confirmação usa a configuração existente do projeto. Após confirmar, voltar ao catálogo para entrar.

## Valores

cadentti_commercial_settings tem uma linha main com valores em centavos inteiros BRL. null ou chave ausente significa a definir; zero é gratuito. O navegador apresenta reais. UPDATE exige versão atual, incrementa a versão e registra autor e data. Conflitos não sobrescrevem alterações de outro administrador.

Nenhum preço antigo do armazenamento local é importado silenciosamente. Rascunhos de orçamento são locais, separados por usuário, sem copiar a tabela de preços. A sessão usa sessionStorage e uma chave exclusiva da Cadentti. Preços ficam em memória e são carregados após autenticação e autorização.

O frontend usa apenas a chave publicável e Supabase JS 2.119.2 local, sob licença MIT. Nunca adicionar service_role, senha ou chave secreta aos arquivos públicos. A tabela de convites não tem acesso pela Data API.

## Regras comerciais

Categorias organizam áreas de serviço, não níveis de preço. O recurso incluído no tipo ou categoria remove o adicional correspondente. O motor de cálculo também rejeita cobrança duplicada, adicional incompatível e checkout sem carrinho. Escopos são referências internas iniciais e precisam ser validados antes da contratação.

Os preços são de implantação, exceto manutenção mensal. Recursos e condições fora do escopo não entram automaticamente na soma. Prazo, materiais, custos externos e manutenção devem constar na proposta.

## Verificação

Executar node --test operations/commercial.test.cjs. commercial-security-tests.sql testa isolamento, leitura comercial, edição administrativa, versão e validação no banco, com rollback. commercial-schema.sql documenta o esquema já aplicado; não deve ser reaplicado.
