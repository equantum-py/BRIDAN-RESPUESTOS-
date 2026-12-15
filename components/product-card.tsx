"use client";
import Link from "next/link";
import {useState} from "react";
import {ShoppingBag,Check,ArrowUpRight} from "lucide-react";
import {gs,type Product} from "@/lib/products";
import {ProductImage} from "@/components/product-image";
import {useCart} from "./cart";

export function ProductCard({product}:{product:Product}){
 const {add}=useCart();
 const [added,setAdded]=useState(false);
 return <article className="product-card">
  <Link className="product-image" href={"/producto/"+product.slug} aria-label={"Ver "+product.name}>
   <ProductImage product={product}/>
  </Link>
  <div className="product-info">
   <div className="vehicle-name">{product.vehicle}</div>
   <Link href={"/producto/"+product.slug} className="product-name">{product.name}</Link>
   {product.reference&&<small className="product-reference">Ref. {product.reference}</small>}
   <p className="product-desc">{product.included?"Incluye cuatro filtros":"Confirmar aplicación antes de comprar"}</p>
   <div className="price-label">PRECIO CONTADO</div>
   <strong className="price">{gs(product.price)}</strong>
   <div className="product-buttons">
    <button type="button" onClick={()=>{add(product.slug);setAdded(true)}}>{added?<Check size={16}/>:<ShoppingBag size={16}/>} {added?"Agregado":"Agregar"}</button>
    <Link href={"/producto/"+product.slug} aria-label={"Ver detalles de "+product.name}><ArrowUpRight size={18}/></Link>
   </div>
  </div>
 </article>;
}
