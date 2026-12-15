import {gs} from "@/lib/products";
import {demoCommercialId,demoPaymentLabel,demoPaymentStatus} from "@/lib/demo-order-display";
import type {DemoOrder} from "@/lib/demo-orders";

/** PDF textual de una página o más, sin dependencias ni recursos externos.
 * Los campos ingresados se transliteran y escapan como cadenas PDF literales.
 */
function printable(value:string):string{
 return value.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^\x20-\x7E]/g,"?");
}
function literal(value:string){return "("+printable(value).replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)")+")";}
const enc=new TextEncoder();
function pdfDocument(pages:string[][]):Blob{
 const objects:string[]=[];
 const add=(content:string)=>{objects.push(content);return objects.length;};
 const catalog=add(""),pagesRef=add("");
 const font=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
 const allPages:number[]=[];
 for(const lines of pages){
  let stream="BT /F1 10 Tf 40 802 Td 15 TL\n";
  for(const line of lines){stream+=literal(line)+" Tj T*\n";}
  stream+="ET\n";
  const content=add("<< /Length "+enc.encode(stream).length+" >>\nstream\n"+stream+"endstream");
  const page=add("<< /Type /Page /Parent "+pagesRef+" 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 "+font+" 0 R >> >> /Contents "+content+" 0 R >>");
  allPages.push(page);
 }
 objects[catalog-1]="<< /Type /Catalog /Pages "+pagesRef+" 0 R >>";
 objects[pagesRef-1]="<< /Type /Pages /Count "+allPages.length+" /Kids ["+allPages.map(n=>n+" 0 R").join(" ")+"] >>";
 let content="%PDF-1.4\n";
 const offsets=[0];
 for(let i=0;i<objects.length;i++){offsets.push(enc.encode(content).length);content+=(i+1)+" 0 obj\n"+objects[i]+"\nendobj\n";}
 const start=enc.encode(content).length;
 content+="xref\n0 "+(objects.length+1)+"\n0000000000 65535 f \n";
 for(let i=1;i<offsets.length;i++)content+=String(offsets[i]).padStart(10,"0")+" 00000 n \n";
 content+="trailer\n<< /Size "+(objects.length+1)+" /Root "+catalog+" 0 R >>\nstartxref\n"+start+"\n%%EOF";
 return new Blob([enc.encode(content)],{type:"application/pdf"});
}
export function demoOrderPdf(order:DemoOrder):Blob{
 const lines=[
 "BRIDAN REPUESTOS - RESUMEN DEMOSTRATIVO",
 "OPERACION DE PRUEBA. NO ES FACTURA FISCAL NI COMPROBANTE DE PAGO.",
 "NO SE REALIZO NINGUN COBRO REAL.",
 "",
 "Pedido: "+demoCommercialId(order.id),
 "Identificador de referencia: "+order.id,
 "Fecha: "+new Date(order.createdAt).toLocaleString("es-PY"),
 "Cliente: "+order.buyer.name,
 "Estado: "+demoPaymentStatus(order),
 "Metodo: "+demoPaymentLabel(order),
 "Entrega: "+(order.delivery==="pickup"?"Retiro (por confirmar)":"Envio a domicilio (por confirmar)"),
 "",
 "PRODUCTOS",
 ...order.lines.map(item=>item.name+" | "+item.quantity+" x "+gs(item.unitPrice)+" | "+gs(item.unitPrice*item.quantity)),
 "",
 "Subtotal: "+gs(order.subtotal),
 "Costo de envio: "+(order.shippingCost===null?"A confirmar":gs(order.shippingCost)),
 "Importe total: "+(order.total===null?"A confirmar":gs(order.total)),
 "Importe cobrado realmente: Gs. 0",
 "",
 "Las etapas de preparacion, envio y retiro no estan confirmadas.",
 "Este registro existe solo en el navegador de origen."
 ];
 const chunks:string[][]=[];
 for(let i=0;i<lines.length;i+=43)chunks.push(lines.slice(i,i+43));
 return pdfDocument(chunks);
}
