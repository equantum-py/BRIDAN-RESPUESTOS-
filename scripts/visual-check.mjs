import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const base="http://127.0.0.1:3000";
const widths=[360,390,430,768,1024,1280,1440,1920];
const browser=await chromium.launch({headless:true});
const failures=[];
const assert=(condition,message)=>{if(!condition)throw new Error(message)};
await mkdir("screenshots",{recursive:true});
try {
 for(const width of widths){
  const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
  await page.goto(base,{waitUntil:"networkidle"});
  await page.locator(".banner-hero img").waitFor({state:"visible"});
  const layout=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,viewportWidth:document.documentElement.clientWidth,heroLoaded:document.querySelector(".banner-hero img")?.naturalWidth>0}));
  assert(layout.heroLoaded,"Banner sin cargar en "+width);
  assert(layout.pageWidth<=layout.viewportWidth+2,"Scroll horizontal a "+width+": "+JSON.stringify(layout));
  assert(await page.locator(".products-grid .product-card").count()===6,"La Home debe mostrar los seis productos ("+width+")");
  await page.screenshot({path:"screenshots/home-"+width+".png",fullPage:true});
  if(width<=430){
    const menu=page.getByRole("button",{name:"Abrir menú"});
    await menu.click();
    assert(await page.getByRole("navigation",{name:"Categorías"}).isVisible(),"Menú no accesible en "+width);
    await page.getByRole("button",{name:"Cerrar menú"}).click();
  }
  console.log("OK "+width+"px — sin desbordamiento, banner cargado y seis productos");
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.goto(base,{waitUntil:"networkidle"});
 await page.locator(".product-card .product-buttons button").first().click();
 await page.goto(base+"/carrito",{waitUntil:"networkidle"});
 assert(await page.getByText("Kit de filtros Toyota Hilux").count()>0,"El carrito no conserva el producto");
 await page.screenshot({path:"screenshots/carrito-390.png",fullPage:true});
 await page.goto(base+"/producto/kit-filtros-hilux",{waitUntil:"networkidle"});
 assert(await page.getByRole("heading",{name:"Kit de filtros Toyota Hilux"}).count()===1,"Ficha de producto no disponible");
 await page.screenshot({path:"screenshots/ficha-390.png",fullPage:true});
 await page.goto(base+"/catalogo?q=Amarok",{waitUntil:"networkidle"});
 assert(await page.locator(".product-card").count()===2,"La búsqueda Amarok debe mostrar dos kits");
 await page.screenshot({path:"screenshots/catalogo-390.png",fullPage:true});
 await page.goto(base,{waitUntil:"networkidle"});
 await page.getByRole("search").getByRole("textbox",{name:"Buscar repuestos"}).fill("Hilux");
 await page.getByRole("search").getByRole("button",{name:"Buscar"}).click();
 await page.waitForURL("**/catalogo?q=Hilux");
 assert(await page.locator(".product-card").count()===1,"Búsqueda desde el header falló");
 console.log("OK — carrito persistente, ficha, catálogo y búsqueda");
 await page.close();
} catch(error){failures.push(String(error));console.error(error);process.exitCode=1}
finally{await browser.close()}
if(failures.length)console.error(failures.join("\n"));
