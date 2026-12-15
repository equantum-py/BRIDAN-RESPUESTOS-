"use client";
import Link from "next/link";
import {ShoppingBag,Minus,Plus,Trash2,Info} from "lucide-react";
import {useCart} from "@/components/cart";
import {products,gs,canPurchase} from "@/lib/products";
export default function Carrito(){
 const {items,remove,change}=useCart();
 const lines=items.map(item=>({item,product:products.find(p=>p.slug===item.slug)})).filter((x):x is {item:typeof items[number],product:(typeof products)[number]}=>Boolean(x.product&&canPurchase(x.product)));
 const count=lines.reduce((n,x)=>n+x.item.qty,0);
 const subtotal=lines.reduce((n,x)=>n+x.product.price!*x.item.qty,0);
 return <div className="wrap interior"><div className="page-head"><span className="eyebrow">TUS REPUESTOS</span><h1>Mi carrito</h1><p>Revisá los productos que seleccionaste.</p></div>{!count?<div className="empty"><ShoppingBag size={42}/><h2>Tu carrito está vacío</h2><p>Explorá nuestro catálogo.</p><Link className="cta" href="/catalogo">Ver repuestos</Link></div>:<div className="cart-grid"><div className="cart-list">{lines.map(({item,product})=><article key={item.slug} className="cart-row"><div className="cart-thumb"><ShoppingBag size={30}/></div><div className="cart-row-main"><Link href={"/producto/"+item.slug}>{product.name}</Link><small>{product.vehicle}</small><b>{gs(product.price!)}</b><div className="qty"><button aria-label="Restar uno" onClick={()=>item.qty===1?remove(item.slug):change(item.slug,item.qty-1)}><Minus size={14}/></button><span>{item.qty}</span><button aria-label="Sumar uno" onClick={()=>change(item.slug,item.qty+1)}><Plus size={14}/></button></div></div><button className="delete" aria-label={"Eliminar "+product.name} onClick={()=>remove(item.slug)}><Trash2 size={20}/></button></article>)}</div><aside className="summary"><h2>Resumen</h2><div><span>Productos ({count})</span><strong>{gs(subtotal)}</strong></div><div><span>Entrega</span><span>A confirmar</span></div><div className="total"><span>Subtotal</span><strong>{gs(subtotal)}</strong></div><p><Info size={18}/> Confirmá compatibilidad, disponibilidad y entrega antes de finalizar tu compra.</p><Link className="cta" href="/checkout">Finalizar compra</Link><Link href="/catalogo">← Seguir comprando</Link></aside></div>}</div>;
}
