"use client";
import Link from "next/link";
import {useState} from "react";
import {usePathname} from "next/navigation";
import {ShoppingBag,Menu,X,CarFront,UserRound,MessageCircle} from "lucide-react";
import {useCart} from "./cart";
import {SmartSearch} from "./smart-search";
import {whatsappUrl,contactDisplay} from "@/lib/contact";
export function Header(){
 const home=usePathname()==="/";
 const {count,setOpen:setCartOpen}=useCart();
 const [open,setOpen]=useState(false);
 const links=[["/catalogo","Todos los repuestos"],["/catalogo?categoria=Kits","Kits de mantenimiento"],["/catalogo?categoria=Filtros%20de%20aceite","Filtros de aceite"],["/catalogo?categoria=Filtros%20de%20aire","Filtros de aire"],["/catalogo?categoria=Filtros%20de%20combustible","Filtros de combustible"],["/catalogo?categoria=Filtros%20de%20polen","Filtros de polen"],["/talleres","Para talleres"]];
 return <header className={"header"+(home?" home-header":"")}>
 <div className="tinybar"><div className="wrap tiny-flex"><span>Repuestos y mantenimiento automotriz · Paraguay</span><div className="top-contact"><span>{contactDisplay||"Atención comercial para particulares y talleres"}</span>{whatsappUrl&&<a href={whatsappUrl} rel="noopener noreferrer" target="_blank"><MessageCircle size={14}/> WhatsApp</a>}</div></div></div>
 <div className="wrap masthead"><Link href="/" className="brand" aria-label="MASTERPARTS Repuestos inicio"><span className="brand-icon">M<span>.</span></span><span><b>MASTER<span className="brand-accent">PARTS</span></b><small>REPUESTOS Y FILTROS</small></span></Link>
 {home?<nav className="home-main-nav" aria-label="Navegación principal"><Link href="/catalogo">Repuestos</Link><Link href="/catalogo?categoria=Kits">Kits de mantenimiento</Link><Link href="/#vehiculo">Marcas</Link><Link href="/talleres">Para talleres</Link></nav>:<SmartSearch/>}
 <div className="mast-actions"><Link href="/cuenta" className="header-extra" title="Mi cuenta"><UserRound size={21}/><span>Mi cuenta</span></Link><Link href="/#vehiculo" className="header-extra"><CarFront size={21}/><span>Mi vehículo</span></Link><button type="button" onClick={()=>setCartOpen(true)} className="cart-button" aria-label={"Carrito: "+count+" artículos"}><ShoppingBag size={24}/><span>{count}</span></button><button className="menu-button" type="button" aria-label={open?"Cerrar menú":"Abrir menú"} aria-expanded={open} aria-controls="mobile-navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div></div>
 <nav id="mobile-navigation" className={"nav "+(open?"open":"")} aria-label="Categorías"><div className="wrap nav-inner">{links.map(([url,label])=><Link key={url} href={url} onClick={()=>setOpen(false)}>{label}</Link>)}<Link href="/cuenta" className="nav-mobile-only" onClick={()=>setOpen(false)}><UserRound size={17}/> Mi cuenta</Link><Link href="/#vehiculo" className="nav-mobile-only" onClick={()=>setOpen(false)}><CarFront size={17}/> Mi vehículo</Link>{whatsappUrl&&<a className="nav-mobile-only" href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={()=>setOpen(false)}><MessageCircle size={17}/> WhatsApp</a>}</div></nav>
 </header>;
}
