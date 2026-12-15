"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {AlertCircle,ArrowRight,Check,CheckCircle2,Clock3,Copy,Download,Package,RotateCcw,ShieldCheck,Truck,Wrench} from "lucide-react";
import {getDemoOrder,type DemoOrder} from "@/lib/demo-orders";
import {demoCommercialId,demoPaymentLabel,demoPaymentStatus} from "@/lib/demo-order-display";
import {demoOrderPdf} from "@/lib/demo-order-pdf";
import {products,gs} from "@/lib/products";
import {ProductImage} from "@/components/product-image";
type Stage={label:string;icon:typeof CheckCircle2};
export function DemoConfirmation(){
 const [order,setOrder]=useState<DemoOrder|null>(null);
 const [loaded,setLoaded]=useState(false);
 const [copied,setCopied]=useState(false);
 const [notice,setNotice]=useState("");
 useEffect(()=>{const id=new URLSearchParams(window.location.search).get("id");setOrder(id?getDemoOrder(id)||null:null);setLoaded(true)},[]);
 if(!loaded)return <div className="checkout-loading">Cargando pedido demo…</div>;
 if(!order)return <div className="checkout-confirm postbuy-empty"><h1>No encontramos este pedido de demostración</h1><p>Los pedidos de prueba solo están guardados en el navegador donde se crearon.</p><Link className="checkout-primary" href="/catalogo">Volver al catálogo</Link></div>;
 const approved=order.paymentStatus==="approved",pending=order.paymentStatus==="pending";
 const failed=order.paymentStatus==="rejected"||order.paymentStatus==="error";
 const headline=approved?"¡Todo listo para tu próximo service!":pending?"Recibimos tu pedido":order.paymentStatus==="rejected"?"No pudimos completar tu pago":"Ocurrió un error de procesamiento";
 const firstName=order.buyer.name.trim().split(/\s+/)[0]||"cliente";
 const lead=approved?"Gracias por elegir BRIDAN, "+firstName+". Tu pedido fue registrado correctamente.":pending?"Registramos tu solicitud, "+firstName+". El pago está pendiente de confirmación.":order.paymentStatus==="rejected"?"El pago simulado fue rechazado. Podés intentar nuevamente sin perder tus datos.":"No pudimos completar la operación simulada. Tus datos y productos siguen disponibles para reintentar.";
 const label=demoCommercialId(order.id);
 const steps:Stage[]=order.delivery==="pickup"?[{label:"Pedido registrado",icon:CheckCircle2},{label:"Preparación del pedido",icon:Wrench},{label:"Retiro",icon:Package}]:[{label:"Pedido registrado",icon:CheckCircle2},{label:"Preparación del pedido",icon:Wrench},{label:"En camino",icon:Truck},{label:"Entregado",icon:Package}];
 const recorded=approved||pending;
 const total=order.total===null?"A confirmar":gs(order.total);
 const copy=async()=>{try{await navigator.clipboard.writeText(label);setCopied(true);setNotice("Número de pedido copiado");window.setTimeout(()=>setCopied(false),2500)}catch{setNotice("No se pudo copiar automáticamente. Seleccioná el número para copiarlo.")}};
 const download=()=>{try{const blob=demoOrderPdf(order);const url=URL.createObjectURL(blob);const anchor=document.createElement("a");anchor.href=url;anchor.download="BRIDAN-resumen-"+label+".pdf";document.body.appendChild(anchor);anchor.click();anchor.remove();window.setTimeout(()=>URL.revokeObjectURL(url),30000);setNotice("Resumen demostrativo descargado")}catch{setNotice("No pudimos crear el PDF en este navegador.")}};
 return <div className="postbuy-page">
 <div className={"postbuy-hero postbuy-hero-"+order.paymentStatus}>
  <div className="postbuy-hero-copy">
   <div className="postbuy-identity"><span className="brand-icon postbuy-identity-mark">B<span>.</span></span><span><b>BRIDAN</b><small>REPUESTOS</small></span></div>
   <div className="postbuy-heading-row"><span className="postbuy-status-icon">{approved?<CheckCircle2 size={30}/>:pending?<Clock3 size={30}/>:<AlertCircle size={30}/>}</span><div><h1>{headline}</h1><p>{lead}</p></div></div>
   <div className="postbuy-topmeta"><span>Pedido <b data-testid="commercial-order-id">{label}</b></span><span className={"postbuy-status postbuy-status-"+order.paymentStatus}>{demoPaymentStatus(order)}</span></div>
  </div><div className="postbuy-hero-art" aria-hidden="true"><svg viewBox="0 0 440 180" fill="none"><g stroke="currentColor" strokeWidth="1"><path d="M10 36H116L143 10H274L312 48H430M2 155H113L138 128H284L320 156H438"/><path d="M0 68H102L138 95H318L357 67H438"/><path d="M90 35L124 69L89 101M341 46L308 90L348 126"/><circle cx="222" cy="92" r="65"/><circle cx="222" cy="92" r="47"/><circle cx="222" cy="92" r="21"/><circle cx="222" cy="92" r="7"/><path d="M222 25V159M155 92H289M174 45L270 140M268 45L175 140"/><path strokeDasharray="4 9" d="M6 14H436M6 172H436"/></g><g fill="currentColor"><circle cx="116" cy="36" r="3"/><circle cx="357" cy="67" r="3"/><circle cx="138" cy="128" r="3"/></g></svg></div>
 </div>
 <div className="postbuy-demo-notice"><ShieldCheck size={17}/> Operación demostrativa. No se realizó ningún cobro real.</div>
 
 {recorded&&<section className="postbuy-progress"><div className="postbuy-section-header"><h2>¿Qué sigue?</h2><span>Seguimiento simulado</span></div><ol className="postbuy-stage-list">{steps.map((step,index)=><li key={step.label} className={index===0?"completed":"future"}><div className="postbuy-stage-icon">{index===0?<Check size={19}/>:<step.icon size={19}/>}</div><span>{step.label}</span></li>)}</ol></section>}
 {failed&&<section className="postbuy-recovery"><RotateCcw size={20}/><p>Conservamos el carrito y los datos ingresados para reintentar esta simulación.</p><Link href="/checkout">Reintentar pago <ArrowRight size={16}/></Link></section>}
 <div className="postbuy-content">
  <section className="postbuy-products"><h2>Tu pedido</h2><div className="postbuy-product-list">{order.lines.map((item,index)=>{const product=products.find(p=>p.slug===item.slug);return <article className="postbuy-product" key={item.slug+"-"+index}><div className="postbuy-product-image">{product?<ProductImage product={product}/>:<Package size={30}/>}</div><div className="postbuy-product-copy"><strong>{item.name}</strong>{product&&<span>{product.vehicle}</span>}<small>Cantidad: {item.quantity}{item.quantity>1?" · Unitario: "+gs(item.unitPrice):""}</small></div><strong className="postbuy-product-price">{gs(item.unitPrice*item.quantity)}</strong></article>})}</div><div className="postbuy-actions"><button type="button" onClick={download}><Download size={17}/> Descargar resumen PDF</button><button type="button" onClick={copy}><Copy size={17}/> {copied?"Copiado":"Copiar número de pedido"}</button></div><p role="status" aria-live="polite" className="postbuy-action-feedback">{notice}</p></section>
  <aside className="postbuy-summary"><h2>Resumen de compra</h2><dl><div><dt>Fecha</dt><dd>{new Date(order.createdAt).toLocaleString("es-PY")}</dd></div><div><dt>Método de pago</dt><dd>{demoPaymentLabel(order)}</dd></div><div><dt>Entrega</dt><dd>{order.delivery==="pickup"?"Retiro (por confirmar)":"Envío a domicilio"}</dd></div><div><dt>Subtotal</dt><dd>{gs(order.subtotal)}</dd></div><div><dt>Costo de envío</dt><dd>{order.shippingCost===null?"A confirmar":gs(order.shippingCost)}</dd></div><div><dt>Estado del pago</dt><dd><span className={"postbuy-status postbuy-status-"+order.paymentStatus}>{demoPaymentStatus(order)}</span></dd></div></dl><div className="postbuy-summary-total"><span>{approved?"Total del pedido (simulado)":"Importe del pedido"}</span><strong>{total}</strong></div><small>Importe realmente cobrado: Gs. 0</small><Link className="checkout-primary postbuy-shop-button" href="/catalogo">Seguir comprando <ArrowRight size={17}/></Link></aside>
 </div>
 <div className="postbuy-actions"><Link className="checkout-primary" href="/catalogo">Seguir comprando <ArrowRight size={17}/></Link><button type="button" onClick={download}><Download size={17}/> Descargar resumen PDF</button><button type="button" onClick={copy}><Copy size={17}/> {copied?"Copiado":"Copiar número de pedido"}</button></div>
 <p role="status" aria-live="polite" className="postbuy-action-feedback">{notice}</p>
 <p className="postbuy-footnote">El número comercial identifica este pedido de prueba en este navegador. No constituye una factura fiscal, comprobante de pago ni confirmación de despacho.</p>
 </div>;
}
