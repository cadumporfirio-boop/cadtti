const {test}=require('node:test');
const assert=require('node:assert/strict');
const {quote,availableExtras,resolve}=require('../comercial/catalogo.js');
const {parsePrice}=require('../comercial/price-input.js');
test('inline prices accept BRL, zero and an undefined value without rounding invalid decimals',()=>{
 assert.deepEqual(parsePrice('R$ 1.250,90'),{cents:125090});
 assert.deepEqual(parsePrice('1250.90'),{cents:125090});
 assert.deepEqual(parsePrice('1.250'),{cents:125000});
 assert.deepEqual(parsePrice('0,00'),{cents:0});
 assert.deepEqual(parsePrice(''),{cents:null});
 for(const value of ['-1','12,345','1.000.001,00','abc','Infinity'])assert(parsePrice(value).error);
});
test('portfolio offers login; its base does not include login',()=>{
 assert(!resolve('portfolio').covered.has('login'));
 assert(availableExtras('portfolio').some(e=>e.id==='login'));
 assert.equal(quote('portfolio',{login:1},{portfolio:1000,login:300}).total,1300);
});
test('commerce inherits cart and checkout and rejects duplicate charges',()=>{
 for(const type of ['ecommerce','digital']){
  assert(resolve(type).covered.has('cart'));assert(resolve(type).covered.has('checkout'));
  assert(!availableExtras(type).some(e=>['cart','checkout'].includes(e.id)));
  assert(quote(type,{cart:1},{[type]:1000,cart:200}).error);
 }
});
test('type coverage also removes login, cms and permissions',()=>{
 assert(!availableExtras('digital').some(e=>e.id==='login'));
 assert(!availableExtras('blog').some(e=>e.id==='cms'));
 assert(!availableExtras('cliente').some(e=>e.id==='roles'));
 assert(availableExtras('crm').some(e=>e.id==='roles'));
});
test('checkout requires base or additional cart',()=>{
 assert(quote('catalogo',{checkout:1},{catalogo:1000,checkout:200}).error);
 assert.equal(quote('catalogo',{checkout:1,cart:1},{catalogo:1000,checkout:200,cart:100}).total,1300);
});
test('unknown, negative, fractional and missing prices are handled',()=>{
 assert(quote('portfolio',{unknown:1},{}).error);
 assert(quote('portfolio',{login:-1},{}).error);
 assert(quote('portfolio',{login:0.5},{}).error);
 assert(quote('portfolio',{login:2},{}).error);
 assert.equal(quote('portfolio',{login:1},{portfolio:1000}).total,null);
 assert.equal(quote('portfolio',{},{}).total,null);
 assert.equal(quote('portfolio',{}, {portfolio:0}).total,0);
});
test('sum uses cents and recurring service keeps its billing label',()=>{
 assert.equal(quote('portfolio',{pagina:3},{portfolio:0.1,pagina:0.2}).total,0.7);
 assert.equal(quote('manutencao',{}, {manutencao:200}).type.billing,'mensal');
});
