const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const brl=v=>'R$ '+(+v).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st={pendente:'Pendente',rota:'Em rota',entregue:'Entregue',cancelado:'Cancelado'};
const AUTH={u:'admin',p:'aguavida123'};
const week=[['Seg',620],['Ter',540],['Qua',710],['Qui',680],['Sex',860],['Sáb',920],['Hoje',0]];
let flt='todos',sel=null;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._);t._=setTimeout(()=>t.classList.remove('on'),2600)};
const ativos=()=>AV.pedidos.filter(o=>o.s!=='cancelado');
const soma=a=>a.reduce((s,o)=>s+o.v,0);

function dash(){const P=AV.pedidos,vend=soma(ativos()),ent=AV.qtdDe(P.filter(o=>o.s==='entregue'),'cheio'),tot=AV.qtdDe(ativos(),'cheio');
 $('#kpis').innerHTML=`<div class="kpi"><span>Pedidos do dia</span><strong>${P.length}</strong><small>${P.filter(o=>o.s==='pendente').length} pendentes · ${P.filter(o=>o.s==='cancelado').length} cancelados</small></div>
 <div class="kpi"><span>Vendas do dia</span><strong>${brl(vend)}</strong><small>${tot} galões cheios vendidos</small></div>
 <div class="kpi"><span>Galões entregues</span><strong>${ent}</strong><div class="bar"><i style="width:${tot?ent/tot*100:0}%"></i></div></div>`;
 week[6][1]=vend;const mx=Math.max(...week.map(w=>w[1]),1);
 $('#bars').innerHTML=week.map(w=>`<div><span>${Math.round(w[1])}</span><i style="height:${w[1]/mx*80}%"></i>${w[0]}</div>`).join('');
 $('#rec').innerHTML=[...P].reverse().slice(0,5).map(o=>`<div class="rr"><div>${esc(o.c)}<small>${esc(AV.itens(o))} · ${AV.fmtTs(o.ts)}</small></div><span class="st ${o.s}">${st[o.s]}</span></div>`).join('')}

function grupo(arr,fn){let k=null,out='';
 arr.forEach(o=>{const d=new Date(o.ts).toDateString();
  if(d!==k){k=d;const n=arr.filter(x=>new Date(x.ts).toDateString()===d).length;
   out+=`<tr class="dia"><td colspan="7">${rotulo(o.ts)}<small>${n} pedido(s)</small></td></tr>`}
  out+=fn(o)});return out}
function rotulo(ts){const d=new Date(ts),h=new Date(),y=new Date();y.setDate(h.getDate()-1);
 const t=d.toDateString()===h.toDateString()?'Hoje':d.toDateString()===y.toDateString()?'Ontem':d.toLocaleDateString('pt-BR',{weekday:'long'});
 return `${t} · ${d.toLocaleDateString('pt-BR')}`}
function list(){const q=$('#q').value.toLowerCase();
 const r=AV.pedidos.filter(o=>(flt==='todos'||o.s===flt)&&(o.c+' '+o.a).toLowerCase().includes(q)).reverse();
 $('#tb').innerHTML=grupo(r,o=>`<tr><td><b>${esc(o.c)}</b>${o.obs?`<small>${esc(o.obs)}</small>`:''}</td><td>${esc(o.a)}</td><td>${esc(AV.itens(o))}</td><td>${brl(o.v)}</td><td>${AV.fmtTs(o.ts)}</td><td><span class="st ${o.s}">${st[o.s]}</span></td>
 <td><div class="act"><button class="ok" data-a="entregue" data-i="${o.id}" ${o.s==='entregue'?'disabled':''}>Entregue</button><button class="no" data-a="cancelado" data-i="${o.id}" ${o.s==='cancelado'?'disabled':''}>Cancelar</button>
 <select class="sts" data-i="${o.id}" aria-label="Corrigir status">${Object.keys(st).map(k=>`<option value="${k}" ${k===o.s?'selected':''}>${st[k]}</option>`).join('')}</select></div></td></tr>`);
 $('#em').hidden=r.length>0;
 $('#chips').innerHTML=['todos','pendente','rota','entregue','cancelado'].map(f=>`<button data-f="${f}" class="${f===flt?'on':''}">${f==='todos'?'Todos':st[f]}</button>`).join('')}

