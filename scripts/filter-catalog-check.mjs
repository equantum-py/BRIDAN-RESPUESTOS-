import {chromium} from "playwright";
import assert from "node:assert/strict";
import {readFile,mkdir} from "node:fs/promises";
const seed=JSON.parse(await readFile(new URL("../data/filter-catalog.json",import.meta.url),"utf8"));
assert.equal(seed.length,873);
assert.equal(new Set(seed.map(p=>p.sku)).size,873);
assert.equal(new Set(seed.map(p=>p.slug)).size,873);
assert(seed.every(row=>!Object.hasOwn(row,"historical_units")&&!Object.hasOwn(row,"historical_rank")&&!Object.hasOwn(row,"price")&&!Object.hasOwn(row,"stock")));
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const base="http://127.0.0.1:3000";
await mkdir("screenshots",{recursive:true});
try{
 for(const width of [360,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.goto(base+"/catalogo",{waitUntil:"networkidle"});
  assert.equal(await page.locator(".product-card").count(),24);
  assert.match(await page.locator(".result-count").innerText(),/891 producto/);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),"Catalog overflow "+width);
  await page.screenshot({path:"screenshots/catalogo-importado-"+width+".png",fullPage:true});
  await page.getByRole("link",{name:"Siguiente",exact:true}).click();
  await page.waitForURL("**/catalogo?pagina=2");
  assert.equal(await page.locator(".product-card").count(),24);
  await page.goto(base+"/catalogo?q="+encodeURIComponent(seed[0].sku),{waitUntil:"networkidle"});
  const link=page.locator('a.product-name[href="/producto/'+seed[0].slug+'"]');
  assert(await link.isVisible(),"Code not searchable");
  await link.click();
  await page.waitForURL("**/producto/"+seed[0].slug);
  assert(await page.getByText("Código: "+seed[0].sku,{exact:true}).isVisible());
  assert(await page.locator(".detail-info").getByText("Consultar precio",{exact:true}).isVisible());
  assert.equal(await page.locator(".detail-info").getByRole("button",{name:/Agregar al carrito/}).count(),0);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
  await page.goto(base+"/admin",{waitUntil:"networkidle"});
  assert(await page.getByRole("heading",{name:"Administración BRIDAN"}).isVisible(),"Admin setup screen unavailable");
  assert.equal(await page.locator("input[name=sku]").count(),0);
  await page.close();
  console.log("OK catalog/import/search/quote/admin guard "+width+"px");
 }
}finally{await browser.close()}
