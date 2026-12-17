"use client";
import {useState} from "react";
import {X,ZoomIn} from "lucide-react";
import type {Product} from "@/lib/products";
import {ProductImage} from "./product-image";
export function ProductGallery({product}:{product:Product}){
 const images=[...new Set([product.image,...product.images].filter((image):image is string=>Boolean(image)))];
 const [selected,setSelected]=useState(0),[zoom,setZoom]=useState(false);
 const current=images[selected];
 return <div className="detail-gallery"><div className="detail-art"><ProductImage product={current?{...product,image:current}:product} priority/>{current&&<button type="button" className="gallery-zoom" aria-label="Ampliar fotografía" onClick={()=>setZoom(true)}><ZoomIn size={21}/></button>}</div>
 {images.length>1&&<div className="gallery-thumbs">{images.map((image,i)=><button type="button" aria-pressed={i===selected} aria-label={"Ver fotografía "+(i+1)} key={image} onClick={()=>setSelected(i)}><img src={image} alt="" loading="lazy"/></button>)}</div>}
 {zoom&&current&&<div className="gallery-overlay" role="dialog" aria-modal="true" aria-label="Fotografía ampliada" onClick={()=>setZoom(false)} onKeyDown={e=>{if(e.key==="Escape")setZoom(false)}}><button autoFocus aria-label="Cerrar fotografía" onClick={()=>setZoom(false)}><X/></button><img src={current} alt={product.name}/></div>}</div>
}
