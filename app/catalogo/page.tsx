import type {Metadata} from "next";
import Link from "next/link";
import {products} from "@/lib/products";
import {ProductCard} from "@/components/product-card";
export const metadata:Metadata={title:"Catálogo de repuestos"};
export default async function Catalog({searchParams}:{searchParams:Promise<{q?:string;categoria?:string}>}){
 const {q="",categoria=""}=await searchParams;
 const matches=products.filter(p=>(!categoria||p.category===categoria)&&(!q||[p.name,p.vehicle,p.category,p.description].join(" ").toLocaleLowerCase("es").includes(q.toLocaleLowerCase("es"))));
 return <div className="wrap interior"><div className="crumb"><Link href="/">Inicio</Link> / Catálogo</div><div className="page-head"><span className="eyebrow">BRIDAN REPUESTOS</span><h1>Catálogo de repuestos</h1><p>Kits y filtros para el mantenimiento preventivo de tu vehículo.</p></div><div className="tabs">{["","Kits","Filtros de aceite","Filtros de aire"].map((c,i)=><Link key={c} href={"/catalogo"+(c?"?categoria="+encodeURIComponent(c):"")} className={categoria===c?"active":""}>{["Todos","Kits de mantenimiento","Filtros de aceite","Filtros de aire"][i]}</Link>)}</div><p className="result-count">{matches.length} producto(s) encontrados {q&&'para “'+q+'”'}</p>{matches.length?<div className="products-grid">{matches.map(p=><ProductCard product={p} key={p.slug}/>)}</div>:<div className="empty"><h2>No encontramos resultados</h2><p>Probá con “Hilux”, “Amarok”, “aceite” o buscá otro producto.</p><Link className="cta" href="/catalogo">Ver todos</Link></div>}<p className="disclaimer">Las búsquedas por nombre o vehículo no certifican compatibilidad técnica.</p></div>;
}