function clientes(){const r=AV.buscar($('#qc').value);
 $('#tc').innerHTML=r.map(c=>`<tr><td><b>${esc(c.nome)}</b></td><td>${AV.fmtTel(c.tel)}</td><td>${esc(AV.linha(c))}</td><td>${esc(c.bairro)||'—'}</td><td>${AV.pedidosDe(c.id).length}</td><td><button class="tb2" data-h="${c.id}">Abrir cadastro</button></td></tr>`).join('');
 $('#ec0').hidden=r.length>0}

function estoque(){const P=AV.produtos;
 $('#est').innerHTML=P.map(p=>`<div class="kpi"><span>${esc(p.nome)}</span><strong>${p.estoque}</strong><small>${brl(p.preco)} por unidade</small></div>`).join('');
 const v=$('#ep').value;$('#ep').innerHTML=P.map(p=>`<option value="${p.id}">${esc(p.nome)}</option>`).join('');if(v)$('#ep').value=v;
 $('#mov').innerHTML=[...AV.movs].sort((a,b)=>b.ts.localeCompare(a.ts)).slice(0,40).map(m=>`<div class="rr"><div>${esc(m.txt)}</div><small>${AV.fmtTs(m.ts,true)}</small></div>`).join('')}

function produtos(){
 $('#tp').innerHTML=AV.produtos.map(p=>`<tr><td><b>${esc(p.nome)}</b></td><td><input class="pp" type="number" min="0" step="0.01" value="${p.preco.toFixed(2)}" data-p="${p.id}" aria-label="Preço de ${esc(p.nome)}"></td><td>${p.estoque}</td></tr>`).join('')}

function fin(){const l=[['01/12','Vendas do dia anterior','Receita',4180],['01/12','Compra de galões (fornecedor)','Despesa',1650],['02/12','Vendas do dia anterior','Receita',3920],['02/12','Combustível das rotas','Despesa',480],['02/12','Manutenção da van','Despesa',350],['03/12','Vendas de hoje (parcial)','Receita',soma(ativos())]];
 const rec=l.filter(x=>x[2]==='Receita').reduce((a,x)=>a+x[3],0),des=l.filter(x=>x[2]==='Despesa').reduce((a,x)=>a+x[3],0);
 $('#fk').innerHTML=`<div class="kpi"><span>Receitas</span><strong>${brl(rec)}</strong></div><div class="kpi"><span>Despesas</span><strong>${brl(des)}</strong></div><div class="kpi"><span>Saldo</span><strong>${brl(rec-des)}</strong><small>período fictício</small></div>`;
 $('#tf').innerHTML=l.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td><td><span class="st ${x[2]==='Receita'?'entregue':'cancelado'}">${x[2]}</span></td><td>${brl(x[3])}</td></tr>`).join('')}

const render=()=>{dash();list();clientes();produtos();estoque();fin()};
function go(v){$$('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));$$('#menu button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$('#ttl').textContent=$(`#menu [data-v=${v}]`).textContent;$('#side').classList.remove('open');history.replaceState(null,'','#'+v);scrollTo(0,0)}
const open=id=>$(id).classList.add('on'),close=id=>$(id).classList.remove('on');

/* navegação */
$('#menu').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.v)};
$('#mb').onclick=()=>$('#side').classList.toggle('open');
$('#q').oninput=list;$('#qc').oninput=clientes;
$('#chips').onclick=e=>{const b=e.target.closest('button');if(b){flt=b.dataset.f;list()}};

/* pedidos: entregue / cancelar / corrigir status */
const setS=(id,s)=>{const r=AV.setStatus(+id,s);if(r.pedido)toast(r.aviso||'Status atualizado: '+st[s]);render()};
$('#tb').onclick=e=>{const b=e.target.closest('button');if(b)setS(b.dataset.i,b.dataset.a)};
$('#tb').onchange=e=>{if(e.target.matches('.sts'))setS(e.target.dataset.i,e.target.value)};

