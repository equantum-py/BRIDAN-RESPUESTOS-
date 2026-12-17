import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {Info} from "lucide-react";
import {gs,canPurchase,kitComponents} from "@/lib/products";
import {findCatalogProduct,allCatalogProducts} from "@/lib/filter-catalog";
import {ProductGallery} from "@/components/product-gallery";
import {ProductCard} from "@/components/product-card";
import {CommercialCarousel} from "@/components/commercial-carousel";
import {ProductImage} from "@/components/product-image";
import {WhatsappContact} from "@/components/whatsapp-contact";
import {PriceConsult} from "@/components/price-consult";
import {BuyProduct} from "@/components/buy-product";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const p=await findCatalogProduct(slug);return {title:p?.name||"Producto"};}
export default async function Product({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const p=await findCatalogProduct(slug);if(!p)notFound();
 const sale=canPurchase(p);
 const components=kitComponents(p);
 const related=(await allCatalogProducts()).filter(x=>x.category===p.category&&x.slug!==p.slug).slice(0,10);
 return <div className="wrap interior commercial-detail"><div className="crumb"><Link href="/">Inicio</Link> / <Link href="/catalogo">Catálogo</Link> / {p.name}</div><div className="detail-grid">
 <ProductGallery product={p}/>
 <div className="detail-info"><span className="eyebrow">{p.category.toUpperCase()}</span><h1>{p.name}</h1>{p.brand&&<b className="detail-vehicle">{p.vehicle} · Aplicación a confirmar</b>}{p.sku&&<p className="product-reference">Código: {p.sku}</p>}{p.manufacturerReference&&<p className="product-reference">Ref. {p.manufacturerReference}</p>}
 {p.stock!==null&&<p className="detail-stock">{p.stock>0?"Disponible":"Sin stock"}</p>}{sale?<><div className="price-label">PRECIO CONTADO</div><strong className="big-price">{gs(p.price!)}</strong><BuyProduct slug={p.slug}/></>:<><strong className="big-price price-pending">{p.price!==null?gs(p.price):"Consultar precio"}</strong><PriceConsult product={p}/></>}
 {sale&&<WhatsappContact productName={p.name} reference={p.manufacturerReference||undefined}/>}
 <div className="warning"><Info size={22}/><div><b>¿Es compatible con tu vehículo?</b><p>Verificá año, motorización y referencia antes de comprar.</p></div></div></div></div>
 {components.length>0&&<section className="kit-components"><h2>Este kit incluye</h2><div className="kit-components-grid">{components.map(item=><Link href={"/producto/"+item.slug} className="kit-component" key={item.slug}><span className="kit-component-image"><ProductImage product={item}/></span><strong>{item.name}</strong>{item.manufacturerReference&&<small>Ref. {item.manufacturerReference}</small>}</Link>)}</div><p>Los componentes están pendientes de identificación de referencia y confirmación de venta individual.</p></section>}
 <div className="detail-description"><details open><summary>Descripción</summary><p>{p.description}</p>{!p.image&&!p.images.length&&<p>Fotografía real pendiente.</p>}</details>{p.brand&&<details><summary>Asociación vehicular a confirmar</summary><p>{[p.brand,p.model,p.year,p.engine].filter(Boolean).join(" · ")}. Confirmá aplicación exacta antes de comprar.</p></details>}</div>{related.length>0&&<section className="section commercial-shelf"><div className="section-heading"><h2>Productos relacionados</h2><Link className="section-link" href={"/catalogo?categoria="+encodeURIComponent(p.category)}>Ver todos</Link></div><CommercialCarousel kind="filters" label="Productos relacionados" controls><div className="products-grid">{related.map(product=><ProductCard key={product.slug} product={product}/>)}</div></CommercialCarousel></section>}</div>;
}
