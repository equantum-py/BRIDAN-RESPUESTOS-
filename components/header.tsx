"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useState,type FormEvent} from "react";
import {Search,ShoppingBag,Menu,X,CarFront,UserRound,MessageCircle} from "lucide-react";
import {useCart} from "./cart";
import {whatsappUrl,contactDisplay} from "@/lib/contact";
export function Header(){
 const {count,setOpen:setCartOpen}=useCart(),router=useRouter();
 const [q,setQ]=useState(""),[open,setOpen]=useState(false);
 const submit=(e:FormEvent)=>{e.preventDefault();router.push("/catalogo?q="+encodeURIComponent(q.trim()));setOpen(false)};
 const links=[["/catalogo","Todos los repuestos"],["/catalogo?categoria=Kits","Kits de mantenimiento"],["/catalogo?categoria=Filtros%20de%20aceite","Filtros de aceite"],["/catalogo?categoria=Filtros%20de%20aire","Filtros de aire"],["/catalogo?categoria=Filtros%20de%20combustible","Filtros de combustible"],["/catalogo?categoria=Filtros%20de%20polen","Filtros de polen"],["/talleres","Para talleres"]];
 return <header className="header">
 <div className="tinybar"><div className="wrap tiny-flex"><span>Repuestos y mantenimiento automotriz · Paraguay</span><div className="top-contact"><span>{contactDisplay||"Atención comercial para particulares y talleres"}</span>{whatsappUrl&&<a href={whatsappUrl} rel="noopener noreferrer" target="_blank"><MessageCircle size={14}/> WhatsApp</a>}</div></div></div>
 <div className="wrap masthead"><Link href="/" className="brand" aria-label="BRIDAN Repuestos inicio"><span className="brand-icon">B<span>.</span></span><span><b>BRIDAN</b><small>REPUESTOS</small></span></Link>
 <form className="searchbar" role="search" onSubmit={submit}><input aria-label="Buscar repuestos" placeholder="Buscá repuestos, filtros o kits de mantenimiento" value={q} onChange={e=>setQ(e.target.value)}/><button aria-label="Buscar" type="submit"><Search size={21}/></button></form>
 <div className="mast-actions"><Link href="/cuenta" className="header-extra" title="Mi cuenta"><UserRound size={21}/><span>Mi cuenta</span></Link><Link href="/#vehiculo" className="header-extra"><CarFront size={21}/><span>Mi vehículo</span></Link><button type="button" onClick={()=>setCartOpen(true)} className="cart-button" aria-label={"Carrito: "+count+" artículos"}><ShoppingBag size={24}/><span>{count}</span></button><button className="menu-button" type="button" aria-label={open?"Cerrar menú":"Abrir menú"} aria-expanded={open} aria-controls="mobile-navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div></div>
 <nav id="mobile-navigation" className={"nav "+(open?"open":"")} aria-label="Categorías"><div className="wrap nav-inner">{links.map(([url,label])=><Link key={url} href={url} onClick={()=>setOpen(false)}>{label}</Link>)}<Link href="/cuenta" className="nav-mobile-only" onClick={()=>setOpen(false)}><UserRound size={17}/> Mi cuenta</Link><Link href="/#vehiculo" className="nav-mobile-only" onClick={()=>setOpen(false)}><CarFront size={17}/> Mi vehículo</Link>{whatsappUrl&&<a className="nav-mobile-only" href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={()=>setOpen(false)}><MessageCircle size={17}/> WhatsApp</a>}</div></nav>
 </header>;
}
