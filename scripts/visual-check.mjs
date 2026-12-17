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
  assert(await page.locator(".products-grid .product-card").count()===15,"La Home no muestra quince productos ("+width+")");
  const result=await page.evaluate(()=>({
   scroll:document.documentElement.scrollWidth,
   viewport:document.documentElement.clientWidth,
   hero:document.querySelector(".banner-hero img")?.naturalWidth||0,
   secondary:[...document.querySelectorAll(".banner-secondary img")].every(img=>img.naturalWidth>0),
   categories:document.querySelectorAll(".category-grid a").length
  }));
  assert(result.scroll<=result.viewport+2,"Desbordamiento de página "+width+" "+JSON.stringify(result));
  assert(result.hero>0&&result.secondary,"Banners sin cargar a "+width);
  assert(result.categories===5,"Categorías incompletas a "+width);
  const rows=await page.evaluate(()=>{
   const containers=[...document.querySelectorAll(".commercial-carousel-track")];
   return containers.map(el=>{
    const cards=[...(el.querySelector(".category-grid,.products-grid")?.children||[])];
    return {count:cards.length,topPositions:[...new Set(cards.map(c=>Math.round(c.getBoundingClientRect().top)))],scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,scrollHeight:el.scrollHeight};
   });
  });
  assert(rows.length===3,"No existen los tres carruseles ("+width+")");
  assert(rows.every(row=>row.topPositions.length===1),"Hay tarjetas en varias filas "+width+": "+JSON.stringify(rows));
  assert(rows[0].count===5&&rows[1].count===3&&rows[2].count===12,"Cantidad de tarjetas inesperada "+width);
  if(width<=430){
    const box=await page.locator(".commercial-carousel-filters .commercial-carousel-track").evaluate(el=>({viewport:el.clientWidth,card:el.querySelector(".product-card")?.getBoundingClientRect().width||0}));
    assert(Math.abs(box.card*2+8-box.viewport)<=3,"Mobile no presenta dos tarjetas "+width+": "+JSON.stringify(box));
  }
  if(width>=1024){
    const next=page.getByRole("button",{name:"Siguiente en Filtros destacados"});
    const prev=page.getByRole("button",{name:"Anterior en Filtros destacados"});
    assert(await prev.isDisabled(),"Flecha anterior debería iniciar deshabilitada");
    await next.click();
    await page.waitForTimeout(750);
    const offset=await page.locator(".commercial-carousel-filters .commercial-carousel-track").evaluate(el=>el.scrollLeft);
    assert(offset>0,"Flecha siguiente no desplazó carrusel "+width);
  }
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
 assert((await page.locator(".product-card a[href^='/producto/']").evaluateAll(links=>new Set(links.map(link=>link.getAttribute("href")).filter(href=>href&&!href.includes("/ref-"))).size))===10,"Búsqueda Amarok incorrecta");
 await page.screenshot({path:"screenshots/catalogo-390.png",fullPage:true});
 await page.goto(base,{waitUntil:"networkidle"});
 await page.getByRole("search").getByRole("textbox",{name:"Buscar repuestos"}).fill("Hilux");
 await page.getByRole("search").getByRole("button",{name:"Buscar"}).click();
 await page.waitForURL("**/catalogo?q=Hilux");
 assert((await page.locator(".product-card a[href^='/producto/']").evaluateAll(links=>new Set(links.map(link=>link.getAttribute("href")).filter(href=>href&&!href.includes("/ref-"))).size))===5,"Búsqueda header incorrecta");
 await page.goto(base+"/producto/kit-filtros-amarok-3",{waitUntil:"networkidle"});
 assert(await page.locator(".kit-component").count()===4,"Kit sin cuatro componentes");
 await page.goto(base+"/producto/filtro-polen-amarok-3",{waitUntil:"networkidle"});
 assert(await page.getByText("Consultar precio").count()>0,"No se muestra precio pendiente");
 assert(await page.getByRole("button",{name:/Agregar al carrito/}).count()===0,"Filtro sin precio permite agregar");
 await page.goto(base+"/catalogo?categoria=Filtros%20de%20polen",{waitUntil:"networkidle"});
 assert(await page.locator(".product-card").count()===24,"Categoría polen incompleta");
 await page.goto(base+"/catalogo?categoria=Filtros%20de%20combustible",{waitUntil:"networkidle"});
 assert(await page.locator(".product-card").count()===24,"Categoría combustible incompleta");
 console.log("OK catálogo ampliado, 18 presentaciones originales, kits, consultas y carrito");
 await page.close();
}finally{await browser.close()}
