import type {Metadata} from "next";
import Link from "next/link";
import {allCatalogProducts} from "@/lib/filter-catalog";
import {catalogSearchIndex} from "@/lib/catalog-search";
import {SEARCH_QUERY_LIMIT} from "@/lib/smart-search";
import {ProductCard} from "@/components/product-card";
import {CatalogControls} from "@/components/catalog-controls";
import {categories,type Product} from "@/lib/products";
export const metadata:Metadata={title:"Catálogo de repuestos"};
export const dynamic="force-dynamic";
const pageSize=24;
const unique=(values:(string|null|undefined)[])=>[...new Set(values.filter((x):x is string=>Boolean(x)))].sort((a,b)=>a.localeCompare(b,"es"));
const priceGroup=(p:Product)=>p.price===null?"Consultar precio":p.price<50000?"Hasta Gs. 49.999":p.price<200000?"Gs. 50.000 a 199.999":"Desde Gs. 200.000";
export default async function Catalog({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const params=await searchParams;
 const get=(key:string)=>typeof params[key]==="string"?params[key] as string:"";
 const q=get("q").trim().slice(0,SEARCH_QUERY_LIMIT);
 const all=await allCatalogProducts();
 const fields=[{name:"categoria",label:"Categoría",options:categories.filter(c=>all.some(p=>p.category===c))},{name:"vehiculo",label:"Marca del vehículo",options:unique(all.map(p=>p.brand))},{name:"modelo",label:"Modelo",options:unique(all.map(p=>p.model))},{name:"anio",label:"Año",options:unique(all.map(p=>p.year))},{name:"motor",label:"Motorización",options:unique(all.map(p=>p.engine))},{name:"precio",label:"Precio",options:unique(all.map(priceGroup))},{name:"disponibilidad",label:"Disponibilidad",options:unique(all.filter(p=>p.stock!==null).map(p=>p.stock!>0?"Disponible":"Sin stock"))}].filter(f=>f.options.length);
 const values=Object.fromEntries(fields.map(f=>[f.name,f.options.includes(get(f.name))?get(f.name):""]));
 const categoria=values.categoria||"";
 const order=["relevancia","vendidos","precio-asc","precio-desc","nombre"].includes(get("orden"))?get("orden"):"relevancia";
 const result=(await catalogSearchIndex()).search(q,categoria);
 let matches=result.matches.map(m=>m.product).filter(p=>(!values.vehiculo||p.brand===values.vehiculo)&&(!values.modelo||p.model===values.modelo)&&(!values.anio||p.year===values.anio)&&(!values.motor||p.engine===values.motor)&&(!values.precio||priceGroup(p)===values.precio)&&(!values.disponibilidad||(p.stock!==null&&(p.stock>0?"Disponible":"Sin stock")===values.disponibilidad)));
 const ranks=new Map(all.filter(p=>p.slug.startsWith("ref-")).map((p,i)=>[p.slug,i]));
 if(order==="vendidos")matches.sort((a,b)=>(ranks.get(a.slug)??Infinity)-(ranks.get(b.slug)??Infinity));
 if(order==="nombre")matches.sort((a,b)=>a.name.localeCompare(b.name,"es"));
 if(order==="precio-asc"||order==="precio-desc")matches.sort((a,b)=>a.price===null?(b.price===null?0:1):b.price===null?-1:(a.price-b.price)*(order==="precio-asc"?1:-1));
 const pages=Math.max(1,Math.ceil(matches.length/pageSize)),page=Math.min(pages,Math.max(1,Number.isSafeInteger(Number(get("pagina")))?Number(get("pagina")):1));
 const href=(pageNumber=1,remove?:string)=>{const query=new URLSearchParams();if(q)query.set("q",q);for(const [k,v] of Object.entries(values))if(v&&k!==remove)query.set(k,v);if(order!=="relevancia")query.set("orden",order);if(pageNumber>1)query.set("pagina",String(pageNumber));return "/catalogo"+(query.size?"?"+query:"")};
 return <div className="wrap interior commercial-catalog"><div className="crumb"><Link href="/">Inicio</Link> / <Link href="/catalogo">Catálogo</Link>{categoria&&" / "+categoria}</div><div className="page-head"><h1>{categoria==="Kits"?"Kits de mantenimiento":categoria==="Filtros de polen"?"Filtros de habitáculo":categoria||"Todos los repuestos"}</h1></div>
 <CatalogControls fields={fields} values={values} q={q} order={order}>
 <p className="result-count">{matches.length} producto(s) encontrados {q&&"para “"+q+"”"}</p>
 <div className="active-filters">{Object.entries(values).filter(([,v])=>v).map(([k,v])=><Link href={href(1,k)} key={k}>{v} ×</Link>)}</div>
 {result.notice&&<p className="smart-search-notice">{result.notice}</p>}
 {matches.length?<><div className="products-grid">{matches.slice((page-1)*pageSize,page*pageSize).map(p=><ProductCard key={p.slug} product={p}/>)}</div>{pages>1&&<nav className="catalog-pagination" aria-label="Páginas del catálogo">{page>1?<Link href={href(page-1)}>Anterior</Link>:<span/>}<span>Página {page} de {pages}</span>{page<pages?<Link href={href(page+1)}>Siguiente</Link>:<span/>}</nav>}</>:<div className="empty"><h2>No encontramos resultados</h2><div className="smart-search-suggestions">{result.suggestions.map(s=><Link key={s} href={"/catalogo?q="+encodeURIComponent(s)}>{s}</Link>)}</div><Link className="cta" href="/catalogo">Ver todos</Link></div>}
 <p className="disclaimer">Las asociaciones por vehículo requieren confirmación técnica.</p></CatalogControls></div>;
}
