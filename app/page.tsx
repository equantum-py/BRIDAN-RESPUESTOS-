import Link from "next/link";
import Image from "next/image";
import {ArrowRight,Headset,ShieldCheck,Truck,Wrench} from "lucide-react";
import {products} from "@/lib/products";
import {ProductCard} from "@/components/product-card";
import {Finder} from "@/components/finder";
import {CommercialBanner} from "@/components/commercial-banner";
import {whatsappUrl} from "@/lib/contact";
const categories=[
 {name:"Kits de mantenimiento",href:"/catalogo?categoria=Kits",image:"/products/kit-hilux.svg",detail:"4 filtros por kit"},
 {name:"Filtros de aceite",href:"/catalogo?categoria=Filtros%20de%20aceite",image:"/products/filtro-aceite-sellado.svg",detail:"Aceite sellado y cartucho"},
 {name:"Filtros de aire",href:"/catalogo?categoria=Filtros%20de%20aire",image:"/products/filtro-aire-toyota.svg",detail:"Filtros Toyota"}
];
export default function Home(){
 const kits=products.filter(p=>p.category==="Kits");
 const filters=products.filter(p=>p.category!=="Kits");
 return <>
 <CommercialBanner slot="hero"/>
 <div className="benefits"><div className="wrap benefit-list">
  <div><Truck aria-hidden="true"/><span><b>Atención en Paraguay</b><small>Opciones de entrega a confirmar</small></span></div>
  <div><ShieldCheck aria-hidden="true"/><span><b>Comprá con orientación</b><small>Consultá compatibilidad exacta</small></span></div>
  <div><Wrench aria-hidden="true"/><span><b>Para talleres mecánicos</b><small>Repuestos de mantenimiento</small></span></div>
 </div></div>
 <section className="wrap section category-section"><div className="section-heading"><div><span className="eyebrow">REPUESTOS AUTOMOTRICES</span><h2>Comprá por categoría</h2></div><Link href="/catalogo" className="section-link">Ver catálogo <ArrowRight size={17}/></Link></div>
 <div className="category-grid">{categories.filter(c=>products.some(p=>c.href.includes(encodeURIComponent(p.category))||c.href.endsWith(p.category))).map(c=><Link href={c.href} key={c.name} className="category-visual"><span className="category-image"><Image src={c.image} alt={"Ilustración de "+c.name} width={260} height={177}/></span><strong>{c.name}</strong><small>{c.detail}</small><ArrowRight size={17} aria-hidden="true" className="category-arrow"/></Link>)}</div></section>
 <Finder/>
 {kits.length>0&&<section className="wrap section" id="kits"><div className="section-heading"><div><span className="eyebrow">TU PRÓXIMO SERVICE</span><h2>Kits de mantenimiento</h2><p>Encontrá el kit y consultá la aplicación antes de comprar.</p></div><Link href="/catalogo?categoria=Kits" className="section-link">Ver todos <ArrowRight size={17}/></Link></div><div className="products-grid">{kits.map(p=><ProductCard key={p.slug} product={p}/>)}</div></section>}
 <CommercialBanner slot="secondary"/>
 <section className="wrap section brands-section"><div className="section-heading"><div><span className="eyebrow">REFERENCIAS DEL CATÁLOGO</span><h2>Explorá por marca de vehículo</h2><p>La búsqueda no garantiza compatibilidad técnica.</p></div></div><div className="vehicle-brands">
  <Link href="/catalogo?q=Toyota" aria-label="Explorar referencias Toyota" className="brand-tile"><span aria-hidden="true" className="vehicle-emblem">T</span><strong>TOYOTA</strong><small>Ver repuestos <ArrowRight size={14}/></small></Link>
  <Link href="/catalogo?q=Volkswagen" aria-label="Explorar referencias Volkswagen" className="brand-tile"><span aria-hidden="true" className="vehicle-emblem">V</span><strong>VOLKSWAGEN</strong><small>Ver repuestos <ArrowRight size={14}/></small></Link>
 </div></section>
 {filters.length>0&&<section className="wrap section"><div className="section-heading"><div><span className="eyebrow">MANTENIMIENTO AUTOMOTRIZ</span><h2>Filtros destacados</h2><p>Precios de contado en guaraníes.</p></div><Link href="/catalogo" className="section-link">Ver catálogo <ArrowRight size={17}/></Link></div><div className="products-grid">{filters.map(p=><ProductCard key={p.slug} product={p}/>)}</div></section>}
 <section className="wrap section workshop-section"><div className="workshop-card"><div className="workshop-icon"><Wrench size={27}/></div><div><span className="eyebrow">BRIDAN PARA PROFESIONALES</span><h2>Soluciones para talleres mecánicos</h2><p>Consultá referencias y prepará tu próxima compra. El portal profesional se encuentra en desarrollo.</p></div><Link href="/talleres" className="workshop-action">Ver soluciones <ArrowRight size={18}/></Link></div></section>
 <section className="wrap assistance"><Headset size={28}/><div><h2>¿Necesitás ayuda para identificar un repuesto?</h2><p>Confirmá año, motorización y código de referencia antes de comprar.</p></div>{whatsappUrl&&<a className="cta" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Consultar por WhatsApp <ArrowRight size={18}/></a>}</section>
 </>;
}
