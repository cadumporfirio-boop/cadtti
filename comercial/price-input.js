(function(root){'use strict';
function parsePrice(text){
 const raw=String(text).trim().replace(/^R\$\s*/, '');
 if(!raw)return {cents:null};
 let normalized;
 if(/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(raw))normalized=raw.replace(/\./g,'').replace(',','.');
 else if(/^\d+\.\d{1,2}$/.test(raw))normalized=raw;
 else return {error:'Digite um valor em reais, como 1.250,00.'};
 const amount=Number(normalized),cents=Math.round(amount*100);
 if(!Number.isSafeInteger(cents)||cents<0||cents>100000000)return {error:'Use um valor entre R$ 0,00 e R$ 1.000.000,00.'};
 return {cents};
}
const api={parsePrice};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CommercialPriceInput=api;
})(typeof globalThis!=='undefined'?globalThis:this);