/* clientes: cadastro/histórico + cadastro manual (bloqueia telefone duplicado) */
function abrirCliente(id){const c=AV.clientes.find(x=>x.id==id),P=AV.pedidosDe(c.id);
 $('#ht').textContent=c.nome;$('#hs').textContent=`${AV.fmtTel(c.tel)}${' · '+AV.linha(c)} · ${P.length} pedido(s) · ${brl(soma(P.filter(o=>o.s!=='cancelado')))} em compras`;
 $('#hl').innerHTML=P.length?P.map(o=>`<div class="rr"><div>${AV.fmtTs(o.ts,true)} · ${esc(AV.itens(o))} · ${brl(o.v)}${o.obs?`<small>${esc(o.obs)}</small>`:''}</div><span class="st ${o.s}">${st[o.s]}</span></div>`).join(''):'<p class="empty">Nenhum pedido ainda.</p>';open('#ovh')}
$('#tc').onclick=e=>{const b=e.target.closest('[data-h]');if(b)abrirCliente(b.dataset.h)};
$('#hc').onclick=()=>close('#ovh');
function dup(box,tel,pedido){const el=$(box),d=AV.norm(tel),c=AV.valid(d)?AV.byTel(d):null;
 el.hidden=!c;if(c)el.innerHTML=`Telefone já cadastrado para <b>${esc(c.nome)}</b>.<br><button type="button" data-open="${c.id}">Abrir cadastro existente</button>${pedido?`<button type="button" data-use="${c.id}">Usar neste pedido</button>`:''}`;return c}
$('#ncl').onclick=()=>{$('#cf').reset();$('#cd').hidden=true;open('#ovc');$('#c1').focus()};$('#cc').onclick=()=>close('#ovc');
const mask=e=>{if(!String(e.inputType||'').startsWith('delete'))e.target.value=AV.mascara(e.target.value)};
$('#c2').oninput=e=>{mask(e);dup('#cd',e.target.value)};
$('#cd').onclick=e=>{const b=e.target.closest('[data-open]');if(b){close('#ovc');abrirCliente(b.dataset.open)}};
$('#cf').onsubmit=e=>{e.preventDefault();if(dup('#cd',$('#c2').value))return toast('Telefone já cadastrado.');
 const r=AV.addCliente({nome:$('#c1').value,tel:$('#c2').value,rua:$('#c3').value,num:$('#cN').value,comp:$('#cC').value,bairro:$('#c4').value});
 if(r.erro)return toast(r.erro);close('#ovc');toast('Cliente cadastrado');render()};

/* produtos */
$('#tp').onchange=e=>{if(!e.target.matches('.pp'))return;const r=AV.setPreco(e.target.dataset.p,e.target.value);if(r.erro){toast(r.erro);produtos();return}toast('Preço atualizado');render()};
$('#npd').onclick=()=>{$('#pf').reset();open('#ovp');$('#p1').focus()};$('#pc').onclick=()=>close('#ovp');
$('#pf').onsubmit=e=>{e.preventDefault();const r=AV.addProduto({nome:$('#p1').value,preco:$('#p2').value,estoque:$('#p3').value});
 if(r.erro)return toast(r.erro);close('#ovp');toast('Produto cadastrado');render()};

/* novo pedido */
const lock=on=>{$('#n1').readOnly=$('#n4').readOnly=on};
function unselect(){sel=null;lock(false)}
function pick(c){sel=c;$('#n1').value=c.nome;$('#n4').value=AV.fmtTel(c.tel);$('#n2').value=c.rua;$('#nN').value=c.num;$('#nC').value=c.comp||'';$('#nB').value=c.bairro;lock(true);$('#nb').value='';$('#sg').hidden=true;$('#nd').hidden=true;$('#nh').textContent='✓ Cliente cadastrado selecionado. Para outro cliente, busque novamente.'}
function sug(){const q=$('#nb').value.trim(),sg=$('#sg');if(!q){sg.hidden=true;return}
 const r=AV.buscar(q).slice(0,6);
 sg.innerHTML=r.map(c=>`<button type="button" data-c="${c.id}">${esc(c.nome)}<small>${AV.fmtTel(c.tel)}</small></button>`).join('')+`<button type="button" class="new" data-new="1">+ Cadastrar novo cliente</button>`;sg.hidden=false}
$('#nb').oninput=()=>{if(sel){unselect();['n1','n4','n2','nN','nC','nB'].forEach(i=>$('#'+i).value='');$('#nh').textContent='';$('#nd').hidden=true}sug()};
$('#sg').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.c)return pick(AV.clientes.find(c=>c.id==b.dataset.c));
 const t=$('#nb').value.trim();unselect();$('#sg').hidden=true;$('#nb').value='';
 if(/^[\d\s()+-]+$/.test(t))$('#n4').value=AV.mascara(t);else $('#n1').value=t;
 $('#nh').textContent='Novo cliente: será cadastrado ao registrar o pedido.';$(t&&/^[\d\s()+-]+$/.test(t)?'#n1':'#n1').focus()};
