import Link from "next/link";
import Image from "next/image";
import {ArrowRight,Headset,ShieldCheck,Truck,Wrench,Settings,SlidersHorizontal} from "lucide-react";
import {categories,type Category,type Product} from "@/lib/products";
import {allCatalogProducts} from "@/lib/filter-catalog";
import {ProductCard} from "@/components/product-card";
import {CommercialCarousel} from "@/components/commercial-carousel";
import {CommercialBanner} from "@/components/commercial-banner";
import {VehicleBrandCarousel} from "@/components/vehicle-brand-carousel";
import {whatsappUrl} from "@/lib/contact";
export const dynamic="force-dynamic";
const categoryImages:Partial<Record<Category,string>>={"Kits":"/products/kit-hilux.svg","Filtros de aceite":"/products/filtro-aceite-sellado.svg","Filtros de aire":"/products/filtro-aire-toyota.svg","Filtros de combustible":"/products/filtro-combustible-ilustrativo.svg","Filtros de polen":"/products/filtro-polen-ilustrativo.svg"};
const categoryOrder:Category[]=["Kits","Filtros de aceite","Filtros de aire","Filtros de combustible","Filtros de polen","Filtros de caja","Filtros hidráulicos","Otros repuestos"];
const label=(c:Category)=>c==="Kits"?"Kits de mantenimiento":c==="Filtros de polen"?"Filtros de habitáculo":c;
const categoryHref=(c:Category)=>"/catalogo?categoria="+encodeURIComponent(c);
function Shelf({title,items,href,kind="filters",id}:{title:string;items:Product[];href:string;kind?:"kits"|"filters";id?:string}){
 if(!items.length)return null;
 return <section className="wrap section commercial-shelf" id={id}><div className="section-heading"><h2>{title}</h2><Link href={href} className="section-link">Ver todos <ArrowRight size={16}/></Link></div><CommercialCarousel kind={kind} label={title} controls><div className="products-grid">{items.map(p=><ProductCard key={p.slug} product={p}/>)}</div></CommercialCarousel></section>
}
export default async function Home(){
 const all=await allCatalogProducts();
 // Imported references arrive in historical order. Never expose units or ranks.
 const best=all.filter(p=>p.sku&&p.slug.startsWith("ref-")).slice(0,20);
 const featured=new Set(best.map(p=>p.slug));
 const section=(c:Category)=>all.filter(p=>p.category===c&&!featured.has(p.slug)).slice(0,15);
 return <div className="commercial-home">
 <CommercialBanner slot="hero"/>
 <div className="benefits"><div className="wrap benefit-list">
  <div><Truck aria-hidden="true"/><span><b>Atención en Paraguay</b><small>Entrega a confirmar</small></span></div>
  <div><ShieldCheck aria-hidden="true"/><span><b>Repuestos de mantenimiento</b><small>Consultá disponibilidad</small></span></div>
  <div><Headset aria-hidden="true"/><span><b>Asesoramiento</b><small>Te ayudamos a elegir</small></span></div>
  <div><Wrench aria-hidden="true"/><span><b>Para talleres</b><small>Soluciones de mantenimiento</small></span></div>
 </div></div>
 <section className="wrap section category-section" id="categorias"><div className="section-heading"><h2>Comprá por categoría</h2><Link href="/catalogo" className="section-link">Ver todas <ArrowRight size={16}/></Link></div>
 <CommercialCarousel kind="categories" label="Categorías de repuestos"><div className="category-grid">{categoryOrder.filter(c=>categories.includes(c)&&all.some(p=>p.category===c)).map(c=><Link href={categoryHref(c)} key={c} className="category-visual"><span className="category-image">{categoryImages[c]?<Image src={categoryImages[c]!} alt={"Ilustración de "+label(c)} width={260} height={177}/>:c==="Otros repuestos"?<Settings aria-hidden="true" size={45}/>:<SlidersHorizontal aria-hidden="true" size={44}/>}</span><strong>{label(c)}</strong></Link>)}</div></CommercialCarousel></section>
 <Shelf id="mas-vendidos" title="Los más vendidos" items={best} href="/catalogo?orden=vendidos"/>
 <Shelf id="kits" title="Kits de mantenimiento" kind="kits" items={section("Kits")} href={categoryHref("Kits")}/>
 <CommercialBanner slot="secondary"/>
 <VehicleBrandCarousel/>
 {(["Filtros de aire","Filtros de aceite","Filtros de combustible","Filtros de polen"] as Category[]).map(c=><Shelf key={c} title={label(c)} items={section(c)} href={categoryHref(c)}/>)}
 <section className="wrap section workshop-section"><div className="workshop-card"><div className="workshop-icon"><Wrench size={27}/></div><div><h2>Soluciones para talleres mecánicos</h2></div><Link href="/talleres" className="workshop-action">Ver soluciones <ArrowRight size={18}/></Link></div></section>
 <section className="wrap assistance"><Headset size={28}/><div><h2>¿Necesitás ayuda para identificar un repuesto?</h2><p>Confirmá año, motorización y código de referencia antes de comprar.</p></div>{whatsappUrl&&<a className="cta" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Consultar por WhatsApp <ArrowRight size={18}/></a>}</section>
 </div>;
}
