/* ÁguaVida – armazenamento local demonstrativo (localStorage, sem backend). */
(function(g){
const KEY='aguavida.v3',mem={};
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return mem[k]||null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){mem[k]=v}}};
const pad=n=>String(n).padStart(2,'0');
let db=null;

const norm=t=>{let d=String(t||'').replace(/\D/g,'');if(d.length>11&&d.startsWith('55'))d=d.slice(2);return d};
const valid=d=>d.length===10||d.length===11;
const mascara=v=>{const d=String(v||'').replace(/\D/g,'').slice(0,11);
  if(d.length<=1)return d?`(${d}`:'';if(d.length===2)return `(${d}) `;
  const a=d.slice(0,2);if(d.length<=6)return `(${a}) ${d.slice(2)}`;if(d.length<=10)return `(${a}) ${d.slice(2,6)}-${d.slice(6)}`;return `(${a}) ${d.slice(2,7)}-${d.slice(7)}`};
const fmtTel=d=>d.length===11?`(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`:d.length===10?`(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`:d;
const fmtTs=(ts,full)=>{const d=new Date(ts),h=`${pad(d.getHours())}:${pad(d.getMinutes())}`,dm=`${pad(d.getDate())}/${pad(d.getMonth()+1)}`;
  if(full)return `${dm}/${d.getFullYear()} ${h}`;return d.toDateString()===new Date().toDateString()?h:`${dm} ${h}`};
const linha=x=>`${x.rua}, ${x.num}${x.comp?' – '+x.comp:''}`;
const endStr=x=>`${linha(x)} · ${x.bairro}`;

function seed(){
  const at=(dias,h,m)=>{const d=new Date();d.setDate(d.getDate()-dias);d.setHours(h,m,0,0);return d.toISOString()};
  const produtos=[{id:'cheio',nome:'Galão cheio',preco:14,estoque:142},{id:'vazio',nome:'Galão vazio',preco:35,estoque:58},
    {id:'lacre',nome:'Lacre',preco:1.5,estoque:860},{id:'bomba',nome:'Bomba manual',preco:29.9,estoque:23}];
  const C=[['Padaria Pão Dourado','11981110001','Rua das Acácias','120','','Centro'],
   ['Marina Albuquerque','11981110002','Av. Brasil','845','ap. 32','Baeta Neves'],
   ['Clínica Sorriso Azul','11981110003','Rua Jasmim','77','','Jd. Primavera'],
   ['Carlos Eduardo','11981110008','Rua Pereira Barreto','310','','Santa Terezinha'],
   ['Academia Pulse','11981110004','Av. dos Estados','2200','','Rudge Ramos'],
   ['Fernanda Lopes','11981110007','Rua Marechal Deodoro','59','','Assunção'],
   ['Escritório Nexo','11981110005','Rua Jurubatuba','410','5º andar','Centro'],
   ['Restaurante Maré Alta','11981110006','Av. Kennedy','1500','','Planalto'],
   ['João Pedro Silva','11981110009','Rua Sete de Setembro','88','','Centro']];
  const clientes=C.map((c,i)=>({id:i+1,nome:c[0],tel:c[1],rua:c[2],num:c[3],comp:c[4],bairro:c[5]}));
  const O=[[6,8,10,'entregue'],[2,8,45,'entregue'],[4,9,30,'rota'],[1,10,5,'rota'],[8,10,40,'pendente'],[2,11,15,'pendente'],[5,11,50,'pendente'],[7,12,20,'cancelado'],[3,13,0,'pendente']];
  const pedidos=O.map((o,i)=>{const c=clientes[i],p={id:i+1,cid:c.id,c:c.nome,a:endStr(c),itens:[{pid:'cheio',nome:'Galão cheio',q:o[0],preco:14}],v:o[0]*14,obs:'',ts:at(0,o[1],o[2]),s:o[3],origem:'painel'};
    if(p.s==='entregue')p.baixas={cheio:o[0]};return p});
  return{seq:100,clientes,pedidos,produtos,movs:[
    {id:1,ts:at(0,7,30),txt:'Entrada de 60 galões cheios'},{id:2,ts:at(0,8,0),txt:'Saída de 24 galões (rota Centro)'},
    {id:3,ts:at(0,12,10),txt:'Retorno de 18 cascos vazios'},{id:4,ts:at(1,16,0),txt:'Reposição de lacres (200 un.)'}]};
}
function load(){if(db)return db;try{db=JSON.parse(ls.get(KEY))}catch(e){db=null}
  if(!db||!db.clientes||!db.pedidos||!db.produtos||!db.movs){db=seed();save()}return db}
function save(){ls.set(KEY,JSON.stringify(db))}
const mov=txt=>{db.movs.unshift({id:db.seq++,ts:new Date().toISOString(),txt})};
const prod=id=>load().produtos.find(p=>p.id===id);

const byTel=t=>{const d=norm(t);return d?load().clientes.find(c=>c.tel===d):undefined};
function buscar(q){q=String(q||'').trim().toLowerCase();const d=q.replace(/\D/g,'');
  return load().clientes.filter(c=>!q||c.nome.toLowerCase().includes(q)||(d&&c.tel.includes(d)))}

function addCliente(p){load();const tel=norm(p.tel),nome=String(p.nome||'').trim();
  const x={rua:String(p.rua||'').trim(),num:String(p.num||'').trim(),comp:String(p.comp||'').trim(),bairro:String(p.bairro||'').trim()};
  if(!nome)return{erro:'Informe o nome.'};if(!valid(tel))return{erro:'Telefone inválido (use DDD + número).'};
  const ex=byTel(tel);if(ex)return{erro:`Telefone já cadastrado para "${ex.nome}".`,existente:ex};
  if(!x.rua||!x.num||!x.bairro)return{erro:'Preencha rua, número e bairro.'};
  const c={id:db.seq++,nome,tel,...x};db.clientes.push(c);save();return{cliente:c}}

