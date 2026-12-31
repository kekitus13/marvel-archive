(function routesModule(){
'use strict';
const E=MA.esc, HOLD=1500;
const sortYear=(a,b)=>(Number(a.year)||9999)-(Number(b.year)||9999)||(a.pos??a.id??0)-(b.pos??b.id??0)||String(a.title).localeCompare(String(b.title),'es');
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const phases=MA_DATA.phase.flatMap(p=>p.ids);
const chronology=['v001','v002','v003','v004','v005','v006','v007','v008','v009','v010','v011','v012','v013','v014','v015','v016','v017','v018','v019','v020','v021','v022','v023','v029','v027','v030','v031','v032','v037','v035','v038','v039','v040','v042','v043'];
const xmenRelease=['v048','v049','v050','r003','v051','v052','v053','v055','r001','v054','v056','r002','r004','v057'];
// Editorial route, assembled only from stable catalogue IDs. Seasons count as one step.
const GUIDE_CHAPTERS=[["origins","El nacimiento del UCM","2008–2012 · Fase 1","Empieza aquí. Conoce a los héroes que ponen en marcha la saga.",["v003","v005","v004","v006","v001","r105","r106","v007","r107"]],["infinity2","El universo se expande","2013–2015 · Fase 2","Películas y primeros complementos de la historia del UCM.",["v009","r108","v008","r109","v010","r113","v011","r111","v013","r114","v014"]],["infinity3","La Saga del Infinito","2016–2019 · Fase 3","Sigue las películas en estreno hasta el cierre de la primera gran saga.",["v015","v019","v012","v018","v020","v017","v022","v021","v002","v023","v029"]],["tv","Las historias de televisión","Series vinculadas y derivadas · 2015–2020","Ampliación de las historias de Marvel Television, algunas de continuidad discutida. Se agrupan por temporadas completas y no intercalan episodios entre películas.",["r112","r115","r116","r117","r118","r119","r120","r121","r122","r123","r124","r125","r126","r127","r110"]],["street","Los héroes de Nueva York","Defenders y series de Marvel Television","Conoce a los personajes urbanos antes de sus historias recientes. Sigue el estreno de las temporadas de Netflix.",["r073","r074","r075","r076","r077","r078","r079","r080","r081","r082","r083","r084","r085"]],["legacy","Los otros universos","Fox, Sony, 4 Fantásticos y cine de legado","Antes de entrar en el Multiverso, conoce sus principales adaptaciones anteriores. No forman una única continuidad.",["v048","v049","v050","r003","v051","v052","v053","v055","r001","v054","v056","r002","r004","r025","r026","r027","r028","r029","r064","r065","r066","r184","r185","r186","r187","r188","r192","r193","r194","r189","r190","r191","r195","r196","r197","r034","r030"]],["multiverse4","Comienza el Multiverso","2021–2022 · Fase 4","Películas, series y especiales de Marvel Studios en un orden de visionado basado en sus estrenos.",["v026","v028","v024","v016","r090","v027","r035","v030","v033","v031","v034","v032","v036","v037","r101","r096","r099","v035","r100","r037"]],["mutant-animation","Mutantes y otros multiversos","Animaciones y realidades alternativas","Prepara los cruces de la siguiente etapa. Continúa la serie clásica de X-Men antes de X-Men ’97 y descubre otras versiones de Spider-Man.",["r005","r006","r007","r008","r009","r010","r031","r032","r038","r039"]],["multiverse5","El Multiverso se amplía","2023–2025 · Fase 5","Historias nuevas, series y cruces, siguiendo un orden de estreno orientativo.",["v038","v039","r098","r102","v025","v040","r091","r086","v057","r036","v041","r092","r047","v042","r087","v043","r095"]],["multiverse6","Los grandes cruces","2025–2026 · Fase 6","Continúa con las películas y temporadas recientes hasta el último gran estreno registrado.",["v044","r094","r093","r097","r088","r089","r011","r033","v045","v046","v047"]],["future","Próximos estrenos","2027 en adelante","Anuncios del catálogo. No cuentan como pendientes de visionado hasta su estreno.",["f001","f002","f003","f004","f005","f006","f007","f008","f009"]]];
const ESSENTIAL_IDS=new Set(["v003","v005","v004","v006","v001","v007","v009","v008","v010","v011","v013","v014","v015","v019","v012","v018","v020","v017","v022","v021","v002","v023","v029","r073","r074","r075","r076","r077","r078","r083","v048","v049","v050","v051","v053","r001","r002","v054","v055","v056","r025","r026","r027","r028","r029","r064","r065","r066","v026","v028","v024","v016","r090","v027","v030","v033","v031","v034","v032","v036","v037","v035","r100","v038","v039","v025","v040","r086","v057","v041","v042","r087","v043","r095","v044","r088","v045","v046","v047","f005"]);
const GUIDE_TITLE='Marvel de principio a fin';
function guideDefinitions(items,put){
 const map=new Map(items.map(x=>[x.id,x]));
 const build=(data)=>data.map(([id,title,period,desc,ids])=>({id,title,period,desc,items:ids.map(x=>map.get(x)).filter(Boolean)})).filter(c=>c.items.length);
 const stages=build(GUIDE_CHAPTERS),main=stages.flatMap(c=>c.items),mainIds=new Set(main.map(x=>x.id));
 const extraGroups=[
  ['extras-xmen','Archivo mutante','Animación y TV de otras continuidades','X-Men y sus series derivadas.'],
  ['extras-spider','Más Spider-Man','Series y animación','Versiones y adaptaciones independientes.'],
  ['extras-four','Más 4 Fantásticos','Animación y otras versiones','Descubre las distintas adaptaciones del equipo.'],
  ['extras-avengers','Más Vengadores','Series animadas','Producciones animadas de los Vengadores y sus integrantes.'],
  ['extras-animation','Más animación Marvel','Películas, series y especiales','Otras versiones animadas del universo Marvel.'],
  ['extras-history','Archivo histórico y otros títulos','Cine, TV y materiales adicionales','Adaptaciones históricas, recapitulaciones y documentales; no son necesarios para seguir la historia principal.']
 ];
 const family=x=>x.universe==='X-Men animado y TV'?'extras-xmen':x.universe==='Spider-Man animado'||x.universe==='Spider-Man · Sony'?'extras-spider':x.universe==='4 Fantásticos · legado'?'extras-four':x.universe==='Vengadores animados'?'extras-avengers':x.universe==='Marvel animado'||x.universe==='Marvel · Animación clásica'?'extras-animation':'extras-history';
 const remaining=items.filter(x=>!mainIds.has(x.id)&&x.initial!=='upcoming').sort(sortYear);
 const extra=extraGroups.map(([id,title,period,desc])=>({id,title,period,desc,items:remaining.filter(x=>family(x)===id)})).filter(c=>c.items.length);
 const future=items.filter(x=>x.initial==='upcoming'&&!mainIds.has(x.id)).sort(sortYear);
 const futureStage=stages.find(c=>c.id==='future');const complete=[...stages.filter(c=>c.id!=='future'),...extra,...(futureStage||future.length?[{...(futureStage||{id:'future',title:'Próximos estrenos',period:'Futuro',desc:'Anuncios del catálogo.'}),items:[...(futureStage?.items||[]),...future]}]:[])];
 const essentials=stages.map(c=>({...c,items:c.items.filter(x=>ESSENTIAL_IDS.has(x.id))})).filter(c=>c.items.length);
 const source='https://www.disneyplus.com/explore/articles/marvel-movies-in-order';
 put('marvel-main',GUIDE_TITLE,'Recomendación principal','El recorrido guiado completo: empieza con Iron Man, sigue las películas y temporadas del UCM, conoce los universos conectados y llega a los estrenos más recientes. Las historias complementarias se agrupan en etapas para no mezclar continuidades.',main,source,stages);
 put('marvel-essential','Marvel · los imprescindibles','Alternativas principales','Una selección editorial más corta de películas, series y cruces importantes. Si dispones de poco tiempo, comienza por aquí; también puedes ampliar la ruta más adelante.',essentials.flatMap(c=>c.items),source,essentials);
 put('marvel-complete','Marvel · todo el catálogo','Alternativas principales','La ruta principal más toda la animación, películas, series, especiales y adaptaciones históricas del archivo. Para completar el catálogo, no como una única cronología narrativa.',complete.flatMap(c=>c.items),null,complete);
}
function definitions(kind,items){
 const by=new Map(items.map(x=>[String(x.id),x])),out=[];
 const put=(id,name,group,desc,arr,source,chapters)=>{const a=arr.map(x=>typeof x==='object'?x:by.get(String(x))).filter(Boolean),unique=[...new Map(a.map(x=>[String(x.id),x])).values()];if(unique.length)out.push({id,name,group,desc,items:unique,source,chapters})};
 const years=items.slice().sort(sortYear);
 if(kind==='film'){
  guideDefinitions(items,put);
  put('ucm-release','Solo películas del UCM · estreno','Otras formas de verlo','Todas las películas del UCM por fases y estreno. No incluye las series; elige Marvel de principio a fin para verlas integradas.',phases,'https://www.disneyplus.com/explore/articles/marvel-movies-in-order');
  put('ucm-infinity','Solo películas · Saga del Infinito','Por saga','Desde Iron Man hasta Spider-Man: Lejos de casa. Las películas de las fases 1–3, en orden de estreno.',MA_DATA.phase.slice(0,3).flatMap(x=>x.ids),'https://www.disneyplus.com/explore/articles/marvel-movies-in-order');
  put('xmen-release','X-Men y Deadpool · estreno','Por saga','La saga de Fox y Deadpool, en orden de estreno. Recomendable para conocer las distintas continuidades sin mezclar sus líneas temporales.',xmenRelease);
  put('ucm-story','UCM · cronología narrativa de películas','Otras formas de verlo','Selección de películas de la continuidad principal ordenadas aproximadamente por el momento de la historia. Las realidades alternativas y algunas series quedan aparte; las escenas poscréditos pueden anticipar sucesos.',chronology,'https://www.disneyplus.com/es-es/browse/page-60f4707d-19bb-4c0c-9390-ab269137be50');
  put('ucm-multiverse','Solo películas · Saga del Multiverso','Por saga','Fases 4–6 en orden de estreno; incluye los títulos futuros anunciados del catálogo, sin contar estos como pendientes estrenados.',MA_DATA.phase.slice(3).flatMap(x=>x.ids),'https://www.disneyplus.com/explore/articles/marvel-movies-in-order');
  put('all-release','Todo Marvel · año de estreno','Otras formas de verlo','El catálogo audiovisual completo de más antiguo a más reciente. Dentro de un mismo año el orden es orientativo, no una cronología de la historia.',years);
  put('original','Ruta original de 221 pasos','Archivo y rutas anteriores','La ruta completa anterior de Marvel Archive. Ideal para seguir ampliando el archivo si ya conoces el UCM.',items.filter(x=>x.order>0&&x.order<=221).sort((a,b)=>a.order-b.order));
  MA_DATA.xmen.forEach((g,i)=>put('fox-line-'+i,g.title,'Continuidades','Recorrido orientativo por esta rama; las películas de Fox contienen bifurcaciones y contradicciones.',g.ids));
  MA_DATA.phase.forEach((g,i)=>put('phase-'+i,g.title,'Fases UCM','Las películas de esta fase por orden de estreno.',g.ids,'https://www.disneyplus.com/explore/articles/marvel-movies-in-order'));
  [...new Set(items.map(x=>x.universe).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')).forEach(u=>put('universe:'+u,u,'Por universo','Títulos del mismo universo o familia de adaptaciones por año de estreno.',years.filter(x=>x.universe===u)));
 }else{
  const catalog=items.filter(MA14.isSpanish),bm=catalog.filter(x=>x.series==='Biblioteca Marvel').sort((a,b)=>a.collectionNo-b.collectionNo);
  const family=(name)=>catalog.filter(x=>x.family===name).sort((a,b)=>a.volume-b.volume);
  const ids=a=>a.map(id=>MA14.resolve(id,catalog)).filter(x=>x&&MA14.isSpanish(x));
  put('origins','Biblioteca Marvel · desde el principio','Para empezar','Lee los tomos españoles siguiendo el orden de la colección. Puedes elegir también un personaje para continuar solo esa serie.',bm);
  put('mutant-start','Patrulla-X · tomos en orden','Para empezar','Los tomos de Biblioteca Marvel de la Patrulla-X original, en orden consecutivo.',family('La Patrulla-X'));
  put('fantastic-four','Los 4 Fantásticos · tomos en orden','Para empezar','Desde el primer tomo de los clásicos hasta el último de Biblioteca Marvel.',family('Los 4 Fantásticos'));
  put('indie','Historias para leer por separado','Para empezar','Selección de tomos españoles que pueden leerse con menos contexto previo.',ids([15,13,14,19]));
  put('ultimate-2024','Nuevo Universo Ultimate · Spider-Man','Para empezar','Comienza por Ultimate Invasion si quieres el contexto del nuevo universo y sigue los tomos publicados de Spider-Man.',ids([2023,2021,2022]));
  const na=family('Los Nuevos Vengadores'),byVol=n=>na.find(b=>b.volume===n);
  put('vengadores','Vengadores de Bendis · lectura','Rutas de lectura','Desunidos, los tomos consecutivos de Los Nuevos Vengadores y los principales eventos en un orden orientativo; no incluye todos los cruces.',[...ids([0]),byVol(1),byVol(2),...ids([3]),byVol(3),byVol(4),...ids([4]),byVol(5),byVol(6),byVol(7),byVol(8),...ids([5]),byVol(9),byVol(10),byVol(11),byVol(12),...ids([6]),byVol(13),byVol(14),byVol(15),byVol(16)].filter(Boolean));
  put('mutants','Patrulla-X · grandes etapas','Rutas de lectura','Selección de ediciones españolas de los orígenes y grandes etapas mutantes. Los saltos no son una lectura completa.',[...family('La Patrulla-X'),...ids([21,22,16,27,24,26,28])]);
  put('spider','Spider-Man · clásicos','Rutas de lectura','La colección clásica española por tomos consecutivos, seguida de una historia independiente.',[...family('El Asombroso Spiderman'),...ids([13])]);
  put('events','Grandes eventos · publicación','Rutas de lectura','Eventos y cruces en ediciones recopilatorias españolas, por publicación original.',ids([2020,17,3,4,5,6,18]));
  put('publication','Todo Marvel · año original','Órdenes y recorridos','Ediciones españolas ordenadas por fecha de los cómics originales, no por el año de edición española.',catalog.slice().sort(sortYear));
  put('personal-owned','Tu estantería · por año','Órdenes y recorridos','Solo tus cómics en propiedad, con las fichas anteriores conservadas.',years.filter(x=>x.own));
  put('alternate','Otros universos y futuros','Universos y variantes','Historias de realidades alternativas en ediciones españolas.',ids([2023,2021,2022,28]));
  [...new Set(catalog.map(x=>x.family).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')).forEach(u=>put('family:'+u,u+' · tomos en orden','Por personaje o serie','Tomos de la misma serie editorial en orden consecutivo.',family(u)));
  [...new Set(catalog.map(x=>x.series).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')).forEach(u=>put('collection:'+u,u,'Por colección','Ediciones españolas de esta colección editorial.',u==='Biblioteca Marvel'?bm:catalog.filter(x=>x.series===u).sort(MA14.sort)));

 }
 return out;
}
function current(kind,items,who=MA.profile()){
 const routes=definitions(kind,items),prefs=MA.prefs(),chosen=kind==='film'?prefs.routeFilm?.[who]:prefs.routeComic;
 const def=kind==='film'?'marvel-main':'origins';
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
function basicRoutePage(kind,items,route,done,row,opts={}){
 const s=count(kind,route,done),pct=s.total?Math.round(s.done/s.total*100):0,rs=definitions(kind,items),common=rs.filter(x=>x.group==='Para empezar');
 const filtered=(route?.items||[]).map((x,i)=>({x,i})).filter(({x})=>!opts.onlyPending||(!done(x)&&available(kind,x)));
 return `<div class="ma-route-head"><div><h1>${kind==='film'?'Rutas de cine y series':'Rutas de lectura'}</h1><p>${kind==='film'?'Elige el orden que prefieras para recorrer Marvel.':'Encuentra un punto de partida y avanza por sagas, personajes y colecciones.'}</p></div></div><div class="ma-route-start">${common.map(r=>`<button type="button" data-ma-route-id="${E(r.id)}" aria-pressed="${route?.id===r.id}" class="ma-route-choice ${route?.id===r.id?'on':''}"><strong>${E(r.name)}</strong><small>${r.items.length} ${kind==='film'?'títulos':'cómics'}</small><span>${E(r.desc)}</span></button>`).join('')}</div>${selection(kind,items,route)}<div class="ma-route-detail"><div class="ma-route-detail-top"><div><div class="ma-route-kicker">Tu recorrido</div><h2>${E(route?.name||'Sin títulos')}</h2><p>${E(route?.desc||'')}</p>${route?.source?`<a href="${E(route.source)}" target="_blank" rel="noopener noreferrer">Referencia de orden ↗</a>`:''}</div><div class="ma-route-score"><b>${s.done}/${s.total}</b><span>${pct}% completado</span></div></div><div class="ma-route-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemax="100" aria-label="Progreso de ruta"><i style="width:${pct}%"></i></div>${s.next?`<div class="ma-route-next"><div><small>Siguiente por terminar</small><strong>${E(s.next.title)}</strong></div><button class="ma-route-primary" type="button" data-ma-next="${E(s.next.id)}">Abrir ficha ›</button></div>`:'<p>¡Has completado todos los títulos disponibles de este recorrido!</p>'}<div class="ma-route-tools"><div class="ma-route-toggle"><button type="button" data-ma-route-filter="all" aria-pressed="${!opts.onlyPending}">Todos</button><button type="button" data-ma-route-filter="pending" aria-pressed="${!!opts.onlyPending}">Solo pendientes</button></div><small>${filtered.length} títulos · Toca ✓ o mantén pulsado 1,5 s para marcar o desmarcar.</small></div><div class="ma-route-list">${filtered.map(({x,i})=>`<div class="ma-route-item"><span class="ma-route-number">${i+1}</span>${row(x)}</div>`).join('')||'<p class="ma-route-empty">No quedan títulos pendientes en esta ruta.</p>'}</div></div>`;
}
function mainShortcut(items,route,done){
 const main=definitions('film',items).find(x=>x.id==='marvel-main'),s=count('film',main,done),active=route?.id==='marvel-main';
 return `<div class="ma-guide-shortcut"><div><span class="ma-guide-tag">RUTA PRINCIPAL</span><strong>${E(main.name)}</strong><small>Películas y series · ${s.total} estrenadas · ${s.done} vistas</small></div><button class="ma-route-primary" type="button" data-ma-feature-guide>${active?'Ver recorrido':'Seguir ruta'}</button></div>`;
}
function routePage(kind,items,route,done,row,opts={}){
 if(kind!=='film')return basicRoutePage(kind,items,route,done,row,opts);
 const rs=definitions(kind,items),main=rs.find(x=>x.id==='marvel-main'),essential=rs.find(x=>x.id==='marvel-essential'),complete=rs.find(x=>x.id==='marvel-complete');
 const s=count(kind,route,done),pct=s.total?Math.round(s.done/s.total*100):0;
 const stageData=(route?.chapters||[]).map(c=>({...c,stats:count(kind,c,done)}));
 const nextStage=stageData.find(c=>c.stats.next)||stageData[0],selected=stageData.find(c=>c.id===opts.stage)||nextStage;
 const rowIndex=new Map((route?.items||[]).map((x,i)=>[x.id,i+1]));
 const filter=x=>!opts.onlyPending||(!done(x)&&available(kind,x));
 const showRows=arr=>arr.filter(filter).map(x=>`<div class="ma-route-item"><span class="ma-route-number">${rowIndex.get(x.id)}</span>${row(x)}</div>`).join('')||'<p class="ma-route-empty">No quedan títulos pendientes aquí.</p>';
 function choice(r,heading,desc){const n=count(kind,r,done);return `<button type="button" class="ma-guide-alt ${route?.id===r.id?'on':''}" data-ma-route-id="${E(r.id)}" aria-pressed="${route?.id===r.id}"><strong>${heading}</strong><small>${n.total} estrenados</small><span>${desc}</span></button>`;}
 const mainStats=count(kind,main,done);
 const mainArt=['v003','v007','v047'].map(id=>items.find(x=>x.id===id)).filter(x=>x?.poster).map(x=>`<img src="${E(x.poster)}" alt="" loading="lazy">`).join('');
 const primary=`<button class="ma-guide-primary ${route?.id===main.id?'on':''}" data-ma-route-id="marvel-main" aria-pressed="${route?.id===main.id}" type="button"><div class="ma-guide-art" aria-hidden="true">${mainArt}</div><div class="ma-guide-copy"><span class="ma-guide-tag">RECOMENDADA · EMPIEZA AQUÍ</span><strong>${E(main.name)}</strong><span>De Iron Man al presente. Películas, series, especiales y universos conectados, ordenados por etapas.</span><small>${mainStats.total} estrenados · ${main.chapters.length} etapas · ${mainStats.done} vistos</small><span class="ma-guide-cta">${route?.id===main.id?'✓ Ruta activa':'Elegir ruta principal ›'}</span></div></button>`;
 const moreActive=!['marvel-main','marvel-essential','marvel-complete'].includes(route?.id);
 const switcher=`<details class="ma-guide-more" ${moreActive?'open':''}><summary>Otras rutas: solo películas, cronología, sagas y universos</summary>${selection(kind,items,route)}</details>`;
 const stagePicker=stageData.length?`<div class="ma-stage-heading"><div><h3>Etapas del recorrido</h3><p>Elige una etapa o sigue desde donde lo dejaste.</p></div></div><label class="ma-stage-select"><span>Etapa actual</span><select data-ma-stage-select aria-label="Etapa actual"><option value="all" ${opts.stage==='all'?'selected':''}>Ver todas las etapas</option>${stageData.map((c,i)=>`<option value="${E(c.id)}" ${opts.stage!=='all'&&c.id===selected?.id?'selected':''}>${i+1}. ${E(c.title)} · ${c.stats.total?c.stats.done+'/'+c.stats.total:'Próximamente'}</option>`).join('')}</select></label><details class="ma-stage-overview"><summary>Ver mapa de las ${stageData.length} etapas y su progreso</summary><div class="ma-stage-grid">${stageData.map((c,i)=>{const doneAll=c.stats.total>0&&c.stats.done===c.stats.total,active=opts.stage!=='all'&&c.id===selected?.id;const next=c.id===nextStage?.id&&!!nextStage.stats.next;return `<button class="ma-stage ${active?'on':''}" data-ma-stage="${E(c.id)}" aria-pressed="${active}" type="button"><span class="ma-stage-n">${doneAll?'✓':i+1}</span><div><strong>${E(c.title)}</strong><small>${E(c.period)} · ${c.stats.total?c.stats.done+'/'+c.stats.total+' vistos':c.items.length+' futuros'}${next?' · Siguiente etapa':''}</small></div><span class="ma-stage-arrow">›</span></button>`}).join('')}</div></details>`:'';
 const list=stageData.length?(opts.stage==='all'?stageData.map(c=>`<div class="ma-chapter-list"><h3>${E(c.title)}</h3><p>${E(c.desc)}</p>${showRows(c.items)}</div>`).join(''):`<div class="ma-chapter-list"><h3>${E(selected?.title||'')}</h3><p>${E(selected?.desc||'')}</p>${showRows(selected?.items||[])}</div>`):showRows(route?.items||[]);
 return `<div class="ma-route-head"><h1>Tu guía para ver Marvel</h1><p>Si estás empezando, elige la ruta principal. No necesitas conocer el universo de antemano.</p></div>${primary}<div class="ma-guide-alternatives">${choice(essential,'Solo los imprescindibles','Un recorrido más corto.')}${choice(complete,'Completa todo Marvel','Todo el catálogo, también animación y clásicos.')}</div>${switcher}<div class="ma-route-detail"><div class="ma-route-detail-top"><div><div class="ma-route-kicker">Ruta activa</div><h2>${E(route?.name)}</h2><p>${E(route?.desc)}</p>${route?.source?`<a href="${E(route.source)}" target="_blank" rel="noopener noreferrer">Referencia de estreno ↗</a>`:''}</div><div class="ma-route-score"><b>${s.done}/${s.total}</b><span>${pct}% completado</span></div></div><div class="ma-route-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemax="100" aria-label="Progreso de ruta"><i style="width:${pct}%"></i></div>${s.next?`<div class="ma-route-next"><div><small>Siguiente por terminar</small><strong>${E(s.next.title)}</strong></div><button class="ma-route-primary" type="button" data-ma-next="${E(s.next.id)}">Abrir ficha ›</button></div>`:'<p>Has visto todos los títulos estrenados de esta ruta.</p>'}${stagePicker}<div class="ma-route-tools"><div class="ma-route-toggle"><button type="button" data-ma-route-filter="all" aria-pressed="${!opts.onlyPending}">Todos</button><button type="button" data-ma-route-filter="pending" aria-pressed="${!!opts.onlyPending}">Solo pendientes</button></div><small>Toca ✓ o mantén pulsado 1,5 s para marcar o desmarcar.</small></div><div class="ma-route-list">${list}</div></div>`;
}
function quickMarkup(kind,id,title,done,upcoming,mode='poster'){
 if(upcoming)return '';
 const action=done?'Desmarcar '+(kind==='film'?'como visto':'como leído'):'Marcar '+(kind==='film'?'como visto':'como leído');
 return `<button type="button" class="${done?'ma-quick-marked':'ma-quick-action'} ${mode==='row'?'row-mark':''}" data-ma-quick="${E(id)}" aria-pressed="${done}" aria-label="${action}: ${E(title)}" title="${action}">✓</button>`;
}
function wrap(kind,html,x,done,mode='poster'){const up=kind==='film'&&x.initial==='upcoming';return `<div class="ma-quick-shell ${mode==='row'?'ma-quick-row':''}">${html}${quickMarkup(kind,x.id,x.title,done,up,mode)}</div>`}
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
 root.addEventListener('click',e=>{if(Date.now()<blockedUntil&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();return}const button=e.target.closest('[data-ma-quick]');if(button){e.preventDefault();e.stopImmediatePropagation();const id=button.dataset.maQuick,keyboard=e.detail===0;mark(id);if(keyboard){const match=Array.from(root.querySelectorAll('[data-ma-quick]')).find(x=>x.dataset.maQuick===id);match?.focus()}}},true);
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);document.addEventListener('scroll',()=>{if(start?.touch)clear()},{passive:true,capture:true});
}
function position(kind,route,item){if(!route)return '';const i=route.items.findIndex(x=>String(x.id)===String(item.id));return `<div class="ma-route-ficha"><div><small>Ruta activa · ${E(route.name)}</small><strong>${i>=0?'Paso '+(i+1)+' de '+route.items.length:'Fuera de este recorrido'}</strong></div><a class="ma-route-ficha-link" href="${kind==='film'?'./cine.html?view=rutas':'./comics.html?view=rutas'}">Ver ruta ›</a></div>`}
window.MA8={definitions,current,choose,selection,count,shortcut,routePage,wrap,quickMarkup,feedback,bindPress,position,mainShortcut};
})();
