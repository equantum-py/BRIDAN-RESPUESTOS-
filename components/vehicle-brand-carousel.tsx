"use client";
import {useEffect,useRef} from "react";
import Link from "next/link";
import {ArrowRight} from "lucide-react";

const source="https://cdn.jsdelivr.net/gh/vehiclespecs/brand-logos@3f0929e70e0a9a2a502063edc4b3e5c0146cba74/";
const brands=[{"name":"Toyota","src":"toyota-logo.svg","query":"Toyota"},{"name":"Volkswagen","src":"volkswagen-logo.svg","query":"Volkswagen"},{"name":"Chevrolet","src":"chevrolet-logo.png","query":null},{"name":"Hyundai","src":"hyundai-logo.svg","query":null},{"name":"Kia","src":"kia-logo.svg","query":null},{"name":"Nissan","src":"nissan-logo.svg","query":null},{"name":"Ford","src":"ford-logo.png","query":null},{"name":"Mitsubishi","src":"mitsubishi-logo.svg","query":null},{"name":"Fiat","src":"fiat-logo.svg","query":null},{"name":"Renault","src":"renault-logo.svg","query":null},{"name":"Honda","src":"honda-logo.png","query":null},{"name":"Mazda","src":"mazda-logo.svg","query":null},{"name":"Suzuki","src":"suzuki-logo.svg","query":null},{"name":"Peugeot","src":"peugeot-logo.svg","query":null},{"name":"BMW","src":"bmw-logo.svg","query":null},{"name":"Mercedes-Benz","src":"mercedes-benz-logo.svg","query":null},{"name":"Audi","src":"audi-logo.svg","query":null},{"name":"Isuzu","src":"isuzu-logo.svg","query":null},{"name":"Jeep","src":"jeep-logo.svg","query":null},{"name":"Chery","src":"chery-logo.png","query":null}];

export function VehicleBrandCarousel({compact=false}:{compact?:boolean}){
 const viewport=useRef<HTMLDivElement>(null);
 const paused=useRef(false);
 const reduced=useRef(false);
 const resumeTimer=useRef<number|undefined>(undefined);

 useEffect(()=>{
  const el=viewport.current;
  if(!el)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>{reduced.current=media.matches};
  sync();
  media.addEventListener("change",sync);
  let visible=true;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting},{threshold:0});
  observer.observe(el);
  let frame=0,last=0;
  const step=(now:number)=>{
   if(!paused.current&&!reduced.current&&visible){
    const elapsed=last?Math.min(now-last,64):16;
    const halfway=el.scrollWidth/2;
    if(halfway>0){
     el.scrollLeft+=elapsed*0.024;
     if(el.scrollLeft>=halfway)el.scrollLeft-=halfway;
    }
   }
   last=now;
   frame=requestAnimationFrame(step);
  };
  frame=requestAnimationFrame(step);
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();media.removeEventListener("change",sync);if(resumeTimer.current)window.clearTimeout(resumeTimer.current)};
 },[]);
 const pause=()=>{paused.current=true;if(resumeTimer.current)window.clearTimeout(resumeTimer.current)};
 const unpause=()=>{paused.current=false};
 const resumeTouch=()=>{if(resumeTimer.current)window.clearTimeout(resumeTimer.current);resumeTimer.current=window.setTimeout(unpause,1800)};
 const render=(copy:boolean)=>brands.map(brand=>{
  const visual=<img src={source+brand.src} alt={copy?"":"Logotipo de "+brand.name} loading="lazy" decoding="async" draggable={false}/>;
  return <span className="brand-logo-item" key={brand.name}>
   {brand.query?<Link tabIndex={copy?-1:0} href={"/catalogo?vehiculo="+encodeURIComponent(brand.query)} aria-label={copy?undefined:"Explorar repuestos "+brand.name}>{visual}</Link>:<span className="brand-logo-static" title={brand.name}>{visual}</span>}
  </span>;
 });
 if(compact)return <section id="vehiculo" className="need-brand-panel" aria-labelledby="need-brand-title">
  <h2 id="need-brand-title">Explorá por marca de vehículo</h2>
  <div className="need-brand-grid">{[brands[0],brands[1],brands[6],brands[3],brands[2],brands[4]].map(brand=><Link key={brand.name} href={brand.query?"/catalogo?vehiculo="+encodeURIComponent(brand.query):"/catalogo?q="+encodeURIComponent(brand.name)} aria-label={"Buscar repuestos "+brand.name}><img src={"/home/brands/"+brand.src} alt="" width={74} height={36} onError={e=>{e.currentTarget.hidden=true}}/><span>{brand.name}</span></Link>)}</div>
  <Link className="section-link" href="/catalogo">Ver catálogo completo <ArrowRight size={15}/></Link>
 </section>;
 return <section className="brand-marquee-section" aria-labelledby="brand-marquee-title" id="vehiculo">
  <div className="wrap brand-marquee-heading"><h2 id="brand-marquee-title">Explorá por marca de vehículo</h2></div>
  <div ref={viewport} className="brand-marquee-viewport" tabIndex={0} role="region" aria-label="Logotipos de fabricantes de vehículos, desplazá horizontalmente" onMouseEnter={pause} onMouseLeave={unpause} onFocusCapture={pause} onBlurCapture={unpause} onTouchStart={pause} onTouchEnd={resumeTouch} onTouchCancel={resumeTouch}>
   <div className="brand-logo-group">{render(false)}</div>
   <div className="brand-logo-group" aria-hidden="true">{render(true)}</div>
  </div>
 </section>;
}
