import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
import {performance} from "node:perf_hooks";
const base=process.env.BRIDAN_TEST_URL||"http://127.0.0.1:3000";
async function search(q){
 const response=await fetch(base+"/api/search?"+new URLSearchParams({q}));
 assert.equal(response.status,200);
 const result=await response.json();
 assert(result.matches.length<=8);
 assert(result.matches.every(m=>!Object.hasOwn(m.product,"historical_units")&&!Object.hasOwn(m.product,"historical_rank")));
 return result;
}
const popular=await search("");
assert.equal(popular.total,891);
assert.equal(popular.matches[0].product.sku,"JFO0210/1");
const cases=[
 ["JFO0210/1",r=>r.matches[0]?.product.sku==="JFO0210/1"&&r.matches[0]?.reason==="exact-code"],
 ["JFO0210-1",r=>r.matches[0]?.product.sku==="JFO0210/1"],
 ["Busco el código JFO0210/1",r=>r.matches[0]?.product.sku==="JFO0210/1"&&r.matches[0]?.reason==="exact-code"],
 ["Necesito filtros para mi Hilux",r=>r.total>0&&r.intent.model==="hilux"&&/compatibilidad confirmada/.test(r.notice)&&r.matches.every(m=>/hilux/i.test(m.product.name+" "+m.product.vehicle))],
 ["Quiero hacer el service de mi Amarok 3.0",r=>r.matches[0]?.product.slug==="kit-filtros-amarok-3"&&r.total===1],
 ["Filtro de aire para Toyota",r=>r.total>0&&r.matches.every(m=>m.product.category==="Filtros de aire"&&/toyota/i.test(m.product.name))],
 ["Filtro de gasoil",r=>r.total>0&&r.matches.every(m=>m.product.category==="Filtros de combustible")],
 ["Filtro del aire acondicionado",r=>r.total>0&&r.matches.every(m=>m.product.category==="Filtros de polen")],
 ["Filtro de aseite",r=>r.total>0&&r.matches.every(m=>m.product.category==="Filtros de aceite")],
 ["Filtró de aciete",r=>r.total>0&&r.matches.every(m=>m.product.category==="Filtros de aceite")],
 ["Tengo una Hilux 2022 diésel",r=>r.total>0&&r.intent.year==="2022"&&r.intent.fuel==="diesel"&&r.notice.includes("motorización")],
 ["VW Amarok 2,0",r=>r.total>0&&r.intent.engine==="2.0"&&r.matches.every(m=>m.product.engine!=="3.0")],
 ["JFO02",r=>r.total>0&&r.matches.every(m=>m.reason==="code-prefix")&&r.suggestions.length>0],
 ["ZZZZ999999",r=>r.total===0&&r.suggestions.length>0],
 ["Filtro de aceite para Ranger",r=>r.total===0&&r.notice.includes("compatibilidad")],
];
const timings=[];
for(const [q,test] of cases){
 const start=performance.now(),result=await search(q);
 timings.push(performance.now()-start);
 assert(test(result),q+" → "+JSON.stringify({total:result.total,first:result.matches[0]?.product.name,intent:result.intent,notice:result.notice,suggestions:result.suggestions}));
 console.log("OK",q,"→",result.total,"resultados");
}
console.log("API warm: median",Math.round(timings.sort((a,b)=>a-b)[Math.floor(timings.length/2)]),"ms; max",Math.round(Math.max(...timings)),"ms");
if(process.env.BRIDAN_SEARCH_API_ONLY==="1")process.exit(0);
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
await mkdir("screenshots",{recursive:true});
try{
 for(const width of [360,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
  const errors=[];page.on("pageerror",error=>errors.push(String(error)));
  await page.goto(base,{waitUntil:"networkidle"});
  const input=page.getByRole("textbox",{name:"Buscar repuestos"});
  await input.click();
  await page.locator(".smart-search-product").first().waitFor();
  assert.match(await page.locator(".smart-search-product").first().innerText(),/JFO0210\/1/);
  const start=performance.now();
  await input.fill("Quiero hacer el service de mi Amarok 3.0");
  await page.locator('.smart-search-product[href="/producto/kit-filtros-amarok-3"]').waitFor();
  assert.match(await page.locator("#smart-search-panel").innerText(),/compatibilidad confirmada/);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const panel=await page.locator("#smart-search-panel").boundingBox();
  assert(panel.x>=-1&&panel.x+panel.width<=width+1,"panel overflow "+width);
  if(width<=780){
   assert.equal(await page.evaluate(()=>getComputedStyle(document.body).overflow),"hidden");
   const form=await page.locator(".smart-search-form").boundingBox();
   assert(form&&form.y>=0&&form.y<24&&panel.y>=form.y+form.height-1,"mobile search field must remain above results");
  }
  const visibleMs=Math.round(performance.now()-start);
  await input.fill("JFO02");
  await page.locator('.smart-search-product[href="/producto/ref-jfo0210-s-1"]').waitFor();
  assert(await page.getByText("Probá también",{exact:true}).isVisible(),"autocomplete alternatives missing");
  await page.getByRole("button",{name:"Cerrar búsqueda",exact:true}).filter({visible:true}).click();
  assert.equal(await page.locator("#smart-search-panel").count(),0);
  assert.notEqual(await page.evaluate(()=>getComputedStyle(document.body).overflow),"hidden");
  await input.click();
  console.log("OK",width+"px",visibleMs+"ms visible");
  await input.fill("Filtro de aire para Toyota");
  await page.locator('.smart-search-product[href="/producto/filtro-aire-toyota"]').waitFor();
  await page.screenshot({path:"screenshots/smart-search-"+width+".png"});
  await page.getByRole("button",{name:"Limpiar búsqueda"}).click();
  assert.equal(await input.inputValue(),"");
  await input.fill("ZZZZ999999");
  await page.getByText("No encontramos coincidencias").waitFor();
  await page.getByRole("button",{name:"Filtros de aceite",exact:true}).click();
  await page.locator(".smart-search-product").first().waitFor();
  await input.fill("JFO0210/1");
  await page.locator('.smart-search-product[href="/producto/ref-jfo0210-s-1"]').waitFor();
  await page.locator('.smart-search-product[href="/producto/ref-jfo0210-s-1"]').click();
  await page.waitForURL("**/producto/ref-jfo0210-s-1");
  assert(await page.getByText("Código: JFO0210/1",{exact:true}).isVisible());
  await input.click();await input.fill("");
  await page.getByRole("button",{name:"JFO0210/1",exact:true}).waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#smart-search-panel").count(),0);
  assert.notEqual(await page.evaluate(()=>getComputedStyle(document.body).overflow),"hidden");
  await input.click();await input.fill("Filtro de gasoil");await input.press("Enter");
  await page.waitForURL("**/catalogo?*");
  assert.match(await page.locator(".result-count").innerText(),/Filtro de gasoil/);
  assert.equal(await page.locator(".product-card").count(),24);
  assert.equal(errors.length,0,errors.join("\n"));
  await page.close();
 }
}finally{await browser.close()}
