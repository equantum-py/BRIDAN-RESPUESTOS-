"use client";
import Link from "next/link";
import {useState} from "react";
import {ShoppingBag,Check,ArrowUpRight} from "lucide-react";
import {gs,canPurchase,type Product} from "@/lib/products";
import {ProductImage} from "@/components/product-image";
import {PriceConsult} from "@/components/price-consult";
import {useCart} from "./cart";
export function ProductCard({product,compact=false,onOpen}:{product:Product;compact?:boolean;onOpen?:()=>void}){
 const {add}=useCart();
 const [added,setAdded]=useState(false);
 const purchasable=canPurchase(product);
 const name=product.sku&&product.name.endsWith(" · "+product.sku)?product.name.slice(0,-(product.sku.length+3)):product.name;
 if(compact)return <Link href={"/producto/"+product.slug} className="smart-search-product" onClick={onOpen} prefetch={false}><div className="smart-search-image"><ProductImage product={product}/></div><div className="smart-search-product-copy">{product.sku&&<small>Código: {product.sku}</small>}<strong>{name}</strong><b>{product.price!==null?gs(product.price):"Consultar precio"}</b><small>{product.stock===null?"Consultar disponibilidad":product.stock>0?"Disponible":"Sin stock"}</small></div><ArrowUpRight size={16} aria-hidden="true"/></Link>;
 return <article className="product-card">
  <Link className="product-image" href={"/producto/"+product.slug} aria-label={"Ver "+product.name}><ProductImage product={product}/></Link>
  <div className="product-info">{product.sku&&<small className="product-reference">Código: {product.sku}</small>}<Link href={"/producto/"+product.slug} className="product-name">{name}</Link><div className="vehicle-name">{product.brand?product.vehicle+" · A confirmar":"Compatibilidad a confirmar"}</div>
   {product.manufacturerReference&&<small className="product-reference">Ref. {product.manufacturerReference}</small>}
   
   {purchasable?<><div className="price-label">PRECIO CONTADO</div><strong className="price">{gs(product.price!)}</strong></>:<strong className="price price-pending">{product.price!==null?gs(product.price):"Consultar precio"}</strong>}
   <div className="product-buttons">
    {purchasable?<button type="button" onClick={()=>{add(product.slug);setAdded(true)}}>{added?<Check size={16}/>:<ShoppingBag size={16}/>} {added?"Agregado":"Agregar"}</button>:<PriceConsult product={product} compact/>}
    <Link href={"/producto/"+product.slug} aria-label={"Ver detalles de "+product.name}><ArrowUpRight size={18}/></Link>
   </div>
  </div>
 </article>;
}
