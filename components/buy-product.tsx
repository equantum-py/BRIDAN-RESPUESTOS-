"use client";
import Link from "next/link";
import {ShoppingBag,Check} from "lucide-react";
import {useState} from "react";
import {useCart} from "./cart";
import {products,canPurchase} from "@/lib/products";
export function BuyProduct({slug}:{slug:string}){
 const {add}=useCart(),[done,setDone]=useState(false),[qty,setQty]=useState(1);
 const product=products.find(p=>p.slug===slug);
 if(!product||!canPurchase(product))return null;
 return <div className="buy-detail"><label className="quantity-label">Cantidad <input type="number" min={1} max={99} value={qty} onChange={e=>setQty(Math.max(1,Math.min(99,Number(e.target.value)||1)))}/></label><button className="cta" onClick={()=>{add(slug,qty);setDone(true)}}>{done?<Check size={19}/>:<ShoppingBag size={19}/>} {done?"Agregado al carrito":"Agregar al carrito"}</button>{done&&<Link href="/carrito">Ir al carrito →</Link>}</div>;
}
