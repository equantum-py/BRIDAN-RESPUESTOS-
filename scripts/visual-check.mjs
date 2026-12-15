import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const base="http://127.0.0.1:3000";
const widths=[320,360,390,430,768,1024,1280,1440,1920];
const browser=await chromium.launch({headless:true});
const assert=(value,message)=>{if(!value)throw new Error(message)};
await mkdir("screenshots",{recursive:true});
try{
 for(const width of widths){
  const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
  await page.goto(base,{waitUntil:"networkidle"});
  assert(await page.locator(".finder").count()===0,"El selector eliminado reapareció en Home ("+width+")");
  assert(await page.locator(".products-grid .product-card").count()===6,"La Home no muestra seis productos ("+width+")");
  const result=await page.evaluate(()=>({
   scroll:document.documentElement.scrollWidth,
   viewport:document.documentElement.clientWidth,
   hero:document.querySelector(".banner-hero img")?.naturalWidth||0,
   secondary:[...document.querySelectorAll(".banner-secondary img")].every(img=>img.naturalWidth>0),
   categories:document.querySelectorAll(".category-grid a").length
  }));
  assert(result.scroll<=result.viewport+2,"Desbordamiento de página "+width+" "+JSON.stringify(result));
  assert(result.hero>0&&result.secondary,"Banners sin cargar a "+width);
  assert(result.categories===3,"Categorías incompletas a "+width);
  const metrics=await page.evaluate(()=>{
   const margin=innerWidth>=1580?32:innerWidth>=1024?24:innerWidth>=768?20:12;
   const element=document.querySelector(".category-section");
   const main=document.querySelector(".banner-hero");
   const expected=(element?.getBoundingClientRect().left||0)+parseFloat(getComputedStyle(element).paddingLeft||"0");
   const brands=document.querySelector(".brand-marquee-viewport");
   return {expected,margin,brandPresent:!!brands,heroFullWidth:Math.abs((main?.getBoundingClientRect().width||0)-innerWidth)<=2};
  });
  assert(Math.abs(metrics.expected-metrics.margin)<=2,"Margen incorrecto en "+width+": "+JSON.stringify(metrics));
  assert(metrics.brandPresent&&metrics.heroFullWidth,"Falta carrusel o banner full width a "+width);
  assert(await page.locator(".brand-marquee-viewport .brand-logo-item").count()===40,"Carrusel de marcas incompleto");
  if(width<=430){
   const menu=page.getByRole("button",{name:"Abrir menú"});await menu.click();
   assert(await page.getByRole("navigation",{name:"Categorías"}).isVisible(),"Menú mobile no funciona");
   await page.getByRole("button",{name:"Cerrar menú"}).click();
  }
  await page.screenshot({path:"screenshots/home-"+width+".png",fullPage:true});
  console.log("OK "+width+"px");
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.goto(base,{waitUntil:"networkidle"});
 await page.locator(".product-card .product-buttons button").first().click();
 await page.goto(base+"/carrito",{waitUntil:"networkidle"});
 assert(await page.getByText("Kit de filtros Toyota Hilux").count()>0,"Producto no persiste en carrito");
 await page.screenshot({path:"screenshots/carrito-390.png",fullPage:true});
 await page.goto(base+"/producto/kit-filtros-hilux",{waitUntil:"networkidle"});
 assert(await page.getByRole("heading",{name:"Kit de filtros Toyota Hilux"}).count()===1,"Ficha sin cargar");
 await page.screenshot({path:"screenshots/ficha-390.png",fullPage:true});
 await page.goto(base+"/catalogo?q=Amarok",{waitUntil:"networkidle"});
 assert(await page.locator(".product-card").count()===2,"Búsqueda Amarok incorrecta");
 await page.screenshot({path:"screenshots/catalogo-390.png",fullPage:true});
 await page.goto(base,{waitUntil:"networkidle"});
 await page.getByRole("search").getByRole("textbox",{name:"Buscar repuestos"}).fill("Hilux");
 await page.getByRole("search").getByRole("button",{name:"Buscar"}).click();
 await page.waitForURL("**/catalogo?q=Hilux");
 assert(await page.locator(".product-card").count()===1,"Búsqueda header incorrecta");
 console.log("OK catálogo, carrito, búsqueda, ficha y ausencia del selector");
 await page.close();
}finally{await browser.close()}
