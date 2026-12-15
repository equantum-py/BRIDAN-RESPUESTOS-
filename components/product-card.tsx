"use client";
import Link from "next/link";
import {useState} from "react";
import {ShoppingBag,Check,ArrowUpRight} from "lucide-react";
import {gs,type Product} from "@/lib/products";
import {useCart} from "./cart";
export function Illustration({kit=false}:{kit?:boolean}){return <div className="illustration" role="img" aria-label="Ilustración de categoría, no fotografía del producto"><div className="filter-object filter-one"/><div className="filter-object filter-two"/>{kit&&<><div className="filter-object filter-three"/><div className="filter-object filter-four"/></>}<small>IMAGEN ILUSTRATIVA</small></div>}
export function ProductCard({product}:{product:Product}){
 const {add}=useCart(),[added,setAdded]=useState(false);
 return <article className="product-card"><Link className="product-image" href={"/producto/"+product.slug}><Illustration kit={!!product.included}/><span className="tag">{product.included?"KIT COMPLETO":"REPUESTO"}</span></Link><div className="product-info"><div className="vehicle-name">{product.vehicle}</div><Link href={"/producto/"+product.slug} className="product-name">{product.name}</Link><p className="product-desc">{product.included?"Incluye 4 filtros":"Compatibilidad a confirmar"}</p><div className="price-label">PRECIO CONTADO</div><strong className="price">{gs(product.price)}</strong><div className="product-buttons"><button onClick={()=>{add(product.slug);setAdded(true)}}>{added?<Check size={17}/>:<ShoppingBag size={17}/>} {added?"Agregado":"Agregar"}</button><Link href={"/producto/"+product.slug} aria-label={"Detalles de "+product.name}><ArrowUpRight size={19}/></Link></div></div></article>;
}
