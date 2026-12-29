import Link from "next/link";
import {ArrowRight,Headset,ShieldCheck,Truck,Wrench,Droplet,Fuel,SlidersHorizontal,Wind} from "lucide-react";
import {type Category} from "@/lib/products";
import {allCatalogProducts} from "@/lib/filter-catalog";
import {ProductCard} from "@/components/product-card";
import {CommercialCarousel} from "@/components/commercial-carousel";
import {SmartSearch} from "@/components/smart-search";
import {VehicleBrandCarousel} from "@/components/vehicle-brand-carousel";
export const dynamic="force-dynamic";
const categoryHref=(c:Category)=>"/catalogo?categoria="+encodeURIComponent(c);
const needs=[
 {category:"Filtros de aceite",title:"Cambiar aceite y filtros",mobile:"Aceite y filtros",art:"oil",Icon:Droplet},
 {category:"Filtros de aire",title:"Filtros de aire",mobile:"Aire",art:"air",Icon:Wind},
 {category:"Filtros de combustible",title:"Filtros de combustible",mobile:"Combustible",art:"fuel",Icon:Fuel},
 {category:"Filtros de polen",title:"Filtros de habitáculo (polen)",mobile:"Habitáculo",art:"cabin",Icon:SlidersHorizontal},
] as const;
export default async function Home(){
 const all=await allCatalogProducts();
 const best=all.filter(p=>p.sku&&p.slug.startsWith("ref-")).slice(0,20);
 return <div className="commercial-home need-home">
 <section className="masterparts-home-hero" aria-label="MASTERPARTS" style={{background:"#071C2E",color:"#fff"}}>
  <style>{`@media(min-width:768px){.masterparts-home-hero{position:relative}.masterparts-search-band{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);z-index:5;background:transparent!important}.masterparts-home-search{padding-top:0!important;padding-bottom:0!important}.masterparts-home-search h1,.masterparts-home-search .smart-search-frequent{ text-shadow:0 1px 5px #071C2E}}`}</style>
  <picture style={{display:"block"}}>
   <source media="(max-width: 767px)" srcSet="/banners/masterparts-home-mobile.webp"/>
   <img src="/banners/masterparts-home-desktop.webp" alt="MASTERPARTS — Repuestos y filtros" fetchPriority="high" width={1920} height={640} style={{display:"block",width:"100%",height:"auto"}}/>
  </picture>
 <section className="masterparts-search-band" aria-labelledby="home-title" style={{background:"#071C2E",color:"#fff"}}>
  <div className="wrap masterparts-home-search" style={{paddingTop:16,paddingBottom:20}}>
   <div style={{maxWidth:760,margin:"0 auto"}}>
    <h1 id="home-title" style={{fontSize:"clamp(16px,2vw,22px)",fontWeight:500,margin:"0 0 10px",color:"#fff"}}>Encontrá el repuesto para tu vehículo</h1>
    <SmartSearch hero/>
   </div>
  </div>
 </section>
 </section>
 <div className="benefits"><div className="wrap benefit-list">
  <div><Truck aria-hidden="true"/><span><b>Atención en Paraguay</b><small>Entrega a confirmar</small></span></div>
  <div><ShieldCheck aria-hidden="true"/><span><b>Repuestos</b><small>Para mantenimiento</small></span></div>
  <div><Headset aria-hidden="true"/><span><b>Asesoramiento</b><small>Te ayudamos a elegir</small></span></div>
  <div><Wrench aria-hidden="true"/><span><b>Para talleres</b><small>Atención comercial</small></span></div>
 </div></div>
 <div className="wrap need-content">
  <section id="categorias" className="need-categories">
   <div className="section-heading"><h2>¿Qué necesitás hoy?</h2><Link className="section-link" href="/catalogo">Ver todos <ArrowRight size={16}/></Link></div>
   <div className="need-grid">{needs.filter(n=>all.some(p=>p.category===n.category)).map(({category,title,mobile,art,Icon})=><Link key={category} className={"need-tile need-"+art} href={categoryHref(category)} aria-label={title}>
    <span className="need-tile-art" aria-hidden="true"/><Icon size={26} aria-hidden="true"/>
    <strong className="need-label-desktop">{title}</strong><strong className="need-label-mobile">{mobile}</strong><span className="need-arrow"><ArrowRight size={17}/></span>
   </Link>)}</div>
  </section>

  <div className="need-bottom">
   {best.length>0&&<section className="commercial-shelf need-popular" id="mas-vendidos"><div className="section-heading"><h2>Los más vendidos</h2><Link href="/catalogo?orden=vendidos" className="section-link">Ver todos <ArrowRight size={16}/></Link></div><CommercialCarousel kind="filters" label="Los más vendidos" controls><div className="products-grid">{best.map(p=><ProductCard key={p.slug} product={p}/>)}</div></CommercialCarousel></section>}
   <VehicleBrandCarousel compact/>
  </div>
  <section className="need-solutions" style={{marginTop:24,marginBottom:12}} aria-label="Soluciones de mantenimiento">
   <article className="need-promo need-kits" id="kits"><div className="need-promo-art" aria-hidden="true"/><div className="need-promo-copy"><h2>Kits de mantenimiento</h2><p>Todo lo que tu vehículo necesita en un solo kit.</p><Link className="cta" href={categoryHref("Kits")}>Ver kits disponibles <ArrowRight size={15}/></Link></div></article>
   <article className="need-promo need-workshop"><div className="need-promo-art" aria-hidden="true"/><div className="need-promo-copy"><h2>¿Tenés un taller mecánico?</h2><p>Cotizaciones y asesoramiento técnico.</p><Link className="cta" href="/talleres">Solicitar atención comercial <ArrowRight size={15}/></Link></div></article>
  </section>
 </div>
 </div>;
}
