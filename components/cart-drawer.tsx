"use client";
import Link from "next/link";
import {useEffect,useRef} from "react";
import {Minus,Plus,Trash2,X,ShoppingBag} from "lucide-react";
import {useCart} from "@/components/cart";
import {ProductImage} from "@/components/product-image";
import {products,canPurchase,gs} from "@/lib/products";
export function CartDrawer(){
 const {open,setOpen,items,count,remove,change}=useCart();
 const closeRef=useRef<HTMLButtonElement>(null);
 const lines=items.map(item=>({item,product:products.find(p=>p.slug===item.slug)})).filter((x):x is {item:typeof items[number],product:(typeof products)[number]}=>Boolean(x.product&&canPurchase(x.product)));
 const subtotal=lines.reduce((a,x)=>a+x.product.price!*x.item.qty,0);
 useEffect(()=>{if(!open)return;const previous=document.activeElement as HTMLElement|null;const overflow=document.body.style.overflow;document.body.style.overflow="hidden";closeRef.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);if(e.key==="Tab"){const panel=document.querySelector<HTMLElement>(".cart-drawer");if(!panel)return;const elements=Array.from(panel.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled])'));const first=elements[0],last=elements[elements.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};window.addEventListener("keydown",key);return()=>{document.body.style.overflow=overflow;window.removeEventListener("keydown",key);previous?.focus()}},[open,setOpen]);
 if(!open)return null;
 return <div className="cart-drawer-layer"><button type="button" className="cart-drawer-overlay" aria-label="Cerrar carrito lateral" onClick={()=>setOpen(false)}/><aside role="dialog" aria-modal="true" aria-label="Mi carrito" className="cart-drawer">
 <div className="drawer-heading"><div><h2>Mi carrito</h2><span>{count} productos</span></div><button type="button" ref={closeRef} onClick={()=>setOpen(false)} aria-label="Cerrar"><X size={22}/></button></div>
 <div className="drawer-body">{lines.length?lines.map(({item,product})=><div className="drawer-line" key={item.slug}><Link href={"/producto/"+item.slug} onClick={()=>setOpen(false)} className="drawer-line-art"><ProductImage product={product}/></Link><div className="drawer-line-text"><Link href={"/producto/"+item.slug} onClick={()=>setOpen(false)}>{product.name}</Link><b>{gs(product.price!)}</b><div className="drawer-line-bottom"><div className="drawer-qty"><button onClick={()=>change(item.slug,item.qty-1)} disabled={item.qty<=1} aria-label={"Restar "+product.name}><Minus size={14}/></button><span>{item.qty}</span><button onClick={()=>change(item.slug,item.qty+1)} disabled={item.qty>=99} aria-label={"Sumar "+product.name}><Plus size={14}/></button></div><button type="button" onClick={()=>remove(item.slug)} aria-label={"Eliminar "+product.name}><Trash2 size={16}/></button></div></div></div>):<div className="drawer-empty"><ShoppingBag/><p>Tu carrito está vacío.</p></div>}</div>
 <div className="drawer-bottom"><div className="drawer-subtotal"><span>Subtotal</span><strong>{gs(subtotal)}</strong></div><small>Envío a confirmar. Operación demostrativa, sin cobro real.</small>{count>0&&<Link className="checkout-primary" href="/checkout" onClick={()=>setOpen(false)}>Finalizar compra</Link>}<button type="button" className="drawer-continue" onClick={()=>setOpen(false)}>Seguir comprando</button></div>
 </aside></div>;
}
