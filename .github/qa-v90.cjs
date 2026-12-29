const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const base='http://127.0.0.1:8765/';
 async function go(url,check){await page.goto(base+url);await page.locator(check).first().waitFor({timeout:15000});}
 async function overflow(){const n=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(n<=2,'horizontal overflow '+n+' '+page.url());}
 await go('hub.html?tab=inicio','.ma9-guide-form');await overflow();
 await page.locator('[name=medium]').selectOption('film');await page.locator('[name=pace]').selectOption('complete');
 await page.locator('[data-ma9-guide] button').click();assert((await page.locator('[data-ma9-recommend]').innerText()).includes('Marvel completista'));
 await go('hub.html?tab=buscar','[data-ma9-query]');await page.locator('[data-ma9-query]').fill('avengers endgame');
 assert((await page.locator('[data-ma9-results]').innerText()).includes('Vengadores: Endgame'));
 await page.locator('[data-ma9-query]').fill('Civil War');assert((await page.locator('[data-ma9-results]').innerText()).includes('Civil War'));
 await go('hub.html?tab=caminos&target=film:v047','.ma9-itinerary');await overflow();
 assert((await page.locator('.ma9-target h2').innerText()).includes('Doomsday'));
 const recommended=await page.locator('.ma9-itinerary .ma9-row').count();await page.locator('.ma9-tier a').first().click();await page.locator('.ma9-itinerary').waitFor();
 const essential=await page.locator('.ma9-itinerary .ma9-row').count();assert(essential<recommended);
 await page.locator('[data-ma9-deadline]').fill('2027-12-01');await page.locator('[data-ma9-save-goal]').click();assert((await page.locator('[data-ma9-save-goal]').innerText()).includes('guardado'));assert.equal(await page.evaluate(()=>MA.prefs().goals.yo.deadline),'2027-12-01');
 await go('cine.html','.ma9-goal-card');assert((await page.locator('.ma9-goal-card').innerText()).includes('Doomsday'));
 await go('cine.html?item=v003','.ma9-detail');assert((await page.locator('.ma9-detail').innerText()).toLowerCase().includes('sabías'));
 await page.locator('[data-setstatus=seen]').click();assert.equal(await page.evaluate(()=>MA.status(MA.allFilms().find(x=>x.id==='v003'))),'seen');
 await go('hub.html?tab=caminos&target=film:f005','.ma9-target');await page.locator('[data-ma9-save-goal]').click();
 await page.locator('#hubProfile').selectOption('hermano');await go('hub.html?tab=inicio','.ma9-goal-card');assert(!(await page.locator('.ma9-goal-card').innerText()).includes('Secret Wars'));
 await page.locator('#hubProfile').selectOption('yo');assert((await page.locator('.ma9-goal-card').innerText()).includes('Secret Wars'));
 await go('?comic=4','.ma9-detail');assert((await page.locator('.ma9-detail').innerText()).includes('Preparar mi lectura'));
 await go('hub.html?tab=caminos&target=comic:4','.ma9-target');await page.locator('[data-ma9-save-goal]').click();assert((await page.locator('.ma9-target h2').innerText()).includes('Civil War'));
 await go('hub.html?tab=mapa','.ma9-map');await overflow();await go('hub.html?tab=eventos','.ma9-panel');await overflow();
 await go('hub.html?tab=personajes','#charResults');await page.locator('[data-character]').first().click();await page.getByText('Camino por',{exact:false}).first().waitFor();
 await go('hub.html?tab=curiosidades','.ma9-fact');await overflow();
 const before=await page.locator('.ma9-daily .ma9-fact p').first().innerText();await page.locator('[data-ma9-fact-next]').first().click();assert.notEqual(before,await page.locator('.ma9-daily .ma9-fact p').first().innerText());
 const data=await page.evaluate(()=>{let n=0,facts=0;for(const k of ['film','comic'])for(const x of k==='film'?MA.allFilms():MA.books()){if(!MA9.fact(k,x).text)throw Error('fact');facts++;for(const tier of ['essential','recommended','complete']){const r=MA9.itinerary(k,x.id,tier);if(r.rows.at(-1).x.id!==x.id||new Set(r.rows.map(x=>x.x.id)).size!==r.rows.length||r.rows.slice(0,-1).some(y=>y.x.initial==='upcoming'))throw Error('route '+x.id);n++}}return{n,facts,films:MA.allFilms().length,books:MA.books().length}});assert.equal(data.n,1173);assert.equal(data.facts,391);
 for(const width of [320,1440]){await page.setViewportSize({width,height:900});await go('hub.html?tab=caminos&target=film:v047','.ma9-target');await overflow();await go('cine.html','.ma9-home');await overflow();await go('index.html','.ma9-home');await overflow()}
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{timeout:30000});await ctx.setOffline(true);
 await go('hub.html?tab=caminos&target=comic:4','.ma9-target');assert((await page.locator('.ma9-target h2').innerText()).includes('Civil War'));
 await go('cine.html?item=v003','.ma9-detail');assert((await page.locator('.ma9-detail').innerText()).toLowerCase().includes('sabías'));
 assert.deepEqual(errors,[]);console.log('PASS '+JSON.stringify(data)+' rutas, perfiles, buscador, fichas, curiosidades, marcado, móvil 320/390 y escritorio 1440, offline');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
