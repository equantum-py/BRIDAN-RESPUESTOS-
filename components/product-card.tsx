"use client";
import Link from "next/link";
import Image from "next/image";
import {useState} from "react";
import {ShoppingBag,Check,ArrowUpRight} from "lucide-react";
import {gs,type Product} from "@/lib/products";
import {useCart} from "./cart";
const illustrationSources:Record<string,string>={
 "kit-filtros-hilux":"/products/kit-hilux.svg",
 "kit-filtros-amarok-3":"/products/kit-amarok-30.svg",
 "kit-filtros-amarok-2":"/products/kit-amarok-20.svg",
 "filtro-aceite-sellado":"/products/filtro-aceite-sellado.svg",
 "filtro-aceite-cartucho":"/products/filtro-aceite-cartucho.svg",
 "filtro-aire-toyota":"/products/filtro-aire-toyota.svg"
};
export function Illustration({kit=false,slug}:{kit?:boolean;slug?:string}){
 const image=slug?illustrationSources[slug]:undefined;
 if(image)return <div className="illustration" role="group" aria-label="Ilustración, no fotografía real"><Image src={image} alt="Representación ilustrativa del tipo de repuesto; fotografía real pendiente" width={560} height={420}/></div>;
 return <div className="illustration" role="img" aria-label="Fotografía pendiente"><span className="image-pending">{kit?"Kit de mantenimiento":"Repuesto automotriz"}<small>FOTOGRAFÍA PENDIENTE</small></span></div>;
}
export function ProductCard({product}:{product:Product}){
 const {add}=useCart(),[added,setAdded]=useState(false);
 return <article className="product-card"><Link className="product-image" href={"/producto/"+product.slug}>{product.image?<Image src={product.image} alt={product.name} width={560} height={420} style={{width:"100%",height:"100%",objectFit:"contain"}}/>:<><Illustration kit={!!product.included} slug={product.slug}/><span className="tag">IMAGEN ILUSTRATIVA</span></>}</Link>
 <div className="product-info"><div className="vehicle-name">{product.vehicle}</div><Link href={"/producto/"+product.slug} className="product-name">{product.name}</Link>{product.reference&&<small>{product.reference}</small>}<p className="product-desc">{product.included?"Kit con cuatro filtros":"Compatibilidad a confirmar"}</p><div className="price-label">PRECIO CONTADO</div><strong className="price">{gs(product.price)}</strong><div className="product-buttons"><button type="button" onClick={()=>{add(product.slug);setAdded(true)}}>{added?<Check size={16}/>:<ShoppingBag size={16}/>} {added?"Agregado":"Agregar"}</button><Link href={"/producto/"+product.slug} aria-label={"Ver detalles de "+product.name}><ArrowUpRight size={18}/></Link></div></div></article>;
}
