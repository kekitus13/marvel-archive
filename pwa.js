(function pwa(){
'use strict';
let remote=null,ready=false,waiting=false,busy=false,requested=false,reloadNeeded=false,latest=null,message='Comprobando modo sin conexión…';
let promptEvent=null;
const installed=window.MA?.VERSION||'';
const newer=()=>{if(!latest||!installed)return false;const a=latest.split('.').map(Number),b=installed.split('.').map(Number);for(let i=0;i<Math.max(a.length,b.length);i++){if((a[i]||0)!==(b[i]||0))return (a[i]||0)>(b[i]||0)}return false};
const observed=new WeakSet();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;refresh()});window.addEventListener('appinstalled',()=>{promptEvent=null;refresh()});
document.addEventListener('click',async e=>{if(e.target.closest('[data-ma-install-app]')&&promptEvent){const p=promptEvent;promptEvent=null;await p.prompt();refresh()}});
function refresh(){
  document.querySelectorAll('[data-ma-update-status]').forEach(x=>{if(x.textContent!==message)x.textContent=message});
  document.querySelectorAll('[data-ma-check-update]').forEach(x=>{x.disabled=busy||requested||!navigator.onLine;x.textContent=busy?'Buscando…':'Buscar actualizaciones'});
  document.querySelectorAll('[data-ma-install-update]').forEach(x=>{x.hidden=!(waiting||reloadNeeded);x.disabled=requested;x.textContent=reloadNeeded&&!waiting?'Recargar aplicación':'Actualizar ahora'});
  document.querySelectorAll('[data-ma-install-app]').forEach(x=>x.hidden=!promptEvent)
}
function report(s){message=s;refresh()}
function inspect(){
  waiting=!!(remote?.waiting&&navigator.serviceWorker.controller);
  if(requested)return;
  if(waiting)report(newer()?'Versión '+latest+' lista para instalar.':'Nueva versión lista para instalar.');
  else if(reloadNeeded)report('Hay una versión nueva activada. Recarga la aplicación cuando quieras.');
  else if(remote?.installing)report(newer()?'Descargando la versión '+latest+'…':'Preparando la aplicación…');
  else if(!navigator.onLine)report(ready?'Sin conexión · app disponible':'Sin conexión. Vuelve a intentarlo con Internet.');
  else if(newer())report('Versión '+latest+' publicada. Aún no está lista para instalar; vuelve a comprobar en unos instantes.');
  else if(ready)report(latest===installed?'Estás al día · versión '+installed:'Lista sin conexión');
  else report('Preparando modo sin conexión…')
}
function observe(worker){
  if(!worker||observed.has(worker))return;
  observed.add(worker);
  worker.addEventListener('statechange',()=>{
    if(worker.state==='installed'||worker.state==='activated')inspect();
    if(worker.state==='redundant'&&!waiting&&!requested)report('No se pudo preparar la actualización. Prueba de nuevo.')
  })
}
async function check(manual=false){
  if(busy||requested)return;
  if(!navigator.onLine){if(manual)report('Sin conexión. Vuelve a intentarlo con Internet.');return}
  busy=true;if(manual)report('Buscando actualizaciones…');else refresh();
  let checkedVersion=false,failed=false;
  try{
    const url=new URL('./version.json',location.href);url.searchParams.set('ma-check',Date.now().toString());
    const response=await fetch(url,{cache:'no-store'});
    if(!response.ok)throw Error('version');
    const data=await response.json();
    if(!/^\d+\.\d+\.\d+$/.test(data.version))throw Error('version');
    latest=data.version;checkedVersion=true;
  }catch{}
  try{
    if(remote){await remote.update();observe(remote.installing)}
    else failed=true;
  }catch{failed=true}
  finally{
    busy=false;inspect();
    if(!waiting&&!reloadNeeded&&!remote?.installing){
      if(failed)report(newer()?'Versión '+latest+' publicada, pero no se pudo preparar. Vuelve a buscar.':'No se pudo comprobar el instalador. Inténtalo más tarde.');
      else if(manual&&!checkedVersion)report('No se pudo consultar la versión publicada. Inténtalo más tarde.');
      else if(manual&&latest===installed&&ready)report('Estás al día · versión '+installed);
    }
    refresh()
  }
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-ma-check-update]'))check(true);
  if(e.target.closest('[data-ma-install-update]')){
    if(!remote?.waiting&&!reloadNeeded){inspect();return}
    if(document.querySelector('dialog[open],#modalRoot .dialog')){alert('Cierra primero la ficha y guarda sus cambios. Después actualiza.');return}
    if(!confirm('¿Instalar la nueva versión? Se recargará Marvel Archive y conservará los datos de este dispositivo.'))return;
    if(!remote?.waiting){location.reload();return}
    requested=true;report('Instalando actualización…');
    remote.waiting.postMessage({type:'ACTIVATE_UPDATE'});
    setTimeout(()=>{if(requested){requested=false;inspect();if(!waiting){reloadNeeded=true;inspect()}}},20000)
  }
});
if(!('serviceWorker' in navigator)){report('Actualización automática no disponible en este navegador.');return}
navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(requested){location.reload();return}
  if(waiting||newer())reloadNeeded=true;
  inspect()
});
navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
  remote=reg;observe(reg.installing);
  reg.addEventListener('updatefound',()=>{observe(reg.installing);inspect()});
  inspect();navigator.serviceWorker.ready.then(()=>{ready=true;inspect()});check()
}).catch(()=>report('No se pudo preparar el modo sin conexión.'));
document.addEventListener('visibilitychange',()=>{if(!document.hidden){inspect();check()}});
window.addEventListener('online',()=>{inspect();check()});window.addEventListener('offline',()=>inspect());
const hub=document.getElementById('hubView');if(hub)new MutationObserver(refresh).observe(hub,{childList:true});
})();
