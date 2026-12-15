"use client";
import Link from "next/link";
import {ShoppingBag,Check} from "lucide-react";
import {useState} from "react";
import {useCart} from "./cart";
import {products,canPurchase} from "@/lib/products";
export function BuyProduct({slug}:{slug:string}){
 const {add}=useCart(),[done,setDone]=useState(false);
 const product=products.find(p=>p.slug===slug);
 if(!product||!canPurchase(product))return null;
 return <div className="buy-detail"><button className="cta" onClick={()=>{add(slug);setDone(true)}}>{done?<Check size={19}/>:<ShoppingBag size={19}/>} {done?"Agregado al carrito":"Agregar al carrito"}</button>{done&&<Link href="/carrito">Ir al carrito →</Link>}</div>;
}
