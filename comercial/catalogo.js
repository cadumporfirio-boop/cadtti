(function(root){'use strict';
const categories=[
{id:'essencial',name:'Páginas essenciais',question:'Apresentar o negócio e receber contatos?',description:'Presença digital sem conta de usuário ou transação.',types:[
{id:'landing',name:'Landing page',limit:'Uma página, até 8 seções.',includes:['Apresentação da oferta','Botões de contato e formulário simples']},
{id:'portfolio',name:'Portfólio',limit:'Até 5 páginas e 8 projetos.',includes:['Apresentação profissional','Galeria de projetos e contato']},
{id:'institucional',name:'Site institucional',limit:'Até 5 páginas.',includes:['Empresa, serviços e contato','Formulário simples de contato']},
{id:'catalogo',name:'Catálogo digital',limit:'Até 20 itens cadastrados inicialmente.',includes:['Lista e detalhe dos itens','Contato pelo WhatsApp; sem carrinho']}],
base:['Layout responsivo e identidade do cliente','SEO básico e publicação','Duas rodadas de revisão e orientação'],excludes:'Sem painel de edição, login, agendamento ou pagamento.',upgrade:'Precisa reservar ou solicitar orçamento estruturado? Avalie Sites com funcionalidades.'},
{id:'funcional',name:'Sites com funcionalidades',question:'Realizar uma ação além do contato?',description:'Um fluxo principal com registros e painel simples.',types:[
{id:'agenda',name:'Agendamento',limit:'Uma unidade, um profissional e um serviço; sem pagamento.',includes:['Disponibilidade e reserva de horário','Painel de consulta e cancelamento']},
{id:'orcamento',name:'Solicitação de orçamento',limit:'Um formulário de até 15 campos e um fluxo.',includes:['Envio e armazenamento de solicitações','Painel com consulta e status']},
{id:'pedidos',name:'Pedidos sem pagamento online',limit:'Até 20 itens e um fluxo de pedido.',includes:['Seleção de itens e envio do pedido','Painel de pedidos; sem checkout']}],
base:['Layout responsivo, identidade e até 5 páginas','Login de um administrador e recuperação de acesso','Banco de dados e validação dos campos','Duas rodadas de revisão, testes e orientação'],excludes:'Sem checkout, assinatura, comissões, várias unidades ou perfis de cliente.',upgrade:'Carrinho com pagamento entra em Lojas virtuais. Vários processos conectados entram em Sistemas sob medida.'},
{id:'loja',name:'Lojas virtuais',question:'Vender com carrinho e checkout?',description:'Uma loja com fluxo padrão de venda online.',types:[
{id:'ecommerce',name:'E-commerce',limit:'Uma loja, até 20 produtos iniciais, um gateway e uma regra de entrega.',includes:['Catálogo, produto e carrinho','Checkout com um provedor','Confirmação pelo retorno do provedor','Painel de produtos e pedidos']}],
base:['Layout responsivo, identidade e até 5 páginas institucionais','Uma moeda, um idioma e venda avulsa','Login de um administrador','Duas rodadas de revisão, testes do pagamento e orientação'],excludes:'Sem marketplace, assinatura, ERP, comissões ou regras fiscais personalizadas.',upgrade:'Assinatura, múltiplos vendedores ou integração que muda a operação exige Sistemas sob medida.'},
{id:'sobmedida',name:'Sistemas sob medida',question:'Conectar processos ou criar regras próprias?',description:'Levantamento e proposta por módulos; sem personalização ilimitada.',types:[
{id:'gestao',name:'Gestão / CRM',limit:'Módulos, usuários e regras definidos no levantamento.',includes:['Mapeamento do processo','Proposta da primeira versão por etapas']},
{id:'portal',name:'Portal / plataforma SaaS',limit:'Perfis, empresas e cobrança definidos no levantamento.',includes:['Mapeamento de jornadas e permissões','Proposta da primeira versão por etapas']},
{id:'automacao',name:'Automação / integração',limit:'Origens, destinos, eventos e limites definidos no levantamento.',includes:['Mapeamento de fluxo e dependências','Proposta de execução e acompanhamento']}],
base:['Levantamento e escopo documentado','Planejamento de testes e entregas','Orçamento aprovado pelos dois sócios'],excludes:'O pacote precifica apenas a descoberta. Desenvolvimento e funcionalidades serão orçados depois.',upgrade:'Não fechar desenvolvimento ou prazo na primeira conversa. Escopo personalizado também tem limites.'}
];
const extras=[
{id:'pagina',name:'Página extra',scope:'Uma página com até 5 seções, no mesmo layout.',allowed:['essencial','funcional','loja']},
{id:'itens',name:'Cadastro de 10 itens extras',scope:'Textos, preços e imagens fornecidos pelo cliente.',allowed:['catalogo','pedidos','loja']},
{id:'cms',name:'Painel de conteúdo',scope:'Textos e imagens das páginas contratadas; um administrador.',allowed:['essencial']},
{id:'profissional',name:'Profissional extra na agenda',scope:'Mesmas regras, sem comissão ou nova unidade.',allowed:['agenda']},
{id:'frete',name:'Integração padrão de frete',scope:'Um serviço compatível; sem logística própria.',allowed:['loja']},
{id:'cupom',name:'Cupom de desconto',scope:'Desconto fixo ou percentual; sem fidelidade ou cashback.',allowed:['loja']}
];
function quote(typeId,quantities,prices){
if(Object.values(quantities).some(q=>!Number.isInteger(Number(q))||Number(q)<0||Number(q)>100))return {error:'Use quantidades inteiras entre 0 e 100.'};
const category=categories.find(c=>c.types.some(t=>t.id===typeId));if(!category)return {error:'Escolha um tipo de projeto.'};
const type=category.types.find(t=>t.id===typeId),selected=extras.filter(e=>(quantities[e.id]||0)>0);
if(selected.some(e=>!e.allowed.includes(category.id)&&!e.allowed.includes(type.id)))return {error:'Adicional incompatível com este pacote.'};
const lines=[{id:type.id,name:category.id==='sobmedida'?'Etapa de descoberta':type.name,quantity:1},...selected.map(e=>({id:e.id,name:e.name,quantity:Number(quantities[e.id])}))];
if(lines.some(l=>!Number.isInteger(l.quantity)||l.quantity<1||l.quantity>100))return {error:'Use quantidades inteiras entre 1 e 100.'};
const missing=lines.filter(l=>prices[l.id]===''||prices[l.id]===undefined||!Number.isFinite(Number(prices[l.id]))||Number(prices[l.id])<=0);
return {category,type,lines:lines.map(l=>({...l,unit:Number(prices[l.id])||0})),missing:missing.map(l=>l.name),total:missing.length?null:lines.reduce((s,l)=>s+Number(prices[l.id])*l.quantity,0)};
}
const api={categories,extras,quote};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CadenttiCommercial=api;
})(typeof globalThis!=='undefined'?globalThis:this);
