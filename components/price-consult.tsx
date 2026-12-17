import Link from "next/link";
import {getWhatsappUrl} from "@/lib/contact";
import type {Product} from "@/lib/products";
export function PriceConsult({product,compact=false}:{product:Product;compact?:boolean}){
 const href=getWhatsappUrl("Hola, quisiera consultar el precio y la disponibilidad de "+product.name+(product.sku?" (Código "+product.sku+")":"")+".");
 if(href)return <a className={compact?"consult-button consult-compact":"consult-button"} href={href} target="_blank" rel="noopener noreferrer">Consultar</a>;
 if(compact)return <Link className="consult-button consult-compact" href={"/producto/"+product.slug}>Consultar</Link>;
 return <p className="consultation-unavailable">Canal de consulta pendiente de habilitación. {product.price===null?"El precio todavía no está confirmado.":"Consultá disponibilidad antes de comprar."}</p>;
}
