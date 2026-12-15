import type {Metadata} from "next";
import Link from "next/link";
import {products,categories} from "@/lib/products";
import {ProductCard} from "@/components/product-card";
export const metadata:Metadata={title:"Catálogo de repuestos"};
export default async function Catalog({searchParams}:{searchParams:Promise<{q?:string;categoria?:string}>}){
 const {q="",categoria=""}=await searchParams;
 const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("es").trim();
 const keyword=normalize(q);
 const matches=products.filter(p=>(!categoria||p.category===categoria)&&(!keyword||[p.name,p.vehicle,p.category,p.description,p.brand,p.model||"",p.engine||"",p.manufacturerReference||"",p.type==="kit"?"kit de mantenimiento":""].some(v=>normalize(v).includes(keyword))));
 const values=["",...categories];
 const labels=["Todos","Kits de mantenimiento",...categories.filter(c=>c!=="Kits")];
 return <div className="wrap interior"><div className="crumb"><Link href="/">Inicio</Link> / Catálogo</div><div className="page-head"><span className="eyebrow">BRIDAN REPUESTOS</span><h1>Catálogo de repuestos</h1><p>Kits y filtros para mantenimiento automotriz.</p></div>
 <div className="tabs">{values.map((c,i)=><Link key={c} href={"/catalogo"+(c?"?categoria="+encodeURIComponent(c):"")} className={categoria===c?"active":""}>{labels[i]}</Link>)}</div>
 <p className="result-count">{matches.length} producto(s) encontrados {q&&"para “"+q+"”"}</p>{matches.length?<div className="products-grid">{matches.map(p=><ProductCard product={p} key={p.slug}/>)}</div>:<div className="empty"><h2>No encontramos resultados</h2><p>Probá con “Hilux”, “Amarok”, “aire”, “polen” o “combustible”.</p><Link className="cta" href="/catalogo">Ver todos</Link></div>}<p className="disclaimer">La búsqueda por vehículo no certifica compatibilidad técnica.</p></div>;
}
