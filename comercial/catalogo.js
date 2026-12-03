(function(root){
  'use strict';
  const catalog=[
    {id:'presenca',title:'Sites e presença digital',short:'Apresente o negócio e facilite o contato.',examples:'Landing pages, sites institucionais, portfólios e catálogos digitais.',includes:['Layout adaptado ao celular','Organização de páginas e conteúdo','Contato e chamadas para ação'],review:'Painel de edição, carrinho, pagamentos e produção de conteúdo são itens adicionais.',low:12,high:24},
    {id:'gestao',title:'Gestão e operação',short:'Organize o trabalho em um só lugar.',examples:'Cadastros, estoque, ordens de serviço, tarefas e processos internos.',includes:['Fluxos de trabalho definidos','Consulta e organização de registros','Telas de acompanhamento'],review:'Permissões, estoque integrado, importação e regras entre módulos precisam de levantamento.',low:32,high:64},
    {id:'vendas',title:'Vendas e relacionamento',short:'Acompanhe oportunidades e clientes.',examples:'CRM, propostas, funil comercial e histórico de atendimento.',includes:['Etapas do processo comercial','Organização de clientes e oportunidades','Visão de acompanhamento'],review:'Disparos de mensagens, integrações comerciais e geração de documentos dependem do escopo.',low:28,high:56},
    {id:'agenda',title:'Agendamentos e serviços',short:'Organize horários e disponibilidade.',examples:'Reservas, agendas de profissionais e acompanhamento de atendimentos.',includes:['Regras de horários e disponibilidade','Fluxo de agendamento','Visão dos atendimentos'],review:'Múltiplas unidades, comissões, confirmação automática e cobrança aumentam a complexidade.',low:32,high:64},
    {id:'dados',title:'Dados e indicadores',short:'Transforme registros em informação útil.',examples:'Dashboards, relatórios, metas e consolidação de planilhas.',includes:['Indicadores definidos com o cliente','Visualização de informações','Filtros e consultas combinados'],review:'Qualidade dos dados, atualização automática, fontes externas e histórico devem ser avaliados.',low:20,high:40},
    {id:'automacao',title:'Automações e integrações',short:'Conecte ferramentas e reduza tarefas repetitivas.',examples:'Notificações, documentos, atualização de planilhas e conexão entre sistemas.',includes:['Um fluxo com início e fim definidos','Regras de execução acordadas','Registro de falhas e orientação de operação'],review:'Custos das ferramentas, limites das APIs, permissões e tratamento de falhas entram no planejamento.',low:12,high:28},
    {id:'plataforma',title:'Plataformas e assinaturas',short:'Construa um produto acessado pela internet.',examples:'SaaS, portais de clientes, áreas de membros e plataformas como o Ritmo.',includes:['Primeira versão priorizada','Jornada de uso documentada','Entregas organizadas em etapas'],review:'Planos, pagamentos, isolamento de empresas e permissões não são presumidos; precisam ser especificados.',low:48,high:96}
  ];
  // Hours are editable starting hypotheses, not measured productivity or published prices.
  const extras=[
    {id:'login',title:'Login e recuperação de acesso',description:'Cadastro, sessão e recuperação de senha.',low:6,high:12,weight:1},
    {id:'roles',title:'Perfis e permissões',description:'Regras de acesso por função e por registro.',low:8,high:20,weight:2},
    {id:'api',title:'Uma integração externa',description:'Uma API e um fluxo de comunicação.',low:6,high:18,weight:2},
    {id:'payment',title:'Pagamentos e recorrência',description:'Um provedor, confirmação e estados de cobrança.',low:12,high:28,weight:3},
    {id:'admin',title:'Painel de edição',description:'Edição de conteúdo ou administração de registros.',low:8,high:20,weight:1},
    {id:'import',title:'Importação de dados',description:'Uma origem e um formato, com validação.',low:8,high:24,weight:3},
    {id:'notify',title:'Notificações automáticas',description:'Um canal e um conjunto de eventos definido.',low:4,high:12,weight:1},
    {id:'report',title:'Relatórios e exportação',description:'Um conjunto delimitado de consultas e saídas.',low:6,high:16,weight:1},
    {id:'realtime',title:'Atualização em tempo real',description:'Sincronização de alterações entre sessões.',low:12,high:32,weight:3},
    {id:'offline',title:'Uso offline no navegador',description:'Gravação local, reconexão e conflitos de dados.',low:20,high:48,weight:4},
    {id:'tenants',title:'Várias empresas na plataforma',description:'Isolamento de dados e administração por empresa.',low:20,high:48,weight:4}
  ];
  function estimate(s){
    const required=['low','high','rate','qa','docs','reserve','margin','tax','fee','extraCost','floor','hoursDay'];
    for(const key of required){if(s[key]===''||s[key]===null||s[key]===undefined||!Number.isFinite(Number(s[key])))return {error:'Preencha os campos numéricos para calcular.'};}
    const n=Object.fromEntries(required.map(k=>[k,Number(s[k])]));
    if(Object.values(n).some(v=>v<0))return {error:'Os valores não podem ser negativos.'};
    if(n.high<n.low)return {error:'As horas máximas precisam ser iguais ou maiores que as mínimas.'};
    if(n.low<=0||n.rate<=0||n.hoursDay<=0)return {error:'Horas de produção, custo por hora e disponibilidade precisam ser maiores que zero.'};
    if(['qa','docs','reserve','margin','tax','fee'].some(k=>n[k]>100))return {error:'Cada percentual deve ficar entre 0% e 100%.'};
    const pct=(n.margin+n.tax+n.fee)/100;
    if(pct>=1)return {error:'Margem + tributos + taxa de recebimento precisam somar menos de 100%.'};
    const selected=extras.filter(e=>(s.extras||[]).includes(e.id));
    const sum=k=>selected.reduce((v,e)=>v+Number(s.extraHours?.[e.id]?.[k]??e[k]),0);
    if(selected.some(e=>{const a=Number(s.extraHours?.[e.id]?.low??e.low),b=Number(s.extraHours?.[e.id]?.high??e.high);return !Number.isFinite(a)||!Number.isFinite(b)||a<0||b<a;}))return {error:'Confira as horas mínimas e máximas dos adicionais.'};
    const production=[n.low+sum('low'),n.high+sum('high')];
    const qa=production.map(h=>h*n.qa/100),docs=production.map(h=>h*n.docs/100);
    const reserve=production.map((h,i)=>(h+qa[i]+docs[i])*n.reserve/100);
    const total=production.map((h,i)=>h+qa[i]+docs[i]+reserve[i]);
    const cost=total.map(h=>h*n.rate+n.extraCost);
    const price=cost.map(c=>Math.max(n.floor,c/(1-pct)));
    const score=selected.reduce((v,e)=>v+e.weight,0);
    const complex=Boolean(s.critical)||selected.some(e=>['offline','tenants'].includes(e.id))||score>=8||production[1]>=120;
    const level=complex?'Complexo':score>=3||production[1]>40?'Intermediário':'Simples';
    return {production,qa,docs,reserve,total,cost,price,days:total.map(h=>Math.ceil(h/n.hoursDay)),level,complex,selected,percent:pct};
  }
  const api={catalog,extras,estimate};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.CadenttiCommercial=api;
})(typeof globalThis!=='undefined'?globalThis:this);
