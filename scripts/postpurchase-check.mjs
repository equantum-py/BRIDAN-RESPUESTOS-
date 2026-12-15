import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const base="http://127.0.0.1:3000";
const browser=await chromium.launch({headless:true});
const assert=(value,message)=>{if(!value)throw new Error(message)};
await mkdir("screenshots",{recursive:true});
try{
 for(const width of [360,390,430,768,1024,1280,1440,1920]){
  for(const status of ["approved","pending","rejected","error"]){
   const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,permissions:["clipboard-read","clipboard-write"]});
   const page=await context.newPage();
   const id="DEMO-TEST-"+width+"-"+status.toUpperCase();
   await page.goto(base+"/checkout/confirmacion?id="+encodeURIComponent(id),{waitUntil:"networkidle"});
   await page.evaluate(({id,status})=>{
    const many=Number(id.match(/TEST-(\\d+)-/)?.[1])>=768;
    const lines=many?[{slug:"kit-filtros-hilux",name:"Kit de filtros Toyota Hilux",quantity:2,unitPrice:290000},{slug:"filtro-aceite-sellado",name:"Filtro de aceite Toyota",quantity:1,unitPrice:23000}]:[{slug:"kit-filtros-hilux",name:"Kit de filtros Toyota Hilux",quantity:2,unitPrice:290000}];
    const subtotal=lines.reduce((sum,line)=>sum+line.quantity*line.unitPrice,0);
    const order={id,createdAt:"2026-12-15T11:00:00.000Z",buyer:{name:"Cliente Prueba",phone:"0981000000",email:"prueba@example.com",invoice:false},delivery:status==="pending"?"shipping":"pickup",payment:"card",lines,subtotal,shippingCost:status==="pending"?null:0,total:status==="pending"?null:subtotal,paymentStatus:status,orderStatus:status==="approved"?"confirmed":status,demo:true};
    localStorage.setItem("bridan-demo-orders-v1",JSON.stringify([order]));
   },{id,status});
   await page.reload({waitUntil:"networkidle"});
   const expected={approved:"¡Todo listo para tu próximo service!",pending:"Recibimos tu pedido",rejected:"No pudimos completar tu pago",error:"Ocurrió un error de procesamiento"}[status];
   assert(await page.getByRole("heading",{name:expected}).isVisible(),status+" title missing "+width);
   assert(await page.locator(".postbuy-product").count()===(width>=768?2:1),"Product card missing");
   assert(await page.locator(".postbuy-product-copy small").first().innerText().then(t=>t.includes("Unitario:")),"Missing unit price for quantity > 1");
   const label=await page.getByTestId("commercial-order-id").innerText();
   assert(/^BRD-[A-Z0-9]{13}$/.test(label),"Commercial code incorrect");
   assert(await page.getByText("Cliente Prueba",{exact:false}).count()===0,"Buyer full name displayed where only first name is expected");
   assert(await page.getByText("Operación demostrativa. No se realizó ningún cobro real.").isVisible(),"Demo disclaimer missing");
   if(status==="approved"||status==="pending"){
    assert(await page.locator(".postbuy-stage-list li").count()===(status==="pending"?4:3),"Progress stages missing");
    assert(await page.locator(".postbuy-stage-list li.completed").count()===1,"Unconfirmed stages marked completed");
   }else{
    assert(await page.getByRole("link",{name:/Reintentar pago/}).count()>0,"Retry missing");
    assert(await page.locator(".postbuy-stage-list li").count()===0,"Failed payment should not show progress");
   }
   await page.getByRole("button",{name:"Copiar número de pedido"}).click();
   await page.locator(width<768?".postbuy-mobile-feedback":".postbuy-products .postbuy-action-feedback").getByText("Número de pedido copiado").waitFor({state:"visible",timeout:5000});
   const copied=await page.evaluate(()=>navigator.clipboard.readText());
   assert(copied===label,"Clipboard content mismatch");
   const downloadEvent=page.waitForEvent("download");
   await page.getByRole("button",{name:"Descargar resumen PDF"}).click();
   const download=await downloadEvent;
   assert(download.suggestedFilename().endsWith(".pdf"),"PDF filename incorrect");
   const file=await download.path();
   const {readFile}=await import("node:fs/promises");
   const bytes=await readFile(file);
   assert(bytes.subarray(0,8).toString().startsWith("%PDF-1."),"Invalid PDF header");
   assert(bytes.includes(Buffer.from("NO ES FACTURA FISCAL")),"Missing PDF disclaimer");
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
   assert(overflow<=2,"Global horizontal overflow "+width+": "+overflow);
   if(width===390||width===1440)await page.screenshot({path:"screenshots/postcompra-"+status+"-"+width+".png",fullPage:true});
   assert(await page.locator(".postbuy-shop-button").isVisible(),"Shop link missing");
   const layout=await page.evaluate(()=>{
    const left=document.querySelector(".postbuy-products")?.getBoundingClientRect();
    const right=document.querySelector(".postbuy-summary")?.getBoundingClientRect();
    const hero=document.querySelector(".postbuy-hero")?.getBoundingClientRect();
    return {left:left?{top:left.top,height:left.height,width:left.width}:null,right:right?{top:right.top,height:right.height,width:right.width}:null,heroHeight:hero?.height||0};
   });
   assert(layout.heroHeight<(width<768?260:210),"Header not compact enough "+width+": "+layout.heroHeight);
   if(width>=1024){assert(Math.abs(layout.left.top-layout.right.top)<3,"Columns not aligned");assert(layout.left.width>layout.right.width,"Desktop columns proportions incorrect");}
   if(width<768){assert(layout.right.top>layout.left.top,"Mobile summary above products");assert(await page.locator(".postbuy-mobile-actions").isVisible(),"Mobile actions missing");}
   const currentLabel=await page.getByTestId("commercial-order-id").innerText();
   await page.reload({waitUntil:"networkidle"});
   assert(await page.getByTestId("commercial-order-id").innerText()===currentLabel,"Order not persistent on reload");
   if(status==="approved"&&width===390){await page.getByRole("link",{name:/Seguir comprando/}).click();await page.waitForURL("**/catalogo");}
   
   await context.close();
   console.log("Postpurchase OK "+status+" "+width);
  }
 }
}finally{await browser.close()}
