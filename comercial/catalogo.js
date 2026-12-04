(function(root){'use strict';
const features={responsive:'Layout para computador e celular',contact:'Contato e chamadas para ação',form:'Formulário de contato',cms:'Painel de conteúdo',login:'Login e recuperação de acesso',cart:'Carrinho de compras',checkout:'Checkout com um provedor de pagamento',orders:'Painel de pedidos',roles:'Perfis e permissões',reports:'Relatórios e exportação',notify:'Notificações por e-mail'};
const categories=[
{id:'presenca',name:'Sites e presença digital',question:'Apresentar uma marca, conteúdo ou trabalho.',base:['responsive','contact'],types:[
{id:'landing',name:'Landing page',limit:'Uma página, até 8 seções e um formulário.',structure:['Apresentação da oferta','Benefícios, prova fornecida pelo cliente e contato'],features:['form']},
{id:'institucional',name:'Site institucional',limit:'Até 5 páginas e um formulário.',structure:['Início, empresa, serviços, apresentação de trabalhos e contato'],features:['form']},
{id:'portfolio',name:'Portfólio',limit:'Até 5 páginas e 8 projetos iniciais.',structure:['Apresentação profissional','Galeria, detalhe de projeto e contato'],features:[]},
{id:'blog',name:'Blog',limit:'Até 5 páginas fixas e 10 artigos iniciais.',structure:['Listagem, categorias e página do artigo','Edição de artigos por um administrador'],features:['cms']},
{id:'portal',name:'Portal de conteúdo',limit:'Até 5 seções editoriais e 20 publicações iniciais.',structure:['Página inicial, seções, busca e publicações','Conteúdo público; sem assinatura ou área de membros'],features:['cms']},
{id:'catalogo',name:'Catálogo digital',limit:'Até 20 itens iniciais, sem venda online.',structure:['Listagem, detalhe e contato sobre o item'],features:[]}],
standard:['Identidade visual fornecida pelo cliente aplicada','SEO básico, publicação e duas rodadas de revisão'],boundary:'Conta para visitantes, pagamento e edição de conteúdo não são presumidos. Confira os recursos de cada tipo.'},
{id:'comercio',name:'Comércio eletrônico',question:'Vender produtos ou serviços pela internet.',base:['responsive','contact','cart','checkout','orders'],types:[
{id:'ecommerce',name:'Loja virtual',limit:'Uma loja, 20 produtos iniciais, um gateway e uma regra de entrega.',structure:['Vitrine, busca, produto, carrinho e compra','Venda avulsa, uma moeda e um idioma'],features:[]},
{id:'digital',name:'Venda de produtos digitais',limit:'Até 10 produtos digitais, um provedor e um fluxo de entrega.',structure:['Vitrine e compra avulsa','Acesso aos arquivos comprados, sem plataforma de cursos'],features:['login']}],
standard:['Painel administrativo da loja','Teste de confirmação do pagamento e duas rodadas de revisão'],boundary:'Marketplace, assinatura, ERP, comissão e emissão fiscal não estão incluídos; exigem levantamento.'},
{id:'sistemas',name:'Sistemas web sob medida',question:'Organizar uma operação ou disponibilizar um serviço.',base:['responsive','login'],types:[
{id:'crm',name:'CRM comercial',limit:'Um funil, até 6 etapas e um perfil operacional.',structure:['Clientes, oportunidades, responsáveis e histórico'],features:[]},
{id:'gestao',name:'Sistema de gestão',limit:'Uma operação com até 3 módulos de cadastro e consulta.',structure:['Registros, pesquisa e fluxos definidos no levantamento'],features:[]},
{id:'agenda',name:'Sistema de agendamento',limit:'Uma unidade, um profissional e um serviço.',structure:['Disponibilidade, reserva e cancelamento','Sem pagamento e sem comissão'],features:[]},
{id:'cliente',name:'Portal do cliente',limit:'Uma área com até 3 tipos de conteúdo ou registro.',structure:['Acesso individual e consulta dos próprios registros'],features:['roles']},
{id:'saas',name:'Plataforma SaaS',limit:'Primeira versão com até 3 fluxos prioritários, definidos no levantamento.',structure:['Jornada, permissões e isolamento de dados definidos antes da proposta','Cobrança recorrente não incluída automaticamente'],features:['roles']}],
standard:['Levantamento, escopo documentado, testes e orientação','Preço e prazo confirmados após avaliação dos dois sócios'],boundary:'Os limites são referências iniciais, não aprovação automática de complexidade. Operação crítica ou regras desconhecidas exigem descoberta antes de fechar.'},
{id:'automacoes',name:'Automações e integrações',question:'Conectar ferramentas ou eliminar uma tarefa repetitiva.',base:[],types:[
{id:'automacao',name:'Automação de processo',limit:'Um gatilho, até 3 ações e um tratamento de falha.',structure:['Mapeamento do processo e registro de execução'],features:[]},
{id:'integracao',name:'Integração entre sistemas',limit:'Dois sistemas, uma entidade e uma direção de envio.',structure:['Conexão por API disponível e tratamento de falha'],features:[]},
{id:'dashboard',name:'Dashboard de indicadores',limit:'Uma fonte organizada e até 6 indicadores.',structure:['Painel de consulta e filtros acordados'],features:['responsive']}],
standard:['Teste do fluxo e orientação operacional'],boundary:'Licenças, mensagens, APIs, saneamento dos dados e novas fontes são separados.'},
{id:'design',name:'Design de produtos digitais',question:'Planejar ou melhorar a experiência antes de desenvolver.',base:[],types:[
{id:'prototipo',name:'Protótipo de interface',limit:'Um fluxo e até 8 telas.',structure:['Mapa do fluxo e protótipo navegável','Sem programação ou banco de dados'],features:[]},
{id:'ux',name:'Revisão de UX/UI',limit:'Um fluxo existente e até 8 telas.',structure:['Análise da navegação, problemas e proposta visual','Sem implementação das mudanças'],features:[]}],
standard:['Apresentação e duas rodadas de revisão'],boundary:'Pesquisa com participantes, identidade de marca e desenvolvimento recebem escopo separado.'},
{id:'continuidade',name:'Manutenção e modernização',question:'Cuidar de algo que já está funcionando.',base:[],types:[
{id:'manutencao',name:'Manutenção mensal',limit:'Um site e até 2 solicitações pequenas de conteúdo por mês.',structure:['Atualização de textos ou imagens e verificação de funcionamento','Sem novas telas, regras ou funcionalidades'],features:[],billing:'mensal'},
{id:'modernizacao',name:'Modernização de sistema',limit:'Uma etapa delimitada após diagnóstico do sistema existente.',structure:['Avaliação técnica e plano da etapa','Migração e mudanças listadas na proposta'],features:[]}],
standard:['Registro das intervenções e condições de atendimento acordadas'],boundary:'Sistemas de terceiros precisam de avaliação de acesso, tecnologia e licenças antes de aceitar.'}
];
const extras=[
{id:'login',feature:'login',name:'Login de usuários',scope:'Cadastro, senha, recuperação e acesso a uma área simples; sem fluxos adicionais.',allowed:['presenca','comercio']},
{id:'cms',feature:'cms',name:'Painel de conteúdo',scope:'Edição de textos e imagens do conteúdo contratado; um administrador.',allowed:['presenca']},
{id:'cart',feature:'cart',name:'Carrinho de compras',scope:'Seleção de itens e envio de pedido; sem pagamento online.',allowed:['presenca','comercio']},
{id:'checkout',feature:'checkout',name:'Checkout online',scope:'Um provedor, confirmação por retorno e um fluxo de compra. Requer carrinho.',requires:['cart'],allowed:['presenca','comercio']},
{id:'pagina',name:'Página extra',scope:'Uma página com até 5 seções, no mesmo layout.',allowed:['presenca','comercio']},
{id:'itens',name:'Cadastro de 10 itens extras',scope:'Conteúdo, preços e imagens entregues pelo cliente.',allowed:['catalogo','ecommerce','digital']},
{id:'profissional',name:'Profissional extra na agenda',scope:'Mesmas regras e unidade; sem comissões.',allowed:['agenda']},
{id:'cupom',name:'Cupom de desconto',scope:'Desconto fixo ou percentual; sem cashback.',allowed:['comercio']},
{id:'frete',name:'Integração padrão de frete',scope:'Um serviço compatível; sem logística própria.',allowed:['ecommerce']},
{id:'reports',feature:'reports',name:'Relatório e exportação',scope:'Uma consulta e uma exportação em CSV.',allowed:['comercio','sistemas','dashboard']},
{id:'notify',feature:'notify',name:'Notificação por e-mail',scope:'Um evento e um modelo de mensagem, além das mensagens transacionais padrão.',allowed:['comercio','sistemas','automacoes']},
{id:'roles',feature:'roles',name:'Perfis e permissões',scope:'Até 2 perfis com matriz de acesso definida.',allowed:['sistemas']}
];
function resolve(typeId){const category=categories.find(c=>c.types.some(t=>t.id===typeId));if(!category)return null;const type=category.types.find(t=>t.id===typeId);return {category,type,covered:new Set([...category.base,...type.features])};}
function availableExtras(typeId){const r=resolve(typeId);return r?extras.filter(e=>(e.allowed.includes(r.category.id)||e.allowed.includes(typeId))&&(!e.feature||!r.covered.has(e.feature))):[];}
function quote(typeId,quantities,prices){
const r=resolve(typeId);if(!r)return {error:'Escolha um tipo de serviço.'};
if(Object.values(quantities).some(q=>!Number.isInteger(Number(q))||Number(q)<0||Number(q)>100))return {error:'Use quantidades inteiras entre 0 e 100.'};
const allowed=availableExtras(typeId),selected=Object.keys(quantities).filter(id=>Number(quantities[id])>0).map(id=>extras.find(e=>e.id===id));
if(selected.some(e=>!e||!allowed.includes(e)))return {error:'Há um adicional incompatível ou já incluído neste serviço.'};
if(selected.some(e=>e.feature&&Number(quantities[e.id])>1))return {error:'Cada recurso adicional pode ser contratado uma vez neste escopo.'};
for(const e of selected){if(e.requires?.some(f=>!r.covered.has(f)&&!selected.some(s=>s.feature===f)))return {error:e.name+' requer carrinho: selecione o adicional ou uma loja virtual.'};}
const lines=[{id:r.type.id,name:r.type.name,quantity:1},...selected.map(e=>({id:e.id,name:e.name,quantity:Number(quantities[e.id])}))];
const missing=lines.filter(l=>prices[l.id]==null||prices[l.id]===''||!Number.isFinite(Number(prices[l.id]))||Number(prices[l.id])<0);
const lineValues=lines.map(l=>({...l,unit:Number(prices[l.id])||0,totalCents:Math.round((Number(prices[l.id])||0)*100)*l.quantity}));
return {...r,lines:lineValues,missing:missing.map(l=>l.id),total:missing.length?null:lineValues.reduce((s,l)=>s+l.totalCents,0)/100};
}
const api={categories,extras,features,resolve,availableExtras,quote};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CadenttiCommercial=api;
})(typeof globalThis!=='undefined'?globalThis:this);
