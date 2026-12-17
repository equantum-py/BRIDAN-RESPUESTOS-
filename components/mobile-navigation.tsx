"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {Home,LayoutGrid,Search,UserRound} from "lucide-react";
import {useCart} from "./cart";
export function MobileNavigation(){
 const path=usePathname(),{open}=useCart();
 if(open||path.startsWith("/checkout")||path.startsWith("/admin")||path==="/carrito")return null;
 return <nav className="mobile-navigation" aria-label="Navegación inferior"><Link href="/" aria-current={path==="/"?"page":undefined}><Home size={21}/>Inicio</Link><Link href="/#categorias"><LayoutGrid size={21}/>Categorías</Link><button type="button" onClick={()=>{const input=document.querySelector<HTMLInputElement>(".smart-search input");input?.focus();input?.click()}}><Search size={21}/>Buscar</button><Link href="/cuenta" aria-current={path==="/cuenta"?"page":undefined}><UserRound size={21}/>Mi cuenta</Link></nav>
}
