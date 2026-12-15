import Link from "next/link";
import Image from "next/image";
import {ArrowRight,Headset,ShieldCheck,Truck,Wrench} from "lucide-react";
import {products} from "@/lib/products";
import {ProductCard} from "@/components/product-card";
import {CommercialCarousel} from "@/components/commercial-carousel";
import {CommercialBanner} from "@/components/commercial-banner";
import {VehicleBrandCarousel} from "@/components/vehicle-brand-carousel";
import {whatsappUrl} from "@/lib/contact";
const categories=[
 {name:"Kits de mantenimiento",href:"/catalogo?categoria=Kits",image:"/products/kit-hilux.svg"},
 {name:"Filtros de aceite",href:"/catalogo?categoria=Filtros%20de%20aceite",image:"/products/filtro-aceite-sellado.svg"},
 {name:"Filtros de aire",href:"/catalogo?categoria=Filtros%20de%20aire",image:"/products/filtro-aire-toyota.svg"},
 {name:"Filtros de combustible",href:"/catalogo?categoria=Filtros%20de%20combustible",image:"/products/filtro-combustible-ilustrativo.svg"},
 {name:"Filtros de polen",href:"/catalogo?categoria=Filtros%20de%20polen",image:"/products/filtro-polen-ilustrativo.svg"}
];
export default function Home(){
 const kits=products.filter(p=>p.category==="Kits");
 const filters=(()=>{
 const all=products.filter(p=>p.category!=="Kits");
 const desired=["filtro-aceite-sellado","filtro-aire-toyota","filtro-combustible-hilux","filtro-polen-amarok-3","filtro-aceite-cartucho","filtro-aire-amarok-2","filtro-combustible-amarok-3","filtro-polen-hilux","filtro-aceite-amarok-2","filtro-aire-hilux","filtro-combustible-amarok-2","filtro-polen-amarok-2"];
 const selected=desired.map(slug=>all.find(p=>p.slug===slug)).filter((p):p is typeof products[number]=>Boolean(p));
 return selected;
 })();
 return <>
 <CommercialBanner slot="hero"/>
 <div className="benefits"><div className="wrap benefit-list">
  <div><Truck aria-hidden="true"/><span><b>Atención en Paraguay</b><small>Opciones de entrega a confirmar</small></span></div>
  <div><ShieldCheck aria-hidden="true"/><span><b>Comprá con orientación</b><small>Consultá compatibilidad exacta</small></span></div>
  <div><Wrench aria-hidden="true"/><span><b>Para talleres mecánicos</b><small>Repuestos de mantenimiento</small></span></div>
 </div></div>

 <section className="wrap section category-section"><div className="section-heading"><div><h2>Comprá por categoría</h2></div><Link href="/catalogo" className="section-link">Ver catálogo <ArrowRight size={17}/></Link></div>
 <CommercialCarousel kind="categories" label="Categorías de repuestos"><div className="category-grid">{categories.filter(c=>products.some(p=>c.href.includes(encodeURIComponent(p.category))||c.href.endsWith(p.category))).map(c=><Link href={c.href} key={c.name} className="category-visual"><span className="category-image"><Image src={c.image} alt={"Ilustración de "+c.name} width={260} height={177}/></span><strong>{c.name}</strong></Link>)}</div></CommercialCarousel></section>
 {kits.length>0&&<section className="wrap section" id="kits"><div className="section-heading"><div><h2>Kits de mantenimiento</h2></div><Link href="/catalogo?categoria=Kits" className="section-link">Ver todos <ArrowRight size={17}/></Link></div><CommercialCarousel kind="kits" label="Kits de mantenimiento"><div className="products-grid">{kits.map(p=><ProductCard key={p.slug} product={p}/>)}</div></CommercialCarousel></section>}
 <CommercialBanner slot="secondary"/>
 <VehicleBrandCarousel/>
 {filters.length>0&&<section className="wrap section"><div className="section-heading"><div><h2>Filtros destacados</h2></div><Link href="/catalogo" className="section-link">Ver catálogo <ArrowRight size={17}/></Link></div><CommercialCarousel kind="filters" label="Filtros destacados" controls><div className="products-grid">{filters.map(p=><ProductCard key={p.slug} product={p}/>)}</div></CommercialCarousel></section>}
 <section className="wrap section workshop-section"><div className="workshop-card"><div className="workshop-icon"><Wrench size={27}/></div><div><h2>Soluciones para talleres mecánicos</h2></div><Link href="/talleres" className="workshop-action">Ver soluciones <ArrowRight size={18}/></Link></div></section>
 <section className="wrap assistance"><Headset size={28}/><div><h2>¿Necesitás ayuda para identificar un repuesto?</h2><p>Confirmá año, motorización y código de referencia antes de comprar.</p></div>{whatsappUrl&&<a className="cta" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Consultar por WhatsApp <ArrowRight size={18}/></a>}</section>
 </>;
}
