'use strict';
const main=document.querySelector('main'), modal=document.querySelector('dialog');
const dots=['','4','08','048','0268','02468','023568'];
function die(n,x,y,a,color,edge,ink){
 return `<g transform="translate(${x} ${y}) rotate(${a} 45 45)">
 <rect y="9" width="90" height="90" rx="18" fill="${edge}"/>
 <rect width="90" height="90" rx="18" fill="${color}"/>
 ${[...dots[n]].map(i=>`<circle cx="${21+i%3*24}" cy="${21+Math.floor(i/3)*24}" r="7" fill="${ink}"/>`).join('')}</g>`;
}
const art=`<svg viewBox="0 0 280 170" aria-hidden="true">
<path fill="#ffd47d" d="M37 20q1 18 15 19-14 1-15 19-1-18-15-19 14-1 15-19M240 94q1 23 19 24-18 1-19 24-1-23-19-24 18-1 19-24"/>
<path stroke="#ffd47d" stroke-width="4" stroke-linecap="round" d="M228 39l15-10m-9 23 18-1M45 124l-13 12m6-24-17 1"/>
${die(3,132,19,17,'#ff8159','#c94c2b','#fff7df')}
${die(5,59,48,-15,'#fff9e6','#dacda7','#123f36')}</svg>`;
function popup(title,html){
 modal.innerHTML='<div class="line"><h2>'+title+'</h2><button aria-label="Fermer">×</button></div>'+html;
 modal.querySelector('button').onclick=()=>modal.close();
 if(!modal.open)modal.showModal();
}
const labels=['As','Deux','Trois','Quatre','Cinq','Six','Brelan','Carré','Full','Petite suite','Grande suite','Yatzee','Chance'];
const sum=a=>a.reduce((s,v)=>s+(v||0),0);
const upper=p=>sum(p.s.slice(0,6)),bonus=p=>upper(p)>=63?35:0,total=p=>sum(p.s)+bonus(p);
let players=[],historyList=[],turn=0;
function setup(){
 players=[];historyList=[];turn=0;
 main.innerHTML=`<section class="setup"><div class="hero"><small>Feuille de scores</small><h1>Nouvelle<br>partie</h1>${art}</div>
 <div class="pad"><div class="line"><h2>À la table</h2><small id="count"></small></div>
 <div id="names"></div><button class="add">＋ Ajouter un joueur</button>
 <button class="primary">Commencer la partie　→</button></div></section>`;
 const names=document.querySelector('#names'), add=document.querySelector('.add');
 function refresh(){
 const rows=[...names.children];
 rows.forEach((r,i)=>{
 r.firstChild.textContent=i+1;
 r.children[1].placeholder='Joueur '+(i+1);
 r.children[1].ariaLabel='Joueur '+(i+1);
 r.lastChild.disabled=rows.length===1;
 });
 add.disabled=rows.length>=6;
 document.querySelector('#count').textContent=rows.length+' / 6';
 }
 function append(){
 const r=document.createElement('div');r.className='player';
 r.innerHTML='<span class="badge"></span><input maxlength="16" autocomplete="off"><button aria-label="Retirer ce joueur">−</button>';
 r.lastChild.onclick=()=>{r.remove();refresh()};
 names.append(r);refresh();
 }
 append();append();add.onclick=()=>{append();names.lastChild.children[1].focus()};
 main.querySelector('.primary').onclick=()=>{
 players=[...names.querySelectorAll('input')].map(e=>({name:e.value.trim()||e.placeholder,s:Array(13).fill(null)}));
 draw();
 };
}
function safe(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function draw(){
 const done=turn===players.length*13,active=done?-1:turn%players.length;
 const cols=fn=>players.map((p,j)=>fn(p,j)).join('');
 const summary=(name,f)=>'<tr class="summary"><th>'+name+'</th>'+cols(p=>'<td>'+f(p)+'</td>')+'</tr>';
 main.innerHTML=`<div class="line"><button id="undo" ${historyList.length?'':'disabled'}>↶ Annuler</button><button id="reset">Nouvelle partie</button></div><br>
 <section><div class="bar line"><div><small>${done?'Résultats':'Tour '+(1+Math.floor(turn/players.length))+' / 13'}</small><b>${done?'Partie terminée':'À '+safe(players[active].name)+' de jouer'}</b></div>
 <button id="action">${done?'Classement':'Saisir les 5 dés'}</button></div>
 <div class="scroll"><table><thead><tr><th>Combinaisons</th>${cols((p,j)=>'<th class="'+(j===active?'active':'')+'">'+safe(p.name)+'<br>'+total(p)+' pts</th>')}</tr></thead><tbody>
 ${labels.map((l,i)=>'<tr><th>'+(i<6?String.fromCharCode(9856+i)+'　':'')+l+'</th>'+cols((p,j)=>`<td class="${j===active?'active':''}"><button data-i="${i}" data-j="${j}" ${j!==active&&p.s[i]===null?'disabled':''}>${p.s[i]??(j===active?'＋':'·')}</button></td>` )+'</tr>'+(i===5?summary('Sous-total',p=>upper(p)+' / 63')+summary('Prime',bonus):'')).join('')}
 ${summary('Total',total)}</tbody></table></div></section>`;
 main.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>manual(+b.dataset.i,+b.dataset.j));
 document.querySelector('#action').onclick=()=>done?ranking():dice([]);
 document.querySelector('#reset').onclick=()=>{
 popup('Recommencer ?','<p>Les noms et les scores seront effacés.</p><button class="primary">Effacer et recommencer</button>');
 modal.lastChild.onclick=()=>{modal.close();setup()};
 };
 document.querySelector('#undo').onclick=()=>{
 const {i,j,prev,t}=historyList.pop();players[j].s[i]=prev;turn=t;draw();
 };
 if(!done){
 const sc=main.querySelector('.scroll'),cell=sc.querySelector('.active');
 if(cell.offsetWidth+cell.getBoundingClientRect().left>sc.getBoundingClientRect().right)sc.scrollLeft=cell.getBoundingClientRect().right-sc.getBoundingClientRect().right;
 }
}
function save(i,j,v){
 const prev=players[j].s[i];
 modal.close();if(prev===v)return;
 historyList.push({i,j,prev,t:turn});
 players[j].s[i]=v;if(prev===null)turn++;
 draw();if(turn===players.length*13)ranking();
}
function ranking(){
 popup('Classement',[...players].sort((a,b)=>total(b)-total(a)).map(p=>'<p class="line"><b>'+(1+players.filter(q=>total(q)>total(p)).length)+'. '+safe(p.name)+'</b>'+total(p)+' pts</p>').join(''));
}
function scores(d){
 const counts=Array.from({length:6},(_,i)=>d.filter(x=>x===i+1).length);
 const max=Math.max(...counts),s=sum(d),seq=[...new Set(d)].sort().join('');
 return [...counts.map((n,i)=>n*(i+1)),max>=3?s:0,max>=4?s:0,max===3&&counts.includes(2)?25:0,/1234|2345|3456/.test(seq)?30:0,/12345|23456/.test(seq)?40:0,max===5?50:0,s];
}
const valid=labels.map(()=>new Set([0]));
function collect(d,start){
 if(d.length===5){scores(d).forEach((v,i)=>valid[i].add(v));return}
 for(let k=start;k<=6;k++)collect([...d,k],k);
}
collect([],1);
function manual(i,j){
 const p=players[j];
 popup(labels[i],'<p>'+safe(p.name)+(p.s[i]===null?' · Choisis les points':' · Corriger les '+p.s[i]+' points')+'</p><div class="grid"></div>');
 for(const v of [...valid[i]].sort((a,b)=>a-b)){
 const b=document.createElement('button');b.textContent=v||'Barrer';b.onclick=()=>save(i,j,v);modal.lastChild.append(b);
 }
}
function dice(d){
 const j=turn%players.length,p=players[j],values=scores(d);
 popup('Mes dés','<p>'+safe(p.name)+' · '+d.length+' / 5</p><div class="line"><b>'+(d.join('　')||'Choisis chaque face')+'</b><button id="back" '+(d.length?'':'disabled')+'>↶</button></div><div class="grid '+(d.length<5?'faces':'options')+'"></div>');
 document.querySelector('#back').onclick=()=>dice(d.slice(0,-1));
 (d.length<5?labels.slice(0,6):labels).forEach((l,i)=>{
 const b=document.createElement('button');
 if(d.length<5){b.textContent=String.fromCharCode(9856+i);b.ariaLabel=l;b.onclick=()=>dice([...d,i+1])}
 else{
 if(p.s[i]!==null)return;
 b.innerHTML=l+'<b>'+(values[i]||'Barrer')+'</b>';b.onclick=()=>save(i,j,values[i]);
 }
 modal.lastChild.append(b);
 });
 modal.scrollTop=0;
}
document.querySelector('#help').onclick=()=>popup('Aide','<p>Lance tes dés physiques jusqu’à trois fois. Touche un ＋ pour noter les points ou saisis les cinq dés finaux et choisis une case. Barrer vaut zéro.</p><p>As à Six • somme des faces correspondantes. Dès 63 points, la prime de 35 est automatique.</p><p>Brelan et carré • au moins 3 ou 4 dés identiques, somme des 5 dés. Chance • somme des 5 dés.</p><p>Full • 3 + 2 différents, 25 points. Suites de 4 ou 5 faces consécutives • 30 ou 40 points. Yatzee • cinq identiques, 50 points, sans joker ni bonus supplémentaire.</p><p>Touche un score pour le corriger. Annuler revient sur la dernière saisie ou correction.</p>');
window.addEventListener('pageshow',e=>{if(e.persisted){modal.close();setup()}});
setup();
