(()=>{
  'use strict';
  const {catalog,extras,estimate}=window.CadenttiCommercial;
  const $=id=>document.getElementById(id);
  const numeric=['low','high','rate','qa','docs','reserve','margin','tax','fee','extraCost','floor','hoursDay'];
  const money=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v);
  const decimal=v=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(v);
  const range=(arr,format)=>arr[0]===arr[1]?format(arr[0]):`${format(arr[0])} a ${format(arr[1])}`;
  const key='cadentti-commercial-v1';let result=null;
  function tab(id){document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==id);document.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.tab===id)));}
  document.querySelectorAll('[data-tab]').forEach(el=>el.addEventListener('click',()=>tab(el.dataset.tab)));
  $('category').innerHTML=catalog.map(c=>`<option value="${c.id}">${c.title}</option>`).join('');
  $('cards').innerHTML=catalog.map(c=>`<article class="card"><h3>${c.title}</h3><p>${c.short}</p><p class="example">${c.examples}</p><ul>${c.includes.map(s=>`<li>${s}</li>`).join('')}</ul><details><summary>O que avaliar antes de orçar</summary><p>${c.review}</p></details><button type="button" data-estimate="${c.id}">Estimar este serviço</button></article>`).join('');
  $('extras').innerHTML=extras.map(e=>`<div class="extra"><label class="check"><input type="checkbox" id="extra-${e.id}"><span>${e.title}<small>${e.description}</small></span></label><div id="hours-${e.id}" class="pair" hidden><label>Horas mínimas<input aria-label="${e.title}: horas mínimas" id="extra-${e.id}-low" type="number" min="0" step="0.5" value="${e.low}"></label><label>Horas máximas<input aria-label="${e.title}: horas máximas" id="extra-${e.id}-high" type="number" min="0" step="0.5" value="${e.high}"></label></div></div>`).join('');
  function category(updateHours){const c=catalog.find(c=>c.id===$('category').value)||catalog[0];$('category-note').textContent=c.examples;if(updateHours){$('low').value=c.low;$('high').value=c.high;$('confirmed').checked=false;}update();}
  function state(){return {version:1,project:$('project').value.trim(),category:$('category').value,scope:$('scope').value.trim(),...Object.fromEntries(numeric.map(k=>[k,$(k).value])),critical:$('critical').checked,confirmed:$('confirmed').checked,extras:extras.filter(e=>$(`extra-${e.id}`).checked).map(e=>e.id),extraHours:Object.fromEntries(extras.map(e=>[e.id,{low:$(`extra-${e.id}-low`).value,high:$(`extra-${e.id}-high`).value}]))};}
  function update(){
    const s=state();extras.forEach(e=>$(`hours-${e.id}`).hidden=!s.extras.includes(e.id));
    result=estimate(s);$('result-title').textContent=s.project||catalog.find(c=>c.id===s.category).title;
    $('result-error').hidden=!result.error;$('result-content').hidden=Boolean(result.error);
    if(result.error){$('result-error').textContent=result.error;$('result-status').textContent='Preenchimento pendente';return;}
    $('result-status').textContent=`${s.confirmed?'Revisado pelos sócios':'Simulação não revisada'} · ${result.level}`;
    $('price').textContent=range(result.price,money);
    const rows=[['Produção + funcionalidades',range(result.production,decimal)+' h'],['Testes e revisão',range(result.qa,decimal)+' h'],['Documentação',range(result.docs,decimal)+' h'],['Reserva de esforço',range(result.reserve,decimal)+' h'],['Esforço total da equipe',range(result.total,decimal)+' h'],['Custo estimado',range(result.cost,money)],['Dias úteis de execução',range(result.days,String)]];
    $('breakdown').replaceChildren(...rows.map(([a,b])=>{const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=a;dd.textContent=b;div.append(dt,dd);return div;}));
    $('complexity-note').textContent=result.complex?'Levantar requisitos e orçar a descoberta primeiro. Esta faixa é um estudo interno; não envie como orçamento fechado.':'Confirmar requisitos, custos e disponibilidade antes de apresentar proposta. A classificação é apenas uma triagem.';
  }
  $('category').addEventListener('change',()=>category(true));
  $('estimate-form').addEventListener('input',event=>{if(event.target.id!=='confirmed')$('confirmed').checked=false;update();$('save-status').textContent='';});
  $('estimate-form').addEventListener('submit',e=>e.preventDefault());
  document.querySelectorAll('[data-estimate]').forEach(btn=>btn.addEventListener('click',()=>{$('category').value=btn.dataset.estimate;category(true);tab('calculator');$('calculator-heading').scrollIntoView({block:'start'});}));
  function apply(s){
    if(!s||s.version!==1)throw Error('Formato desconhecido');
    if(catalog.some(c=>c.id===s.category))$('category').value=s.category;
    ['project','scope',...numeric].forEach(k=>{if(typeof s[k]==='string'||typeof s[k]==='number')$(k).value=s[k];});
    $('critical').checked=Boolean(s.critical);$('confirmed').checked=Boolean(s.confirmed);
    extras.forEach(e=>{$(`extra-${e.id}`).checked=Array.isArray(s.extras)&&s.extras.includes(e.id);for(const k of ['low','high'])if(s.extraHours?.[e.id]?.[k]!==undefined)$(`extra-${e.id}-${k}`).value=s.extraHours[e.id][k];});
    category(false);
  }
  $('save').addEventListener('click',()=>{try{localStorage.setItem(key,JSON.stringify(state()));$('save-status').textContent='Estudo salvo neste navegador. Não há envio ou sincronização entre dispositivos.';}catch{$('save-status').textContent='Este navegador não permitiu salvar. Você ainda pode baixar o resumo.';}});
  $('reset').addEventListener('click',()=>{$('estimate-form').reset();try{localStorage.removeItem(key);}catch{}category(true);$('save-status').textContent='Novo estudo iniciado; o estudo salvo neste navegador foi removido.';});
  function summary(){
    const s=state(),r=estimate(s),c=catalog.find(c=>c.id===s.category);if(r.error)return null;
    return ['CADENTTI LABS | ESTUDO INTERNO DE PROJETO WEB',`Projeto: ${s.project||'Sem nome'}`,`Categoria: ${c.title}`,`Status: ${s.confirmed?'Revisado pelos sócios':'Simulação não revisada'}`,`Complexidade sugerida: ${r.level}`,'',`Escopo: ${s.scope||'Ainda não documentado'}`,`Adicionais: ${r.selected.map(e=>e.title).join('; ')||'Nenhum selecionado'}`,'',`Produção: ${range(r.production,decimal)} h`,`Testes: ${range(r.qa,decimal)} h`,`Documentação: ${range(r.docs,decimal)} h`,`Reserva: ${range(r.reserve,decimal)} h`,`Esforço total: ${range(r.total,decimal)} h`,`Custo/hora: ${money(Number(s.rate))}`,`Custos diretos: ${money(Number(s.extraCost))}`,`Margem: ${s.margin}% | Tributos: ${s.tax}% | Taxa percentual: ${s.fee}%`,`Mínimo comercial: ${money(Number(s.floor))}`,`Custo total estimado: ${range(r.cost,money)}`,`Faixa de venda estimada: ${range(r.price,money)}`,`Dias úteis de execução: ${range(r.days,String)}, com ${s.hoursDay} h da equipe/dia`,'',r.complex?'REQUER DESCOBERTA E PLANEJAMENTO ANTES DE FECHAR PROPOSTA.':'VALIDAR ESCOPO E CONDIÇÕES ANTES DE FECHAR PROPOSTA.','Não inclui espera por conteúdo, aprovações, terceiros e fila. Custos recorrentes futuros são separados.','Somente sistemas web; aplicativos mobile nativos não fazem parte do catálogo.','Hipóteses de esforço editáveis. Este documento não é proposta comercial ou contrato.'].join('\n');
  }
  $('download').addEventListener('click',()=>{const text=summary();if(!text)return;const blob=new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='cadentti-estimativa-interna.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  let printMode=null;
  $('print-catalog').addEventListener('click',()=>{printMode='catalog';$('catalog').hidden=false;$('rules').hidden=false;window.print();});
  $('print-result').addEventListener('click',()=>{printMode='calculator';window.print();});
  window.addEventListener('afterprint',()=>{if(printMode)tab(printMode==='catalog'?'rules':'calculator');printMode=null;});
  category(true);
  try{const saved=localStorage.getItem(key);if(saved){apply(JSON.parse(saved));$('save-status').textContent='Estudo anterior recuperado deste navegador.';}}catch{$('save-status').textContent='Não foi possível recuperar o estudo anterior. Confira os campos antes de calcular.';}
})();
