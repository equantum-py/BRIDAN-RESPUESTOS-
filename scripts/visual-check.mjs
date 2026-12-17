import {chromium} from "playwright";
import {readFile,mkdir} from "node:fs/promises";
import assert from "node:assert/strict";
const base="http://127.0.0.1:3000";
const seed=JSON.parse(await readFile(new URL("../data/filter-catalog.json",import.meta.url),"utf8"));
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const widths=[360,390,430,768,1024,1280,1440,1920];
await mkdir("screenshots",{recursive:true});
try{
 for(const width of widths){
  const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
  const errors=[];page.on("pageerror",e=>errors.push(String(e)));
  const overflow=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"Overflow "+width+" "+page.url());
  await page.goto(base,{waitUntil:"networkidle"});
  assert.equal(await page.locator(".finder").count(),0);
  assert.equal(await page.locator(".need-grid a").count(),4);
  assert.equal(await page.locator("#mas-vendidos .product-card").count(),20);
  const slugs=await page.locator("#mas-vendidos .product-name").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
  assert.deepEqual(slugs,seed.slice(0,20).map(p=>"/producto/"+p.slug));
  const cards=await page.locator(".commercial-shelf .product-card a.product-name").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
  assert.equal(new Set(cards).size,cards.length,"Duplicate home references");
  assert.equal(await page.locator(".need-brand-grid a").count(),6);
  assert(await page.locator(".need-brand-grid img").evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0)),"Missing local brand logos");
  assert.equal(await page.locator(".need-hero .smart-search input").count(),1);
  assert.equal(await page.locator(".commercial-shelf").count(),1);
  assert.equal(await page.locator(".need-solutions a").count(),2);
  assert((await page.request.get(base+"/home/pickup.webp")).ok());
  const box=await page.locator("#mas-vendidos .commercial-carousel-track").evaluate(el=>{const card=el.querySelector(".product-card");return{viewport:el.clientWidth,card:card.getBoundingClientRect().width,gap:parseFloat(getComputedStyle(el.querySelector(".products-grid")).gap)}});
  const visible=width<=780?2:width<1024?3:width<1280?4:5;
  assert(Math.abs(box.card*visible+box.gap*(visible-1)-box.viewport)<5,"Incorrect product count "+width+" "+JSON.stringify(box));
  await overflow();await page.screenshot({path:"screenshots/redesign-home-"+width+".png",fullPage:width===390||width===1440});
  await page.getByRole("button",{name:"Siguiente en Los más vendidos"}).click();await page.waitForTimeout(450);
  assert(await page.locator("#mas-vendidos .commercial-carousel-track").evaluate(el=>el.scrollLeft>0));
  await page.getByRole("button",{name:"Anterior en Los más vendidos"}).click();
  await page.waitForTimeout(400);
  if(width<768){await page.getByRole("navigation",{name:"Navegación inferior"}).getByRole("button",{name:"Buscar"}).click();assert(await page.locator("#smart-search-panel").isVisible());await page.getByRole("button",{name:"Cerrar búsqueda",exact:true}).filter({visible:true}).click()}
  if(width===390||width===1440){
   await page.locator(".need-grid a").first().click();
   await page.waitForURL(/catalogo\?categoria=Filtros%20de%20aceite/);
   assert(await page.getByRole("heading",{name:"Filtros de aceite",exact:true}).isVisible());
  }
  await page.goto(base+"/catalogo",{waitUntil:"networkidle"});
  assert.equal(await page.locator(".commercial-catalog .product-card").count(),24);
  assert.match(await page.locator(".result-count").innerText(),/891 producto/);await overflow();
  await page.screenshot({path:"screenshots/redesign-catalogo-"+width+".png",fullPage:width===1440||width===390});
  if(width<768)await page.getByRole("button",{name:"Filtrar",exact:true}).click();
  await page.locator('select[name="categoria"]').selectOption("Filtros de aceite");
  await page.locator('select[name="vehiculo"]').selectOption("Toyota");
  await page.getByRole("button",{name:"Aplicar filtros"}).click();
  await page.waitForURL(/categoria=Filtros\+de\+aceite.*vehiculo=Toyota/);
  assert(await page.locator(".commercial-catalog .product-card").count()>0);
  assert(await page.locator(".active-filters").getByText("Toyota ×").isVisible());
  await page.getByLabel("Ordenar",{exact:true}).selectOption("precio-asc");
  await page.waitForURL(/orden=precio-asc/);
  assert(await page.locator(".commercial-catalog .product-card").count()>0);
  await page.goto(base+"/producto/kit-filtros-hilux",{waitUntil:"networkidle"});
  assert(await page.getByRole("heading",{name:"Kit de filtros Toyota Hilux",exact:true}).isVisible());
  assert.equal(await page.locator(".kit-component").count(),4);
  assert(await page.getByLabel("Cantidad").isVisible());
  assert.equal(await page.locator(".commercial-detail .product-card").count(),2+seed.filter(p=>p.category==="Kits").length);
  await overflow();await page.screenshot({path:"screenshots/redesign-ficha-"+width+".png",fullPage:width===390||width===1440});
  await page.goto(base+"/producto/"+seed[0].slug,{waitUntil:"networkidle"});
  assert(await page.locator(".detail-info").getByText("Consultar precio",{exact:true}).isVisible());
  assert.equal(await page.locator(".detail-info").getByRole("button",{name:/Agregar al carrito/}).count(),0);
  assert.equal(errors.length,0,errors.join("\n"));
  console.log("OK Home, ranking, catálogo, filtros, orden, ficha "+width+"px");await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.goto(base+"/producto/kit-filtros-hilux",{waitUntil:"networkidle"});
 await page.getByLabel("Cantidad").fill("2");await page.getByRole("button",{name:"Agregar al carrito",exact:true}).click();
 assert(await page.getByRole("dialog",{name:"Mi carrito"}).isVisible());
 assert(await page.getByText("Gs. 580.000",{exact:true}).count()>0);
 console.log("OK cantidad y carrito");await page.close();
}finally{await browser.close()}
