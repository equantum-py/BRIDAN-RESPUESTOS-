"use client";
import {useCallback,useEffect,useRef,useState,type ReactNode} from "react";
import {ChevronLeft,ChevronRight} from "lucide-react";
type Props={children:ReactNode;label:string;kind:"categories"|"kits"|"filters";controls?:boolean};
export function CommercialCarousel({children,label,kind,controls=false}:Props){
 const track=useRef<HTMLDivElement>(null);
 const [state,setState]=useState({start:true,end:true});
 const update=useCallback(()=>{
  const el=track.current;if(!el)return;
  setState({start:el.scrollLeft<=2,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-2});
 },[]);
 useEffect(()=>{
  const el=track.current;if(!el)return;
  update();
  const observer=new ResizeObserver(update);
  observer.observe(el);
  for(const child of el.children)observer.observe(child);
  return ()=>observer.disconnect();
 },[update,children]);
 const move=(direction:-1|1)=>{
  const el=track.current;if(!el)return;
  const first=el.querySelector<HTMLElement>(".product-card,.category-visual");
  const gap=parseFloat(getComputedStyle(el.firstElementChild||el).columnGap)||0;
  const itemWidth=(first?.getBoundingClientRect().width||el.clientWidth)+gap;
  const step=itemWidth*Math.max(1,Math.round((el.clientWidth+gap)/itemWidth));
  el.scrollBy({left:direction*step,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
 };
 return <div className={"commercial-carousel commercial-carousel-"+kind}>
  {controls&&<div className="commercial-carousel-controls"><button type="button" aria-label={"Anterior en "+label} onClick={()=>move(-1)} disabled={state.start}><ChevronLeft size={19}/></button><button type="button" aria-label={"Siguiente en "+label} onClick={()=>move(1)} disabled={state.end}><ChevronRight size={19}/></button></div>}
  <div ref={track} className="commercial-carousel-track" role="region" aria-label={label} tabIndex={0} onScroll={update}>{children}</div>
 </div>;
}
