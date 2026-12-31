
(function(){
'use strict';
const E=MA.esc,R=MA13Runtime,all=()=>MA.allFilms(),norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const defaults=()=>({time:'all',kind:'all',scope:'episode',universe:'all',character:'all',platform:'all',rewatch:false,allowSequels:false});
let state=defaults(),limit=6,surprise=null,lastSurprise=null;
const el=()=>document.getElementById('ma13-what');
const seriesBase=x=>norm(x.title.split(' · Temporada')[0]);
const season=x=>Number(x.title.match(/· Temporada\s+(\d+)/i)?.[1])||0;
const seen=x=>MA.status(x)==='seen';
const chains=[
 ['v003','v004','v009'],['v006','v008','v020','v037'],['v001','v010','v015','v042'],
 ['v007','v013','v022','v023','v047'],['v011','v012','r100','v039'],['v014','v021','v038'],
 ['v019','v032'],['v017','v035'],['v018','v029','v031','v045'],['v002','v040'],
 ['v048','v049','v050'],['v051','v053','r001','r002'],['r003','v052','v054'],
 ['v055','v056','v057'],['r025','r026','r027'],['r028','r029'],['r030','r031','r032'],
 ['r034','r035','r036'],['r064','r065'],['r184','r185','r186'],['r187','r188'],['r190','r191'],
 ['r153','r154'],['r168','r169','r170','r171','r172','r173'],['r201','r207','r208','r209'],
 ['r073','r075','r078','r083','r087','r088'],['r074','r078','r080','r085'],['r076','r078','r081'],
 ['r077','r078','r082'],['r075','r079','r084','r089'],['v026','v041','v046'],['v026','v032'],
 ['v020','v022'],['v022','v023'],['v023','v029'],['v023','v024'],['v023','v028'],['v023','v033'],
 ['v031','v032'],['v023','v043'],['v044','v047'],['v057','v047'],['r005','r006','r007','r008','r009','r010','r011'],
 ['v036','v040'],['v015','v016'],['v033','r086'],['r083','r087'],['r087','r089']
];
function prerequisites(x,items){
 const ix=new Map(items.map(y=>[y.id,y])),ids=new Set();
 for(const group of chains){const idx=group.indexOf(x.id);if(idx>0)group.slice(0,idx).forEach(id=>ids.add(id))}
 const n=season(x);if(n>1)items.filter(y=>seriesBase(y)===seriesBase(x)&&season(y)>0&&season(y)<n).forEach(y=>ids.add(y.id));
 return [...ids].map(id=>ix.get(id)).filter(y=>y&&y.initial!=='upcoming'&&!seen(y));
}
function providerName(n){return n==='Disney Plus'?'Disney+':n==='Amazon Prime Video'?'Prime Video':n==='Amazon Prime Video with Ads'?'Prime Video (con anuncios)':n}
function providers(){return [...new Set(Object.values(MA10Watch.data||{}).flatMap(d=>d.stream||[]))].sort((a,b)=>a.localeCompare(b,'es'))}
function candidates(){
 const items=all(),route=MA8.current('film',items,MA.profile()),active=route?.items.find(i=>i.initial!=='upcoming'&&!seen(i)),person=MA_DATA.characters.find(c=>c.slug===state.character);
 const ranks=new Map((route?.items||[]).map((x,i)=>[x.id,i]));
 return items.filter(x=>MA10Watch.availability(x)==='available'&&x.initial!=='upcoming'&&MA.status(x)!=='upcoming').flatMap(x=>{
  const st=MA.status(x),p=MA.progress(x),i=R.info(x,p,st),isSeries=i.series;
  if((!state.rewatch&&st==='seen')||(state.kind==='film'&&isSeries)||(state.kind==='series'&&!isSeries)||(state.universe!=='all'&&x.universe!==state.universe)||(person&&!person.media.includes(x.id))||!MA10Watch.matches(x,state.platform))return [];
  const pre=prerequisites(x,items);if(pre.length&&!state.allowSequels)return [];
  let duration=null,label='',episode=null;
  if(isSeries){
   if(state.scope==='season'){duration=st==='seen'?i.maxTotal:i.leftMax;label=duration?((st==='seen'?'Temporada completa':'Temporada pendiente')+' · '+(i.totalMin||i.leftMin!==null?'':'hasta ≈ ')+R.minutes(duration)):'Duración total sin verificar';}
   else{episode=st==='seen'?(i.total?1:null):i.next;duration=st==='seen'?(i.exact[0]??i.d?.range?.[1]??null):i.nextMax;label=episode?'Episodio '+episode+' · '+(duration?(i.exact[episode-1]?'':'hasta ≈ ')+R.minutes(duration):'Duración sin verificar'):'Episodios por verificar';}
  }else{duration=i.min;label=duration?R.minutes(duration):'Duración sin verificar'}
  if(state.time!=='all'&&(!duration||duration>Number(state.time)))return [];
  let score=(active?.id===x.id?1000:0)+(st==='watching'?450:0)+(pre.length?-500:0)+(duration?50:0)+(ranks.has(x.id)?Math.max(0,100-ranks.get(x.id)/2):0)+(x.priority==='Esencial'?30:0)+(st==='seen'?-80:0);
  const reason=pre.length?'Continuación: hay títulos previos pendientes':active?.id===x.id?'Siguiente en tu ruta activa':st==='watching'?'Continúa donde lo dejaste':st==='seen'?'Para volver a ver':ranks.has(x.id)?'Está en tu ruta activa':'Otra historia que encaja con tus filtros';
  return [{x,st,i,episode,duration,label,reason,score,pre,provider:(MA10Watch.data[x.id]?.stream||[]).map(providerName)}];
 }).sort((a,b)=>b.score-a.score||(a.x.year||9999)-(b.x.year||9999)||(a.duration||9999)-(b.duration||9999)||a.x.title.localeCompare(b.x.title,'es'));
}
const option=(v,label,selected)=>'<option value="'+E(v)+'" '+(String(v)===String(selected)?'selected':'')+'>'+E(label)+'</option>';
function select(key,label,opts){return '<label class="ma13-field"><span>'+label+'</span><select data-ma13-filter="'+key+'">'+opts.map(([v,n])=>option(v,n,state[key])).join('')+'</select></label>'}
function tile(rec,highlight=false){
 const x=rec.x,href=x.pos!==undefined?'./cine.html?film='+Number(x.pos):'./cine.html?item='+encodeURIComponent(x.id),safePath=x.poster&&/^art\/[c0-9]+\.(jpg|webp|png)$/.test(x.poster);
 return '<article class="ma13-rec '+(highlight?'ma13-picked':'')+'"><a class="ma13-rec-cover" href="'+E(href)+'" aria-label="Abrir ficha de '+E(x.title)+'">'+(safePath?'<img loading="lazy" src="'+E(x.poster)+'" alt="">':'<span>'+E(x.title)+'</span>')+'</a><div class="ma13-rec-text"><div class="ma13-rec-reason">'+E(rec.reason)+'</div><h3><a href="'+E(href)+'">'+E(x.title)+'</a></h3><p class="ma13-rec-meta">'+E(x.year||'Sin fecha')+' · '+E(x.format)+' · '+E(x.universe)+'</p><strong class="ma13-rec-time">'+E(rec.label)+'</strong>'+(rec.provider.length?'<p class="ma13-rec-provider">'+E(rec.provider.join(' · '))+'</p>':'<p class="ma13-rec-provider">Plataforma sin confirmar</p>')+'<a class="hub-link" href="'+E(href)+'">Abrir ficha ›</a></div></article>';
}
function results(){
 const a=candidates(),picked=surprise&&a.find(r=>r.x.id===surprise),shown=a.slice(0,limit);
 return '<div class="ma13-results-heading"><h2>'+(picked?'Tu elección':'Recomendaciones')+'</h2><span role="status">'+a.length+' '+(a.length===1?'opción':'opciones')+'</span></div>'+(picked?tile(picked,true)+'<h2 class="ma13-more-heading">Otras opciones</h2>':'')+(a.length?'<div class="ma13-rec-grid">'+shown.filter(r=>!picked||r.x.id!==picked.x.id).map(r=>tile(r)).join('')+'</div>'+(a.length>limit?'<button class="hub-link ma13-more" data-ma13-more>Ver más resultados</button>':''):'<section class="hub-panel ma13-empty"><h3>No hay títulos que encajen</h3><p>Prueba con más tiempo, otra plataforma o un universo distinto. Los títulos sin duración documentada se excluyen al fijar un límite de tiempo.</p><button class="hub-link" data-ma13-reset>Limpiar filtros</button></section>');
}
function view(){
 const a=all(),universes=[...new Set(a.map(x=>x.universe).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')),chars=MA_DATA.characters.slice().sort((a,b)=>a.name.localeCompare(b.name,'es')),advanced=state.scope!=='episode'||state.universe!=='all'||state.character!=='all'||state.platform!=='all'||state.rewatch||state.allowSequels;
 return '<section id="ma13-what"><div class="hub-heading"><h1>¿Qué ver?</h1><p>Encuentra una película o el siguiente episodio para el tiempo que tienes.</p></div><section class="hub-panel ma13-filters"><h2>¿De cuánto tiempo dispones?</h2><div class="ma13-time-options" role="group" aria-label="Tiempo disponible">'+[['30','30 min'],['60','1 h'],['90','1 h 30'],['120','2 h'],['180','3 h'],['all','Sin límite']].map(([v,n])=>'<button type="button" class="'+(state.time===v?'on':'')+'" data-ma13-time="'+v+'" aria-pressed="'+(state.time===v)+'">'+n+'</button>').join('')+'</div><div class="ma13-primary-filters">'+select('kind','Tipo de contenido',[['all','Todo'],['film','Películas, cortos y especiales'],['series','Series y animación por episodios']])+select('scope','Para las series',[['episode','Siguiente episodio'],['season','Temporada restante']])+'</div><details class="ma13-advanced" '+(advanced?'open':'')+'><summary>Más filtros</summary><div class="ma13-primary-filters">'+select('universe','Universo',[['all','Todos los universos'],...universes.map(u=>[u,u])])+select('character','Personaje',[['all','Cualquier personaje'],...chars.map(c=>[c.slug,c.name])])+select('platform','Plataforma en España',[['all','Todas'],['mine','Mis plataformas'],...providers().map(p=>[p,providerName(p)])])+'</div><label class="ma13-check"><input type="checkbox" data-ma13-toggle="rewatch" '+(state.rewatch?'checked':'')+'> Incluir títulos ya vistos</label><label class="ma13-check"><input type="checkbox" data-ma13-toggle="allowSequels" '+(state.allowSequels?'checked':'')+'> Permitir continuaciones con obras previas pendientes</label><p class="ma13-source">Las plataformas son las últimas comprobadas manualmente en España. La protección de orden cubre temporadas y secuelas identificadas; no garantiza todas las referencias cruzadas.</p></details><div class="ma13-filter-actions"><button type="button" class="hub-primary" data-ma13-surprise>Sorpréndeme</button><button type="button" class="hub-link" data-ma13-reset>Restablecer</button></div><p class="ma13-source">Priorizamos tu ruta activa y lo que tienes en curso. Los tiempos son de referencia, no incluyen descansos.</p></section><div id="ma13-results" aria-live="polite">'+results()+'</div></section>';
}
function refresh(){const r=document.getElementById('ma13-results');if(r)r.innerHTML=results()}
function reset(){state=defaults();limit=6;surprise=null;const r=el();if(r){r.outerHTML=view();el()?.querySelector('[data-ma13-time="all"]')?.focus()}}
document.addEventListener('change',e=>{
 const root=el(),t=e.target;if(!root||!root.contains(t))return;
 if(t.dataset.ma13Filter){state[t.dataset.ma13Filter]=t.value;limit=6;surprise=null;refresh()}
 if(t.dataset.ma13Toggle){state[t.dataset.ma13Toggle]=t.checked;limit=6;surprise=null;refresh()}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button'),root=el();if(!b||!root?.contains(b))return;
 if(b.dataset.ma13Time){state.time=b.dataset.ma13Time;limit=6;surprise=null;root.querySelectorAll('[data-ma13-time]').forEach(x=>{const on=x.dataset.ma13Time===state.time;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))});refresh()}
 if('ma13Reset' in b.dataset)reset();
 if('ma13More' in b.dataset){limit+=6;refresh()}
 if('ma13Surprise' in b.dataset){const a=candidates(),top=a.slice(0,Math.min(a.length,10)),pool=top.filter(r=>r.x.id!==lastSurprise);surprise=(pool.length?pool:top)[Math.floor(Math.random()*(pool.length||top.length))]?.x.id||null;lastSurprise=surprise;refresh();document.getElementById('ma13-results')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
});
window.MA13={view,candidates,prerequisites};
})();
