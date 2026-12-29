function mergeRefs(data){
 for(const b of Object.values(references))if(b.title&&!data.books.some(x=>x.id===b.id))data.books.push({...b})
 return data
}
function mini(path){return /^art\/[c0-9]+\.(jpg|png|webp)$/.test(path)?'<img alt="" loading="lazy" src="'+path+'">':''}
function connections(label,rows){
 if(!rows.length)return '<p class="credits">Sin adaptación o vínculo concreto identificado.</p>'
 let order=['Personajes o temas comunes','Inspiración parcial','Adaptación del arco']
 return '<details class="connections"><summary>'+label+' · '+rows.length+'</summary><small>Puede haber títulos posteriores. Los vínculos temáticos no implican una adaptación.</small>'+rows.sort((a,b)=>b[0]-a[0]).map(([level,url,path,title,year])=>'<a class="linked" href="'+url+'">'+mini(path)+'<span><small>'+order[level]+'</small><strong>'+title+'</strong>'+year+'</span><b>›</b></a>').join('')+'</details>'
}
function bookContext(b){
 const r=references[b.id]
 if(!r)return ''
 let links=window.MARVEL_CATALOG.filter(f=>b.id in f.links).map(f=>[f.links[b.id],'./cine.html?film='+f.pos,f.poster,esc(f.title),esc(f.year)])
 return '<div class="context">'+MA.gate('<p>'+esc(r.summary)+'</p>','Mostrar sinopsis',{kind:'synopsis',seen:b.state==='Leído'})+'<small>'+(b.photo||b.img&&b.img!==initial.find(x=>x.id===b.id)?.img?'Portada personalizada':'Portada de referencia · Edición USA')+'</small>'+MA.gate(connections('Ver películas y series',links),'Mostrar vínculos audiovisuales',{seen:b.state==='Leído'})+'</div>'
}
function screenContext(f,safe,seen=false){
 let links=Object.entries(f.links||{}).map(([id,l])=>{let b=initial.find(x=>x.id==id)||references[id];return [l,'./comics.html?comic='+id,references[id].cover,safe(b.title),safe(b.year)]})
 return '<div class="context"><div class="sheet">'+mini(f.poster)+'<div>'+(f.initial==='upcoming'?'<p class="credits">Ficha provisional · Fecha y materiales por confirmar</p>':f.pos===70?'<p class="credits">Ilustración de Jack Kirby de 1970 · Imagen de referencia</p>':'') +MA.gate('<p>'+safe(f.description)+'</p>'+(f.cast?'<p class="credits"><b>Reparto y voces</b><br>'+safe(f.cast==='—'?'Por verificar':f.cast)+'</p>':''),'Mostrar sinopsis y reparto',{kind:'synopsis',seen})+'</div></div>'+MA.gate(connections('Ver cómics relacionados',links),'Mostrar conexiones con cómics',{seen})+'</div>'
}
