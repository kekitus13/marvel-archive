(function routesModule(){
'use strict';
const E=MA.esc, HOLD=1500;
const sortYear=(a,b)=>(Number(a.year)||9999)-(Number(b.year)||9999)||(a.pos??a.id??0)-(b.pos??b.id??0)||String(a.title).localeCompare(String(b.title),'es');
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const phases=MA_DATA.phase.flatMap(p=>p.ids);
const chronology=['v001','v002','v003','v004','v005','v006','v007','v008','v009','v010','v011','v012','v013','v014','v015','v016','v017','v018','v019','v020','v021','v022','v023','v029','v027','v030','v031','v032','v037','v035','v038','v039','v040','v042','v043'];
const xmenRelease=['v048','v049','v050','r003','v051','v052','v053','v055','r001','v054','v056','r002','r004','v057'];
function definitions(kind,items){
 const by=new Map(items.map(x=>[String(x.id),x])),out=[];
 const put=(id,name,group,desc,arr,source)=>{const a=arr.map(x=>typeof x==='object'?x:by.get(String(x))).filter(Boolean),unique=[...new Map(a.map(x=>[String(x.id),x])).values()];if(unique.length)out.push({id,name,group,desc,items:unique,source})};
 const years=items.slice().sort(sortYear);
 if(kind==='film'){
  put('ucm-release','UCM · orden de estreno','Para empezar','Recomendado si es tu primera vez: las películas por fases, siguiendo sus estrenos. Incluye la saga del Infinito y la del Multiverso.',phases,'https://www.disneyplus.com/explore/articles/marvel-movies-in-order');
  put('ucm-infinity','UCM · Saga del Infinito','Para empezar','Desde Iron Man hasta Spider-Man: Lejos de casa. Las películas de las fases 1–3, en orden de estreno.',MA_DATA.phase.slice(0,3).flatMap(x=>x.ids),'https://www.disneyplus.com/explore/articles/marvel-movies-in-order');
  put('xmen-release','X-Men y Deadpool · estreno','Para empezar','La saga de Fox y Deadpool, en orden de estreno. Recomendable para conocer las distintas continuidades sin mezclar sus líneas temporales.',xmenRelease);
  put('ucm-story','UCM · cronología narrativa','Órdenes y recorridos','Selección de películas de la continuidad principal ordenadas aproximadamente por el momento de la historia. Las realidades alternativas y algunas series quedan aparte; las escenas poscréditos pueden anticipar sucesos.',chronology,'https://www.disneyplus.com/es-es/browse/page-60f4707d-19bb-4c0c-9390-ab269137be50');
  put('ucm-multiverse','UCM · Saga del Multiverso','Órdenes y recorridos','Fases 4–6 en orden de estreno; incluye los títulos futuros anunciados del catálogo, sin contar estos como pendientes estrenados.',MA_DATA.phase.slice(3).flatMap(x=>x.ids),'https://www.disneyplus.com/explore/articles/marvel-movies-in-order');
  put('all-release','Todo Marvel · año de estreno','Órdenes y recorridos','El catálogo audiovisual completo de más antiguo a más reciente. Dentro de un mismo año el orden es orientativo, no una cronología de la historia.',years);
  put('original','Ruta original de 221 pasos','Órdenes y recorridos','La ruta completa anterior de Marvel Archive. Ideal para seguir ampliando el archivo si ya conoces el UCM.',items.filter(x=>x.order>0&&x.order<=221).sort((a,b)=>a.order-b.order));
  MA_DATA.xmen.forEach((g,i)=>put('fox-line-'+i,g.title,'Continuidades','Recorrido orientativo por esta rama; las películas de Fox contienen bifurcaciones y contradicciones.',g.ids));
  MA_DATA.phase.forEach((g,i)=>put('phase-'+i,g.title,'Fases UCM','Las películas de esta fase por orden de estreno.',g.ids,'https://www.disneyplus.com/explore/articles/marvel-movies-in-order'));
  [...new Set(items.map(x=>x.universe).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')).forEach(u=>put('universe:'+u,u,'Por universo','Títulos del mismo universo o familia de adaptaciones por año de estreno.',years.filter(x=>x.universe===u)));
 }else{
  put('origins','Empieza por los clásicos','Para empezar','Primeros tomos e historias de origen para conocer a los personajes. Selección de la Edad de Plata; no equivale a leer todos los números publicados.',[7,8,9,10,11,12,20,34,36,43]);
  put('mutant-start','Patrulla-X · primeros pasos','Para empezar','Del equipo original a la nueva generación: hitos de 1963, 1964 y 1975. Son referencias USA y no tomos consecutivos; consulta la edición física antes de comprar.',[20,84,30]);
  put('indie','Historias para leer por separado','Para empezar','Historias de autor y arcos que se pueden abordar con menos contexto previo. No siguen un único universo narrativo.',[15,13,14,19]);
  put('vengadores','Vengadores de Bendis · lectura','Rutas de lectura','De Desunidos a Asedio, pasando por Fuga, El Vigía, Dinastía de M y Civil War. Selección de hitos con saltos y series complementarias no incluidas.',[0,1,2,3,4,5,6]);
  put('mutants','Patrulla-X · grandes etapas','Rutas de lectura','Recorrido por hitos mutantes, ordenado por publicación; incluye orígenes, sagas y series derivadas. No es una guía número a número.',[20,84,30,21,22,27,16,25,74,23,24,29,96,97,26,28]);
  put('spider','Spider-Man · hitos','Rutas de lectura','Una selección histórica desde los primeros números hasta el Spider-Verse. Algunas historias retrospectivas se leen por año de publicación, no por el año de los hechos.',[10,102,101,42,81,41,83,40,103,13,82]);
  put('events','Grandes eventos · publicación','Rutas de lectura','Eventos y cruces seleccionados, desde El Guantelete del Infinito hasta Secret Wars (2015). Conviene completar los arcos previos de cada evento.',[17,3,4,5,6,18]);
  put('publication','Todo Marvel · año original','Órdenes y recorridos','Todo el catálogo por año de la publicación original USA. Cuando coinciden varios cómics en un año, el orden es aproximado. No es una cronología interna de la Tierra-616.',years);
  put('personal-owned','Tu estantería · por año','Órdenes y recorridos','Solo tus cómics en propiedad, ordenados por año original. No cambia lo que tienes ni lo que deseas.',years.filter(x=>x.own));
  put('alternate','Otros universos y futuros','Universos y variantes','Selección de historias fuera de la continuidad principal, realidades alternativas y futuros posibles; sin una cronología común.',[58,71,59,28,67,39,82]);
  [...new Set(items.map(x=>x.series).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')).forEach(u=>put('collection:'+u,u,'Por colección','Cómics de esta colección editorial por año original. Las ediciones españolas pueden reunir varios números USA.',years.filter(x=>x.series===u)));
 }
 return out;
}
function current(kind,items,who=MA.profile()){
 const routes=definitions(kind,items),prefs=MA.prefs(),chosen=kind==='film'?prefs.routeFilm?.[who]:prefs.routeComic;
 const def=kind==='film'?(Object.keys(MA.cine().progress?.[who]||{}).length?'original':'ucm-release'):'origins';
 return routes.find(x=>x.id===chosen)||routes.find(x=>x.id===def)||routes[0];
}
function choose(kind,id,items,who=MA.profile()){
 if(!definitions(kind,items).some(x=>x.id===id))return false;
 const p=MA.prefs();return MA.setPrefs(kind==='film'?{routeFilm:{...(p.routeFilm||{}),[who]:id}}:{routeComic:id});
}
function selection(kind,items,route){
 const routes=definitions(kind,items),groups=[...new Set(routes.map(x=>x.group))];
 return `<label class="ma-route-select"><span>Elige tu ruta</span><select data-ma-route-select aria-label="Elige tu ruta">${groups.map(g=>`<optgroup label="${E(g)}">${routes.filter(x=>x.group===g).map(x=>`<option value="${E(x.id)}" ${x.id===route?.id?'selected':''}>${E(x.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
}
const available=(kind,x)=>kind==='comic'||x.initial!=='upcoming';
function count(kind,route,done){const a=(route?.items||[]).filter(x=>available(kind,x));return {total:a.length,done:a.filter(done).length,next:a.find(x=>!done(x))};}
function shortcut(kind,items,route,done){
 const s=count(kind,route,done),pct=s.total?Math.round(s.done/s.total*100):0;
 return `<div class="ma-route-summary"><div class="ma-route-summary-copy"><div class="ma-route-kicker">Ruta activa</div><h3>${E(route?.name||'Elige un recorrido')}</h3><div class="ma-route-summary-meta">${s.done}/${s.total} ${kind==='film'?'vistos':'leídos'} · ${pct}%</div><div class="ma-route-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemax="100" aria-label="Progreso de ruta"><i style="width:${pct}%"></i></div>${s.next?`<p>Siguiente: <strong>${E(s.next.title)}</strong></p>`:''}</div><div class="ma-route-summary-actions"><button class="ma-route-primary" type="button" data-ma-open-routes>Ver ruta</button>${s.next?`<button class="ma-route-secondary" type="button" data-ma-next="${E(s.next.id)}">${kind==='film'?'Continuar viendo':'Continuar leyendo'}</button>`:''}</div></div>`;
}
function routePage(kind,items,route,done,row,opts={}){
 const s=count(kind,route,done),pct=s.total?Math.round(s.done/s.total*100):0,rs=definitions(kind,items),common=rs.filter(x=>x.group==='Para empezar');
 const filtered=(route?.items||[]).map((x,i)=>({x,i})).filter(({x})=>!opts.onlyPending||(!done(x)&&available(kind,x)));
 return `<div class="ma-route-head"><div><h1>${kind==='film'?'Rutas de cine y series':'Rutas de lectura'}</h1><p>${kind==='film'?'Elige el orden que prefieras para recorrer Marvel.':'Encuentra un punto de partida y avanza por sagas, personajes y colecciones.'}</p></div></div><div class="ma-route-start">${common.map(r=>`<button type="button" data-ma-route-id="${E(r.id)}" aria-pressed="${route?.id===r.id}" class="ma-route-choice ${route?.id===r.id?'on':''}"><strong>${E(r.name)}</strong><small>${r.items.length} ${kind==='film'?'títulos':'cómics'}</small><span>${E(r.desc)}</span></button>`).join('')}</div>${selection(kind,items,route)}<div class="ma-route-detail"><div class="ma-route-detail-top"><div><div class="ma-route-kicker">Tu recorrido</div><h2>${E(route?.name||'Sin títulos')}</h2><p>${E(route?.desc||'')}</p>${route?.source?`<a href="${E(route.source)}" target="_blank" rel="noopener noreferrer">Referencia de orden ↗</a>`:''}</div><div class="ma-route-score"><b>${s.done}/${s.total}</b><span>${pct}% completado</span></div></div><div class="ma-route-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemax="100" aria-label="Progreso de ruta"><i style="width:${pct}%"></i></div>${s.next?`<div class="ma-route-next"><div><small>Siguiente por terminar</small><strong>${E(s.next.title)}</strong></div><button class="ma-route-primary" type="button" data-ma-next="${E(s.next.id)}">Abrir ficha ›</button></div>`:'<p>¡Has completado todos los títulos disponibles de este recorrido!</p>'}<div class="ma-route-tools"><div class="ma-route-toggle"><button type="button" data-ma-route-filter="all" aria-pressed="${!opts.onlyPending}">Todos</button><button type="button" data-ma-route-filter="pending" aria-pressed="${!!opts.onlyPending}">Solo pendientes</button></div><small>${filtered.length} títulos · Mantén pulsado 1,5 s o toca ✓.</small></div><div class="ma-route-list">${filtered.map(({x,i})=>`<div class="ma-route-item"><span class="ma-route-number">${i+1}</span>${row(x)}</div>`).join('')||'<p class="ma-route-empty">No quedan títulos pendientes en esta ruta.</p>'}</div></div>`;
}
function quickMarkup(kind,id,title,done,upcoming,mode='poster'){
 if(upcoming)return '';
 return done?`<span class="ma-quick-marked ${mode==='row'?'row-mark':''}" aria-label="${kind==='film'?'Vista':'Leído'}">✓${mode==='row'?'':''}</span>`:`<button type="button" class="ma-quick-action ${mode==='row'?'row-mark':''}" data-ma-quick="${E(id)}" aria-label="Marcar ${kind==='film'?'como visto':'como leído'}: ${E(title)}" title="Marcar ${kind==='film'?'vista':'leído'}">✓</button>`;
}
function wrap(kind,html,x,done,mode='poster'){const up=kind==='film'&&x.initial==='upcoming'&&!done;return `<div class="ma-quick-shell ${mode==='row'?'ma-quick-row':''}">${html}${quickMarkup(kind,x.id,x.title,done,up,mode)}</div>`}
let undoTimer;
function feedback(message,undo){
 clearTimeout(undoTimer);let el=document.getElementById('ma-quick-feedback');if(!el){el=document.createElement('div');el.id='ma-quick-feedback';el.className='ma-quick-feedback';el.setAttribute('role','status');document.body.appendChild(el)}el.innerHTML=`<span>${E(message)}</span>${undo?'<button type="button">Deshacer</button>':''}`;el.hidden=false;if(undo)el.querySelector('button').onclick=()=>{el.hidden=true;undo()};undoTimer=setTimeout(()=>el.hidden=true,8500)
}
function bindPress(root,mark){
 let start=null,blockedUntil=0,pressed=false,timer;
 const clear=()=>{clearTimeout(timer);if(start){start.el.classList.remove('ma-holding');start=null}};
 const begin=(el,x,y,id,touch)=>{clear();pressed=false;if(!el||el.dataset.maHold==='')return;start={id:el.dataset.maHold,el,x,y,pid:id,touch};el.classList.add('ma-holding');timer=setTimeout(()=>{if(!start||!start.el.isConnected)return clear();const item=start.id;clear();pressed=true;blockedUntil=Date.now()+900;mark(item)},HOLD)};
 const moved=(x,y)=>{if(start&&Math.hypot(x-start.x,y-start.y)>11)clear()};
 const finish=()=>{clear();if(pressed){blockedUntil=Date.now()+500;pressed=false}};
 root.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||!e.isPrimary||e.button!==0||e.target.closest('[data-ma-quick]'))return;begin(e.target.closest('[data-ma-hold]'),e.clientX,e.clientY,e.pointerId,false)},true);
 document.addEventListener('pointermove',e=>{if(start&&!start.touch&&e.pointerId===start.pid)moved(e.clientX,e.clientY)},{passive:true,capture:true});
 document.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')finish()},true);
 document.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch'){clear();pressed=false}},true);
 root.addEventListener('touchstart',e=>{if(e.touches.length!==1||e.target.closest('[data-ma-quick]')){clear();return}const t=e.changedTouches[0];begin(e.target.closest('[data-ma-hold]'),t.clientX,t.clientY,t.identifier,true)},{passive:true,capture:true});
 document.addEventListener('touchmove',e=>{if(start?.touch){const t=Array.from(e.touches).find(x=>x.identifier===start.pid);if(e.touches.length!==1||!t)clear();else moved(t.clientX,t.clientY)}},{passive:true,capture:true});
 document.addEventListener('touchend',e=>{if(!e.touches.length)finish()},{passive:true,capture:true});
 document.addEventListener('touchcancel',()=>{clear();pressed=false},{passive:true,capture:true});
 root.addEventListener('contextmenu',e=>{if(e.target.closest('[data-ma-hold]'))e.preventDefault()},true);
 root.addEventListener('dragstart',e=>{if(e.target.closest('[data-ma-hold]')){clear();e.preventDefault()}},true);
 root.addEventListener('click',e=>{if(Date.now()<blockedUntil&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();return}const button=e.target.closest('[data-ma-quick]');if(button){e.preventDefault();e.stopImmediatePropagation();mark(button.dataset.maQuick)}},true);
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);document.addEventListener('scroll',()=>{if(start?.touch)clear()},{passive:true,capture:true});
}
function position(kind,route,item){if(!route)return '';const i=route.items.findIndex(x=>String(x.id)===String(item.id));return `<div class="ma-route-ficha"><div><small>Ruta activa · ${E(route.name)}</small><strong>${i>=0?'Paso '+(i+1)+' de '+route.items.length:'Fuera de este recorrido'}</strong></div><a class="ma-route-ficha-link" href="${kind==='film'?'./cine.html?view=rutas':'./?view=rutas'}">Ver ruta ›</a></div>`}
window.MA8={definitions,current,choose,selection,count,shortcut,routePage,wrap,quickMarkup,feedback,bindPress,position};
})();
