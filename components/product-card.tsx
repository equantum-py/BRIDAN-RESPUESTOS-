"use client";
import Link from "next/link";
import {useState} from "react";
import {ShoppingBag,Check,ArrowUpRight} from "lucide-react";
import {gs,canPurchase,type Product} from "@/lib/products";
import {ProductImage} from "@/components/product-image";
import {PriceConsult} from "@/components/price-consult";
import {useCart} from "./cart";
export function ProductCard({product}:{product:Product}){
 const {add}=useCart();
 const [added,setAdded]=useState(false);
 const purchasable=canPurchase(product);
 return <article className="product-card">
  <Link className="product-image" href={"/producto/"+product.slug} aria-label={"Ver "+product.name}><ProductImage product={product}/></Link>
  <div className="product-info"><Link href={"/producto/"+product.slug} className="product-name">{product.name}</Link><div className="vehicle-name">{product.vehicle}</div>
   {product.sku&&<small className="product-reference">Código: {product.sku}</small>}
   {product.manufacturerReference&&<small className="product-reference">Ref. {product.manufacturerReference}</small>}
   
   {purchasable?<><div className="price-label">PRECIO CONTADO</div><strong className="price">{gs(product.price!)}</strong></>:<strong className="price price-pending">{product.price!==null?gs(product.price):"Consultar precio"}</strong>}
   <div className="product-buttons">
    {purchasable?<button type="button" onClick={()=>{add(product.slug);setAdded(true)}}>{added?<Check size={16}/>:<ShoppingBag size={16}/>} {added?"Agregado":"Agregar"}</button>:<PriceConsult product={product} compact/>}
    <Link href={"/producto/"+product.slug} aria-label={"Ver detalles de "+product.name}><ArrowUpRight size={18}/></Link>
   </div>
  </div>
 </article>;
}
