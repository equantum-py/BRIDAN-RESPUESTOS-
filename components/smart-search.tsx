"use client";
import Link from "next/link";
import {useRouter,usePathname} from "next/navigation";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {Search,X,ArrowRight,Clock3,Package,LoaderCircle,ChevronRight} from "lucide-react";
import {gs,categories} from "@/lib/products";
import {SEARCH_QUERY_LIMIT,type SearchResult,type SearchMatch} from "@/lib/smart-search";
import {ProductImage} from "./product-image";

const recentKey="bridan-search-recent-v1";
const catalogUrl=(q:string,category?:string)=>"/catalogo?"+new URLSearchParams({...q?{q}:{},...category?{categoria:category}:{}}).toString();
function readRecent():string[]{
 try{const value:unknown=JSON.parse(localStorage.getItem(recentKey)||"[]");return Array.isArray(value)?value.filter((v):v is string=>typeof v==="string"&&v.length>0&&v.length<=SEARCH_QUERY_LIMIT).slice(0,5):[]}catch{return []}
}
function SearchProduct({match,onOpen}:{match:SearchMatch;onOpen:()=>void}){
 const p=match.product;
 return <Link href={"/producto/"+p.slug} className="smart-search-product" onClick={onOpen} prefetch={false}>
  <div className="smart-search-image"><ProductImage product={p}/></div>
  <div className="smart-search-product-copy"><strong>{p.name}</strong>{p.sku&&<small>Código: {p.sku}</small>}{p.manufacturerReference&&<small>Ref. {p.manufacturerReference}</small>}<b>{p.price!==null?gs(p.price):"Consultar precio"}</b><small>{p.stock===null?"Consultar disponibilidad":p.stock>0?"Disponible":"Sin stock"}</small></div>
  <ChevronRight size={16} aria-hidden="true" className="smart-search-chevron"/>
 </Link>;
}
export function SmartSearch(){
 const router=useRouter(),pathname=usePathname();
 const [q,setQ]=useState(""),[open,setOpen]=useState(false),[recent,setRecent]=useState<string[]>([]);
 const [result,setResult]=useState<SearchResult|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 const root=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null),suppressFocus=useRef(false);
 const cache=useRef(new Map<string,{result:SearchResult;at:number}>());
 const query=q.trim();
 function close(restore=false){
  setOpen(false);
  if(restore){suppressFocus.current=true;input.current?.focus();suppressFocus.current=false}
  else input.current?.blur();
 }
 function remember(value:string){
  if(!value.trim())return;
  const updated=[value.trim(),...readRecent().filter(item=>item.toLowerCase()!==value.trim().toLowerCase())].slice(0,5);
  setRecent(updated);
  try{localStorage.setItem(recentKey,JSON.stringify(updated))}catch{}
 }
 function activate(){if(suppressFocus.current)return;setRecent(readRecent());setOpen(true)}
 useEffect(()=>{setOpen(false)},[pathname]);
 useEffect(()=>{
  if(!open)return;
  const outside=(event:PointerEvent)=>{if(root.current&&!root.current.contains(event.target as Node))close()};
  const key=(event:KeyboardEvent)=>{
   if(event.key==="Escape"){event.preventDefault();close(true)}
   if(event.key==="Tab"&&window.matchMedia("(max-width:780px)").matches&&root.current){
    const items=Array.from(root.current.querySelectorAll<HTMLElement>("input,button,a[href]")).filter(item=>item.getClientRects().length>0);
    if(event.shiftKey&&document.activeElement===items[0]){event.preventDefault();items.at(-1)?.focus()}
    else if(!event.shiftKey&&document.activeElement===items.at(-1)){event.preventDefault();items[0]?.focus()}
   }
  };
  document.addEventListener("pointerdown",outside);document.addEventListener("keydown",key);
  const media=window.matchMedia("(max-width:780px)");
  const prior=document.body.style.overflow;
  const sync=()=>{document.body.style.overflow=media.matches?"hidden":prior};
  sync();media.addEventListener("change",sync);
  return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",key);media.removeEventListener("change",sync);document.body.style.overflow=prior}
 },[open]);
 useEffect(()=>{
  if(!open)return;
  const hit=cache.current.get(query);
  setError(false);
  if(hit&&Date.now()-hit.at<15_000){setResult(hit.result);return}
  setResult(null);
  const controller=new AbortController();
  const timeout=window.setTimeout(async()=>{
   try{
    const response=await fetch("/api/search?"+new URLSearchParams({q:query}),{signal:controller.signal,cache:"no-store"});
    if(!response.ok)throw Error("Search failed");
    const data:SearchResult=await response.json();
    if(controller.signal.aborted)return;
    cache.current.set(query,{result:data,at:Date.now()});
    if(cache.current.size>30)cache.current.delete(cache.current.keys().next().value!);
    setResult(data);
   }catch{if(!controller.signal.aborted)setError(true)}
  },query?140:0);
  return()=>{window.clearTimeout(timeout);controller.abort()}
 },[query,open,retry]);
 const current=result?.query===query?result:null;
 const pending=!error&&!current;
 function submit(e:FormEvent){e.preventDefault();remember(query);close();router.push(query?catalogUrl(query):"/catalogo")}
 function choose(value:string){if(value===q){input.current?.focus();return}setQ(value);setResult(null);setError(false);input.current?.focus()}
 return <div ref={root} className={"smart-search"+(open?" smart-search-open":"")}>
  <form className="searchbar smart-search-form" role="search" onSubmit={submit}>
   <input ref={input} aria-label="Buscar repuestos" aria-expanded={open} aria-controls={open?"smart-search-panel":undefined} placeholder="Buscá repuestos, filtros o kits de mantenimiento" autoComplete="off" enterKeyHint="search" maxLength={SEARCH_QUERY_LIMIT} value={q} onFocus={activate} onClick={activate} onChange={e=>{setQ(e.target.value);setResult(null);setError(false);setOpen(true)}}/>
   {open&&q&&<button className="smart-search-clear" type="button" aria-label="Limpiar búsqueda" onClick={()=>choose("")}><X size={18}/></button>}
   <button aria-label="Buscar" type="submit"><Search size={21}/></button>
   {open&&<button className="smart-search-mobile-close" type="button" aria-label="Cerrar búsqueda" onClick={()=>close()}><X size={23}/></button>}
  </form>
  {open&&<section id="smart-search-panel" aria-label="Resultados de búsqueda" className={"smart-search-panel"+(!query?" smart-search-idle":"")}>
   <aside className="smart-search-sidebar">
    {!query&&recent.length>0&&<div className="smart-search-side-section"><div className="smart-search-subtitle">Búsquedas recientes <button type="button" onClick={()=>{try{localStorage.removeItem(recentKey)}catch{}setRecent([])}}>Borrar</button></div>{recent.map(value=><button key={value} type="button" className="smart-search-side-link" onClick={()=>choose(value)}><Clock3 size={15}/>{value}</button>)}</div>}
    <div className="smart-search-side-section"><div className="smart-search-subtitle">{query?"Categorías relacionadas":"Categorías"}</div><div className="smart-search-category-list">{(query?(current?.categories??[]):categories.slice(0,5)).map(c=><Link key={c} href={catalogUrl(query,c)} onClick={()=>{remember(query);close()}} className="smart-search-side-link" prefetch={false}>{c}<ChevronRight size={15}/></Link>)}</div>{query&&current&&!current.categories.length&&<small>Probá con otro tipo de filtro o código.</small>}</div>
   </aside>
   <div className="smart-search-main">
    <div className="smart-search-heading"><strong>{query?"Resultados":"Referencias populares"}</strong><button type="button" className="smart-search-desktop-close" aria-label="Cerrar búsqueda" onClick={()=>close(true)}><X size={20}/></button></div>
    {current?.notice&&<div className="smart-search-notice">{current.notice}</div>}
    {pending&&<div className="smart-search-state" role="status"><LoaderCircle size={20} className="smart-search-spinner"/> Buscando…</div>}
    {error&&<div className="smart-search-state" role="alert">No pudimos consultar el catálogo.<button type="button" onClick={()=>{setError(false);setRetry(n=>n+1)}}>Reintentar</button></div>}
    {!error&&current&&<><div className="smart-search-count" role="status">{query?current.total+" resultado"+(current.total===1?"":"s"):"Según el ranking histórico disponible"}</div>
     {current.matches.length?<div className="smart-search-grid">{current.matches.map(match=><SearchProduct key={match.product.slug} match={match} onOpen={()=>{remember(query);close()}}/>)}</div>:<div className="smart-search-empty"><Package size={28}/><strong>{query?"No encontramos coincidencias":"Todavía no hay referencias populares"}</strong>{query&&<p>Revisá el código o probá otra búsqueda.</p>}</div>}
     {current.suggestions.length>0&&<div className="smart-search-alternatives"><strong>Probá también</strong><div className="smart-search-suggestions">{current.suggestions.map(s=><button key={s} type="button" onClick={()=>choose(s)}>{s}</button>)}</div></div>}
     <Link href={query?catalogUrl(query):"/catalogo"} className="smart-search-all" prefetch={false} onClick={()=>{remember(query);close()}}>{query?"Ver todos los resultados":"Ver catálogo completo"} <ArrowRight size={17}/></Link>
    </>}
   </div>
  </section>}
 </div>
}
