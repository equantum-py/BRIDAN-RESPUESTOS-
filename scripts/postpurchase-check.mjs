import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const base="http://127.0.0.1:3000";
const browser=await chromium.launch({headless:true});
const assert=(value,message)=>{if(!value)throw new Error(message)};
await mkdir("screenshots",{recursive:true});
try{
 for(const width of [390,1440]){
  for(const status of ["approved","pending","rejected","error"]){
   const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,permissions:["clipboard-read","clipboard-write"]});
   const page=await context.newPage();
   const id="DEMO-TEST-"+width+"-"+status.toUpperCase();
   await page.goto(base+"/checkout/confirmacion?id="+encodeURIComponent(id),{waitUntil:"networkidle"});
   await page.evaluate(({id,status})=>{
    const order={id,createdAt:"2026-12-15T11:00:00.000Z",buyer:{name:"Cliente Prueba",phone:"0981000000",email:"prueba@example.com",invoice:false},delivery:status==="pending"?"shipping":"pickup",payment:"card",lines:[{slug:"kit-filtros-hilux",name:"Kit de filtros Toyota Hilux",quantity:2,unitPrice:290000}],subtotal:580000,shippingCost:status==="pending"?null:0,total:status==="pending"?null:580000,paymentStatus:status,orderStatus:status==="approved"?"confirmed":status,demo:true};
    localStorage.setItem("bridan-demo-orders-v1",JSON.stringify([order]));
   },{id,status});
   await page.reload({waitUntil:"networkidle"});
   const expected={approved:"¡Todo listo para tu próximo service!",pending:"Recibimos tu pedido",rejected:"No pudimos completar tu pago",error:"Ocurrió un error de procesamiento"}[status];
   assert(await page.getByRole("heading",{name:expected}).isVisible(),status+" title missing "+width);
   assert(await page.locator(".postbuy-product").count()===1,"Product card missing");
   const label=await page.getByTestId("commercial-order-id").innerText();
   assert(label.startsWith("BRD-")&&label.length>8,"Commercial code incorrect");
   assert(await page.getByText("Operación demostrativa. No se realizó ningún cobro real.").isVisible(),"Demo disclaimer missing");
   if(status==="approved"||status==="pending"){
    assert(await page.locator(".postbuy-stage-list li").count()===(status==="pending"?4:3),"Progress stages missing");
    assert(await page.locator(".postbuy-stage-list li.completed").count()===1,"Unconfirmed stages marked completed");
   }else{
    assert(await page.getByRole("link",{name:/Reintentar pago/}).count()>0,"Retry missing");
    assert(await page.locator(".postbuy-stage-list li").count()===0,"Failed payment should not show progress");
   }
   await page.getByRole("button",{name:"Copiar número de pedido"}).click();
   await page.getByText("Número de pedido copiado").waitFor({state:"visible",timeout:5000});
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
   await page.screenshot({path:"screenshots/postcompra-"+status+"-"+width+".png",fullPage:true});
   await context.close();
   console.log("Postpurchase OK "+status+" "+width);
  }
 }
}finally{await browser.close()}