$('#n4').oninput=e=>{mask(e);if(!sel)dup('#nd',e.target.value,true)};
$('#nd').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.open)return abrirCliente(b.dataset.open);if(b.dataset.use)pick(AV.clientes.find(c=>c.id==b.dataset.use))};
function renderProds(){$('#np').innerHTML=AV.produtos.map(p=>`<label class="pr" data-p="${p.id}"><input type="checkbox" class="pc"><span>${esc(p.nome)}<small>${brl(p.preco)} · estoque ${p.estoque}</small></span><input type="number" class="pq" min="1" step="1" value="1" disabled aria-label="Quantidade de ${esc(p.nome)}"></label>`).join('');total()}
const itensSel=()=>$$('#np .pr').filter(r=>r.querySelector('.pc').checked).map(r=>({pid:r.dataset.p,q:r.querySelector('.pq').value}));
function total(){let t=0;const falta=[];
 itensSel().forEach(i=>{const p=AV.produtos.find(x=>x.id===i.pid),q=+i.q;if(q>0)t+=q*p.preco;if(q>p.estoque)falta.push(p.nome)});
 $('#nt').textContent=brl(t);$('#nw').textContent=falta.length?'Estoque abaixo da quantidade pedida: '+falta.join(', ')+'.':''}
$('#np').onchange=e=>{if(e.target.matches('.pc')){const q=e.target.closest('.pr').querySelector('.pq');q.disabled=!e.target.checked;if(e.target.checked){q.value=q.value||1;q.focus()}}total()};
$('#np').oninput=total;
$('#novo').onclick=()=>{$('#nf').reset();unselect();$('#sg').hidden=true;$('#nd').hidden=true;$('#nh').textContent='';renderProds();open('#ov');$('#nb').focus()};
$('#nc').onclick=()=>close('#ov');
$('#nf').onsubmit=e=>{e.preventDefault();
 if(!sel){const c=dup('#nd',$('#n4').value,true);if(c)return toast('Telefone já cadastrado para '+c.nome+'.')}
 const r=AV.addPedido({cid:sel&&sel.id,nome:$('#n1').value,tel:$('#n4').value,end:{rua:$('#n2').value,num:$('#nN').value,comp:$('#nC').value,bairro:$('#nB').value},itens:itensSel(),obs:$('#n5').value,origem:'painel'});
 if(r.erro)return toast(r.erro);close('#ov');
 toast(r.novo?'Pedido registrado e novo cliente cadastrado':'Pedido registrado para '+r.cliente.nome);render();go('pedidos')};

/* estoque */
$('#et').onchange=()=>{$('#eq').min=$('#et').value==='entrada'?1:0};
$('#ef').onsubmit=e=>{e.preventDefault();const r=AV.movEstoque($('#ep').value,$('#eq').value,$('#et').value);
 if(r.erro)return toast(r.erro);$('#eq').value='';toast(r.alterado?'Estoque atualizado':'Nenhuma alteração');render()};

/* modais: fechar */
['#ov','#ovc','#ovp','#ovh'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target===$(id))close(id)}));
addEventListener('keydown',e=>{if(e.key==='Escape')['#ov','#ovc','#ovp','#ovh'].forEach(close)});

/* login demonstrativo */
const AK='aguavida.auth';
function unlock(){document.body.classList.remove('locked');render();const h=location.hash.slice(1);if(['dash','pedidos','clientes','produtos','estoque','fin'].includes(h))go(h)}
$('#lf').onsubmit=e=>{e.preventDefault();if($('#lu').value.trim()===AUTH.u&&$('#lp').value===AUTH.p){try{sessionStorage.setItem(AK,'1')}catch(_){}$('#le').hidden=true;$('#lf').reset();unlock()}else $('#le').hidden=false};
$('#out').onclick=e=>{e.preventDefault();try{sessionStorage.removeItem(AK)}catch(_){}document.body.classList.add('locked')};
let logged=false;try{logged=sessionStorage.getItem(AK)==='1'}catch(_){}
if(logged)unlock();