function addPedido(p){load();const nome=String(p.nome||'').trim(),e0=p.end&&p.end.rua?p.end:null;
  const itens=[];
  for(const x of p.itens||[]){const pr=prod(x.pid),q=Number(x.q);if(!pr)continue;
    if(!Number.isInteger(q)||q<1)return{erro:`Quantidade inválida: ${pr.nome}.`};
    itens.push({pid:pr.id,nome:pr.nome,q,preco:pr.preco})}
  if(!itens.length)return{erro:'Selecione ao menos um produto.'};
  let c=p.cid&&db.clientes.find(x=>x.id===p.cid),novo=false;
  if(!c)c=byTel(p.tel);
  if(!c){const r=addCliente({nome,tel:p.tel,...(e0||{})});if(r.erro)return r;c=r.cliente;novo=true}
  const e=e0||c;if(!e.rua||!e.num||!e.bairro)return{erro:'Informe o endereço completo (rua, número e bairro).'};
  const v=itens.reduce((s,i)=>s+i.q*i.preco,0);
  const o={id:db.seq++,cid:c.id,c:c.nome,a:endStr(e),itens,v,obs:String(p.obs||'').trim(),ts:new Date().toISOString(),s:'pendente',origem:p.origem||'painel'};
  db.pedidos.push(o);save();return{pedido:o,cliente:c,novo}}

/* Baixa de estoque só ocorre uma vez por pedido (o.baixas); ao sair de "entregue" a baixa é estornada. */
function setStatus(id,s){load();const o=db.pedidos.find(x=>x.id===id);if(!o||o.s===s)return{};
  let aviso='';o.s=s;
  if(s==='entregue'&&!o.baixas){o.baixas={};const falta=[];
    o.itens.forEach(i=>{const p=prod(i.pid);if(!p)return;const t=Math.min(i.q,p.estoque);p.estoque-=t;o.baixas[i.pid]=(o.baixas[i.pid]||0)+t;if(t<i.q)falta.push(`${p.nome}: baixados ${t} de ${i.q}`)});
    mov(`Baixa: entrega do pedido de ${o.c} – ${AVitens(o)}${falta.length?` (estoque insuficiente – ${falta.join('; ')})`:''}`);
    if(falta.length)aviso='Estoque insuficiente para a baixa completa.'}
  else if(s!=='entregue'&&o.baixas){const dev=[];
    Object.keys(o.baixas).forEach(pid=>{const p=prod(pid),q=o.baixas[pid];if(p&&q>0){p.estoque+=q;dev.push(`${q}× ${p.nome}`)}});
    if(dev.length)mov(`Estorno: ${dev.join(', ')} devolvido(s) ao estoque – ${o.c} (status corrigido)`);delete o.baixas}
  save();return{pedido:o,aviso}}
const AVitens=o=>o.itens.map(i=>`${i.q}× ${i.nome}`).join(', ');

function setPreco(id,v){load();const p=prod(id),n=Number(v);if(!p||v===''||!Number.isFinite(n)||n<0)return{erro:'Informe um preço válido.'};
  p.preco=Math.round(n*100)/100;save();return{produto:p}}
function addProduto(x){load();const nome=String(x.nome||'').trim(),preco=Number(x.preco),est=x.estoque===''||x.estoque==null?0:Number(x.estoque);
  if(!nome)return{erro:'Informe o nome do produto.'};
  if(db.produtos.some(p=>p.nome.toLowerCase()===nome.toLowerCase()))return{erro:'Já existe um produto com esse nome.'};
  if(x.preco===''||!Number.isFinite(preco)||preco<0)return{erro:'Informe um preço válido.'};
  if(!Number.isInteger(est)||est<0)return{erro:'Estoque inicial deve ser inteiro, zero ou maior.'};
  const p={id:'p'+db.seq++,nome,preco:Math.round(preco*100)/100,estoque:est};db.produtos.push(p);
  mov(`Produto cadastrado: ${nome}${est?` (estoque inicial ${est})`:''}`);save();return{produto:p}}
/* modo: 'entrada' soma ao estoque; 'ajuste' define a contagem. */
function movEstoque(pid,qtd,modo){load();const p=prod(pid),n=Number(qtd);
  if(!p)return{erro:'Selecione um produto.'};
  if(qtd===''||!Number.isInteger(n)||n<0||(modo==='entrada'&&n<1))return{erro:modo==='entrada'?'Informe uma quantidade inteira maior que zero.':'Use um número inteiro igual ou maior que zero.'};
  if(modo==='entrada'){p.estoque+=n;mov(`Entrada manual: +${n} ${p.nome}`)}
  else{if(n===p.estoque)return{alterado:false};mov(`Ajuste manual: ${p.nome} ${p.estoque} → ${n}`);p.estoque=n}
  save();return{alterado:true,produto:p}}

g.AV={norm,valid,mascara,fmtTel,fmtTs,linha,endStr,load,buscar,byTel,addCliente,addPedido,setStatus,setPreco,addProduto,movEstoque,itens:AVitens,
  qtdDe:(a,pid)=>a.reduce((s,o)=>s+o.itens.filter(i=>i.pid===pid).reduce((t,i)=>t+i.q,0),0),
  get clientes(){return load().clientes},get pedidos(){return load().pedidos},get produtos(){return load().produtos},get movs(){return load().movs},
  pedidosDe:id=>load().pedidos.filter(o=>o.cid===id).sort((a,b)=>b.ts.localeCompare(a.ts))};
load();
})(window);
