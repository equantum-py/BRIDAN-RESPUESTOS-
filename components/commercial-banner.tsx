import Link from "next/link";
import {getBanners,type BannerSlot} from "@/lib/banners";
/** Contenido publicitario íntegramente dentro de cada archivo de imagen. Sin overlays HTML. */
export function CommercialBanner({slot}:{slot:BannerSlot}){
 const banners=getBanners(slot);
 if(!banners.length)return null;
 return <section className={slot==="hero"?"banner-hero":"banner-secondary"} aria-label={slot==="hero"?"Publicidad BRIDAN":"Campañas BRIDAN"}>
  <div className={slot==="hero"?"banner-hero-container":"wrap banner-secondary-grid"}>
   {banners.map(b=><Link key={b.id} className="banner-link" href={b.href} aria-label={b.alt}>
    <picture><source media="(max-width: 700px)" srcSet={b.mobileImage}/><img src={b.desktopImage} alt={b.alt} width={slot==="hero"?1920:1200} height={slot==="hero"?500:320} loading={slot==="hero"?"eager":"lazy"} decoding="async"/></picture>
   </Link>)}
  </div>
 </section>
}
