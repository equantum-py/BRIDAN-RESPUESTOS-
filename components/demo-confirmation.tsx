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
 const lead=approved?"Gracias por elegir BRIDAN, "+order.buyer.name+". Tu pedido fue registrado correctamente.":pending?"Registramos tu solicitud, "+order.buyer.name+". El pago está pendiente de confirmación.":order.paymentStatus==="rejected"?"El pago simulado fue rechazado. Podés intentar nuevamente sin perder tus datos.":"No pudimos completar la operación simulada. Tus datos y productos siguen disponibles para reintentar.";
 const label=demoCommercialId(order.id);
 const steps:Stage[]=order.delivery==="pickup"?[{label:"Pedido registrado",icon:CheckCircle2},{label:"Preparación del pedido",icon:Wrench},{label:"Retiro",icon:Package}]:[{label:"Pedido registrado",icon:CheckCircle2},{label:"Preparación del pedido",icon:Wrench},{label:"En camino",icon:Truck},{label:"Entregado",icon:Package}];
 const recorded=approved||pending;
 const total=order.total===null?"A confirmar":gs(order.total);
 const copy=async()=>{try{await navigator.clipboard.writeText(label);setCopied(true);setNotice("Número de pedido copiado");window.setTimeout(()=>setCopied(false),2500)}catch{setNotice("No se pudo copiar automáticamente. Seleccioná el número para copiarlo.")}};
 const download=()=>{try{const blob=demoOrderPdf(order);const url=URL.createObjectURL(blob);const anchor=document.createElement("a");anchor.href=url;anchor.download="BRIDAN-resumen-"+label+".pdf";document.body.appendChild(anchor);anchor.click();anchor.remove();window.setTimeout(()=>URL.revokeObjectURL(url),30000);setNotice("Resumen demostrativo descargado")}catch{setNotice("No pudimos crear el PDF en este navegador.")}};
 return <div className="postbuy-page">
 <div className={"postbuy-hero postbuy-hero-"+order.paymentStatus}>
  <div className="postbuy-hero-copy">
   <div className="postbuy-identity"><span className="postbuy-identity-mark">B<span>.</span></span><span><b>BRIDAN</b><small>REPUESTOS</small></span><em>OPERACIÓN DEMOSTRATIVA</em></div>
   <div className="postbuy-heading-row"><span className="postbuy-status-icon">{approved?<CheckCircle2 size={30}/>:pending?<Clock3 size={30}/>:<AlertCircle size={30}/>}</span><div><h1>{headline}</h1><p>{lead}</p></div></div>
   <div className="postbuy-topmeta"><span>Pedido <b data-testid="commercial-order-id">{label}</b></span><span className={"postbuy-status postbuy-status-"+order.paymentStatus}>{demoPaymentStatus(order)}</span></div>
  </div><div className="postbuy-hero-art" aria-hidden="true"><div className="postbuy-tool-circle"><Wrench size={87} strokeWidth={1.15}/></div><div className="postbuy-tool-stroke"/><div className="postbuy-tool-stroke second"/></div>
 </div>
 <div className="postbuy-demo-notice"><ShieldCheck size={17}/> Operación demostrativa. No se realizó ningún cobro real.</div>
 <div className="postbuy-mobile-total"><span>{approved?"Total del pedido (simulado)":"Importe del pedido"}</span><strong>{total}</strong></div>
 {recorded&&<section className="postbuy-progress"><div className="postbuy-section-header"><h2>¿Qué sigue?</h2><span>Seguimiento simulado · Sin plazos de entrega confirmados</span></div><ol className="postbuy-stage-list">{steps.map((step,index)=><li key={step.label} className={index===0?"completed":"future"}><div className="postbuy-stage-icon">{index===0?<Check size={19}/>:<step.icon size={19}/>}</div><span>{step.label}</span>{index===0&&<small>Registrado (demo)</small>}</li>)}</ol></section>}
 {failed&&<section className="postbuy-recovery"><RotateCcw size={20}/><p>Conservamos el carrito y los datos ingresados para reintentar esta simulación.</p><Link href="/checkout">Reintentar pago <ArrowRight size={16}/></Link></section>}
 <div className="postbuy-content">
  <section className="postbuy-products"><h2>Tu pedido</h2><div className="postbuy-product-list">{order.lines.map((item,index)=>{const product=products.find(p=>p.slug===item.slug);return <article className="postbuy-product" key={item.slug+"-"+index}><div className="postbuy-product-image">{product?<ProductImage product={product}/>:<Package size={30}/>}</div><div className="postbuy-product-copy"><strong>{item.name}</strong>{product&&<span>{product.vehicle}</span>}<small>Cantidad: {item.quantity}</small></div><strong className="postbuy-product-price">{gs(item.unitPrice*item.quantity)}</strong></article>})}</div></section>
  <aside className="postbuy-summary"><h2>Resumen de compra</h2><dl><div><dt>Número de pedido</dt><dd>{label}</dd></div><div><dt>Fecha</dt><dd>{new Date(order.createdAt).toLocaleString("es-PY")}</dd></div><div><dt>Método de pago</dt><dd>{demoPaymentLabel(order)}</dd></div><div><dt>Entrega</dt><dd>{order.delivery==="pickup"?"Retiro (por confirmar)":"Envío a domicilio"}</dd></div><div><dt>Subtotal</dt><dd>{gs(order.subtotal)}</dd></div><div><dt>Costo de envío</dt><dd>{order.shippingCost===null?"A confirmar":gs(order.shippingCost)}</dd></div><div><dt>Estado del pago</dt><dd><span className={"postbuy-status postbuy-status-"+order.paymentStatus}>{demoPaymentStatus(order)}</span></dd></div></dl><div className="postbuy-summary-total"><span>{approved?"Total del pedido (simulado)":"Importe del pedido"}</span><strong>{total}</strong></div><small>Importe realmente cobrado: Gs. 0</small></aside>
 </div>
 <div className="postbuy-actions"><Link className="checkout-primary" href="/catalogo">Seguir comprando <ArrowRight size={17}/></Link><button type="button" onClick={download}><Download size={17}/> Descargar resumen PDF</button><button type="button" onClick={copy}><Copy size={17}/> {copied?"Copiado":"Copiar número de pedido"}</button>{failed&&<Link className="postbuy-retry" href="/checkout"><RotateCcw size={17}/> Reintentar pago</Link>}</div>
 <p role="status" aria-live="polite" className="postbuy-action-feedback">{notice}</p>
 <p className="postbuy-footnote">El número comercial identifica este pedido de prueba en este navegador. No constituye una factura fiscal, comprobante de pago ni confirmación de despacho.</p>
 </div>;
}
