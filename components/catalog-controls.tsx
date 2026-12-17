"use client";
import {useState} from "react";
import {SlidersHorizontal,ArrowDownUp,X} from "lucide-react";
type Field={name:string;label:string;options:string[]};
export function CatalogControls({fields,values,q,order,children}:{fields:Field[];values:Record<string,string>;q:string;order:string;children:React.ReactNode}){
 const [open,setOpen]=useState(false);
 const sortOptions=[["relevancia","Relevancia"],["vendidos","Más vendidos"],["precio-asc","Menor precio"],["precio-desc","Mayor precio"],["nombre","Nombre"]];
 return <div className="catalog-layout">
 <button type="button" className="catalog-filter-toggle" onClick={()=>setOpen(!open)} aria-expanded={open}><SlidersHorizontal size={17}/> Filtrar</button>
 <aside className={"catalog-sidebar "+(open?"catalog-sidebar-open":"")}><div className="catalog-filter-title"><h2>Filtros</h2><button className="catalog-filter-close" aria-label="Cerrar filtros" onClick={()=>setOpen(false)}><X size={20}/></button></div>
 <form action="/catalogo" key={JSON.stringify(values)}>{q&&<input type="hidden" name="q" value={q}/>}<input type="hidden" name="orden" value={order}/>
 {fields.map(field=><label key={field.name}>{field.label}<select name={field.name} defaultValue={values[field.name]||""}><option value="">Todos</option>{field.options.map(option=><option key={option} value={option}>{option==="Kits"?"Kits de mantenimiento":option==="Filtros de polen"?"Filtros de habitáculo":option}</option>)}</select></label>)}
 <button className="cta" type="submit">Aplicar filtros</button><a className="catalog-reset" href={q?"/catalogo?q="+encodeURIComponent(q):"/catalogo"}>Limpiar filtros</a></form></aside>
 <div className="catalog-main"><form className="catalog-sort" action="/catalogo"><ArrowDownUp size={15}/>{q&&<input type="hidden" name="q" value={q}/>}
 {Object.entries(values).filter(([,v])=>v).map(([k,v])=><input key={k} type="hidden" name={k} value={v}/>)}
 <label htmlFor="catalog-order">Ordenar</label><select id="catalog-order" aria-label="Ordenar" name="orden" defaultValue={order} onChange={e=>e.currentTarget.form?.requestSubmit()}>{sortOptions.map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></form>{children}</div>
 </div>
}
