"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useState,type FormEvent} from "react";
import {Search,ShoppingBag,Menu,X,Wrench,CarFront} from "lucide-react";
import {useCart} from "./cart";
export function Header(){
 const {count}=useCart(),router=useRouter();
 const [q,setQ]=useState(""),[open,setOpen]=useState(false);
 const submit=(e:FormEvent)=>{e.preventDefault();router.push("/catalogo?q="+encodeURIComponent(q.trim()));setOpen(false)};
 const links=[["/catalogo","Todos los repuestos"],["/catalogo?categoria=Kits","Kits de mantenimiento"],["/catalogo?categoria=Filtros%20de%20aceite","Filtros de aceite"],["/catalogo?categoria=Filtros%20de%20aire","Filtros de aire"],["/talleres","Para talleres"]];
 return <header className="header"><div className="tinybar"><div className="wrap tiny-flex"><span>Especialistas en mantenimiento automotriz</span><span>Particulares y talleres · Paraguay</span></div></div><div className="wrap masthead"><Link href="/" className="brand" aria-label="BRIDAN Repuestos inicio"><span className="brand-icon">B<span>.</span></span><span><b>BRIDAN</b><small>REPUESTOS</small></span></Link><form className="searchbar" role="search" onSubmit={submit}><input aria-label="Buscar repuestos" placeholder="¿Qué repuesto estás buscando?" value={q} onChange={e=>setQ(e.target.value)}/><button aria-label="Buscar" type="submit"><Search size={21}/></button></form><div className="mast-actions"><Link href="/#vehiculo" className="header-extra"><CarFront size={20}/> Mi vehículo</Link><Link href="/talleres" className="header-extra"><Wrench size={19}/> Talleres</Link><Link href="/carrito" className="cart-button" aria-label={"Carrito: "+count+" artículos"}><ShoppingBag size={23}/><span>{count}</span></Link><button className="menu-button" aria-label={open?"Cerrar menú":"Abrir menú"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div></div><nav className={"nav "+(open?"open":"")} aria-label="Categorías"><div className="wrap nav-inner">{links.map(([url,label])=><Link key={url} href={url} onClick={()=>setOpen(false)}>{label}</Link>)}</div></nav></header>;
}
