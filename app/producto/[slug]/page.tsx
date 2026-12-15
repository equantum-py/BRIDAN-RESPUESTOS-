import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {Info} from "lucide-react";
import {products,gs} from "@/lib/products";
import {ProductImage} from "@/components/product-image";
import {WhatsappContact} from "@/components/whatsapp-contact";
import {BuyProduct} from "@/components/buy-product";
export function generateStaticParams(){return products.map(p=>({slug:p.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const p=products.find(p=>p.slug===slug);return {title:p?.name||"Producto"};}
export default async function Product({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const p=products.find(p=>p.slug===slug);if(!p)notFound();
 return <div className="wrap interior"><div className="crumb"><Link href="/">Inicio</Link> / <Link href="/catalogo">Catálogo</Link> / {p.name}</div><div className="detail-grid">
 <div className="detail-art"><ProductImage product={p}/></div>
 <div className="detail-info"><span className="eyebrow">{p.category.toUpperCase()}</span><h1>{p.name}</h1><b className="detail-vehicle">{p.vehicle}</b><p>{p.description}</p>{p.reference&&<p className="product-reference">Ref. {p.reference}</p>}
 <div className="price-label">PRECIO CONTADO</div><strong className="big-price">{gs(p.price)}</strong><BuyProduct slug={p.slug}/><WhatsappContact productName={p.name} reference={p.reference}/>
 <div className="warning"><Info size={22}/><div><b>¿Es compatible con tu vehículo?</b><p>Verificá año, motorización y referencia antes de comprar.</p></div></div></div></div>
 <div className="detail-description"><h2>Información del producto</h2><p>{p.description}</p>{p.included&&<><h3>Contenido del kit</h3><ul>{p.included.map(item=><li key={item}>{item}</li>)}</ul></>}
 {!p.image&&<p>Imagen ilustrativa. La fotografía del producto no está disponible.</p>}</div></div>;
}
