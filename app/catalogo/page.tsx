import type {Metadata} from "next";
import Link from "next/link";
import {categories} from "@/lib/products";
import {catalogSearchIndex} from "@/lib/catalog-search";
import {SEARCH_QUERY_LIMIT} from "@/lib/smart-search";
import {ProductCard} from "@/components/product-card";
export const metadata:Metadata={title:"Catálogo de repuestos"};
export const dynamic="force-dynamic";
const pageSize=24;
export default async function Catalog({searchParams}:{searchParams:Promise<{q?:string;categoria?:string;pagina?:string}>}){
 const params=await searchParams;
 const q=typeof params.q==="string"?params.q.trim().slice(0,SEARCH_QUERY_LIMIT):"";
 const categoria=typeof params.categoria==="string"?params.categoria:"";
 const result=(await catalogSearchIndex()).search(q,categoria);
 const matches=result.matches.map(match=>match.product);
 const pages=Math.max(1,Math.ceil(matches.length/pageSize));
 const parsed=Number(params.pagina||1);
 const page=Math.min(pages,Math.max(1,Number.isSafeInteger(parsed)?parsed:1));
 const current=matches.slice((page-1)*pageSize,page*pageSize);
 const href=(category:string,pageNumber=1)=>{
  const query=new URLSearchParams();
  if(q)query.set("q",q);
  if(category)query.set("categoria",category);
  if(pageNumber>1)query.set("pagina",String(pageNumber));
  return "/catalogo"+(query.size?"?"+query.toString():"");
 };
 return <div className="wrap interior"><div className="crumb"><Link href="/">Inicio</Link> / Catálogo</div><div className="page-head"><span className="eyebrow">BRIDAN REPUESTOS</span><h1>Catálogo de repuestos</h1><p>Kits y filtros para mantenimiento automotriz.</p></div>
 <div className="tabs">{["",...categories].map(c=><Link key={c} href={href(c)} className={categoria===c?"active":""}>{c==="Kits"?"Kits de mantenimiento":c||"Todos"}</Link>)}</div>
 {result.notice&&<p className="smart-search-notice">{result.notice}</p>}<p className="result-count">{matches.length} producto(s) encontrados {q&&"para “"+q+"”"}</p>{current.length?<><div className="products-grid">{current.map(p=><ProductCard product={p} key={p.slug}/>)}</div>{pages>1&&<nav className="catalog-pagination" aria-label="Páginas del catálogo">{page>1?<Link href={href(categoria,page-1)}>Anterior</Link>:<span/>}<span>Página {page} de {pages}</span>{page<pages?<Link href={href(categoria,page+1)}>Siguiente</Link>:<span/>}</nav>}</>:<div className="empty"><h2>No encontramos resultados</h2><p>Buscá por código de catálogo, tipo de filtro o vehículo.</p><div className="smart-search-suggestions">{result.suggestions.map(s=><Link key={s} href={"/catalogo?q="+encodeURIComponent(s)}>{s}</Link>)}</div><Link className="cta" href="/catalogo">Ver todos</Link></div>}<p className="disclaimer">La búsqueda por vehículo no certifica compatibilidad técnica.</p></div>;
}
