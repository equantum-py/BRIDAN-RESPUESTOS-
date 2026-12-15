import Link from "next/link";
import {WhatsappContact} from "@/components/whatsapp-contact";
export function Footer(){return <footer className="footer">
 <div className="wrap footer-grid">
  <div><Link href="/" className="footer-brand">BRIDAN<span>.</span></Link><p>Rendimiento que te acompaña.</p><p>Filtros y kits de mantenimiento automotriz en Paraguay.</p></div>
  <div><b>Productos</b><Link href="/catalogo?categoria=Kits">Kits de mantenimiento</Link><Link href="/catalogo?categoria=Filtros%20de%20aceite">Filtros de aceite</Link><Link href="/catalogo?categoria=Filtros%20de%20aire">Filtros de aire</Link><Link href="/catalogo">Todos los repuestos</Link></div>
  <div><b>Atención al cliente</b><Link href="/talleres">Atención para talleres</Link><Link href="/carrito">Mi carrito</Link><WhatsappContact className="footer-whatsapp" label="WhatsApp comercial"/></div>
  <div><b>Información comercial</b><p>Paraguay</p><p>Confirmá disponibilidad, compatibilidad y condiciones de entrega antes de comprar.</p></div>
 </div>
 <div className="footer-bottom"><div className="wrap">© {new Date().getFullYear()} BRIDAN REPUESTOS · Rendimiento que te acompaña.</div></div>
 </footer>}
