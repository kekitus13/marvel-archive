function mergeRefs(data){return MA14.merge(data)}
function mini(path){return MA14.image(path)?'<img alt="" loading="lazy" referrerpolicy="no-referrer" src="'+path+'" onerror="this.remove()">':''}
function connections(label,rows){
 if(!rows.length)return '<p class="credits">Sin adaptación o vínculo concreto identificado en las ediciones españolas del catálogo.</p>'
 let order=['Personajes o temas comunes','Inspiración parcial','Adaptación del arco']
 return '<details class="connections"><summary>'+label+' · '+rows.length+'</summary><small>Puede haber títulos posteriores. Los vínculos temáticos no implican una adaptación.</small>'+rows.sort((a,b)=>b[0]-a[0]).map(([level,url,path,title,year])=>'<a class="linked" href="'+url+'">'+mini(path)+'<span><small>'+order[level]+'</small><strong>'+title+'</strong>'+year+'</span><b>›</b></a>').join('')+'</details>'
}
function bookContext(b){
 const r=MA14.reference(b);
 if(!r)return ''
 const id=b.canonicalId||b.id,legacy=Object.keys(MA14.alias).filter(k=>MA14.alias[k]===id),ids=[id,...legacy];
 let links=window.MARVEL_CATALOG.filter(f=>ids.some(k=>k in (f.links||{}))).map(f=>[Math.max(...ids.map(k=>f.links?.[k]??-1)),'./cine.html?film='+f.pos,f.poster,esc(f.title),esc(f.year)])
 const edition=MA14.isSpanish(b)?'<small>Edición española'+(b.publisher?' · '+esc(b.publisher):'')+(b.editionDate?' · '+esc(b.editionDate):'')+'</small>':'<small>Referencia anterior conservada por tu progreso o tus listas; no es una edición española verificada.</small>';
 const details=MA14.isSpanish(b)?'<div class="ma14-edition-meta">'+(b.isbn?'<small>ISBN: '+esc(b.isbn)+'</small>':'')+(b.collectionNo?'<small>Biblioteca Marvel nº '+b.collectionNo+'</small>':'')+(b.family?'<small>'+esc(b.family)+(b.volume?' · Tomo '+b.volume:'')+'</small>':'')+(b.coverCredit&&!b.author?'<small>Crédito de portada: '+esc(b.coverCredit)+'</small>':'')+(b.source?'<a target="_blank" rel="noopener noreferrer" href="'+esc(b.source)+'">Consultar edición española</a>':'')+(b.family&&b.volume?'<button type="button" class="secondary" onclick="showComicFamily('+Number(b.id)+')">Ver tomos de esta colección</button>':'')+'</div>':'';
 return '<div class="context">'+MA.gate('<p>'+esc(b.summary||r.summary||'')+'</p>','Mostrar sinopsis',{kind:'synopsis',seen:b.state==='Leído'})+edition+details+(b.editionNotice?'<p class="credits">'+esc(b.editionNotice)+'</p>':'')+MA.gate(connections('Ver películas y series',links),'Mostrar vínculos audiovisuales',{seen:b.state==='Leído'})+'</div>'
}
function screenContext(f,safe,seen=false){
 const books=MA.books(),by=new Map();
 for(const [id,l] of Object.entries(f.links||{})){const b=MA14.resolve(id,books);if(!b||!MA14.isSpanish(b))continue;const prev=by.get(b.id);if(!prev||l>prev[0])by.set(b.id,[l,'./comics.html?comic='+b.id,b.cover||MA14.reference(b)?.cover,safe(b.title),safe(b.year)])}
 const links=[...by.values()];
 return '<div class="context"><div class="sheet">'+mini(f.poster)+'<div>'+(f.initial==='upcoming'?'<p class="credits">Ficha provisional · Fecha y materiales por confirmar</p>':f.pos===70?'<p class="credits">Ilustración de Jack Kirby de 1970 · Imagen de referencia</p>':'') +MA.gate('<p>'+safe(f.description)+'</p>'+(f.cast?'<p class="credits"><b>Reparto y voces</b><br>'+safe(f.cast==='—'?'Por verificar':f.cast)+'</p>':''),'Mostrar sinopsis y reparto',{kind:'synopsis',seen})+'</div></div>'+MA.gate(connections('Ver ediciones españolas relacionadas',links),'Mostrar conexiones con cómics',{seen})+'</div>'
}
