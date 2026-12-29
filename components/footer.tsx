import Link from "next/link";
import {MapPin,Phone,Clock,Facebook,Instagram,Truck,FileText,CreditCard} from "lucide-react";
import {WhatsappContact} from "@/components/whatsapp-contact";
const commercial={address:process.env.BRIDAN_ADDRESS?.trim(),hours:process.env.BRIDAN_HOURS?.trim(),instagram:process.env.BRIDAN_INSTAGRAM?.trim(),facebook:process.env.BRIDAN_FACEBOOK?.trim(),policiesUrl:process.env.BRIDAN_POLICIES_URL?.trim(),shipping:process.env.BRIDAN_SHIPPING_INFO?.trim(),payment:process.env.BRIDAN_PAYMENT_INFO?.trim()};
const safeUrl=(s?:string)=>s&&/^https:\/\//i.test(s)?s:null;
export function Footer(){return <footer className="footer">
 <div className="wrap footer-grid">
  <div><Link href="/" className="footer-brand">MASTERPARTS<span>.</span></Link><p>Rendimiento que te acompaña.</p><p>Filtros y kits de mantenimiento automotriz en Paraguay.</p></div>
  <div><b>Productos</b><Link href="/catalogo?categoria=Kits">Kits de mantenimiento</Link><Link href="/catalogo?categoria=Filtros%20de%20aceite">Filtros de aceite</Link><Link href="/catalogo?categoria=Filtros%20de%20aire">Filtros de aire</Link><Link href="/catalogo?categoria=Filtros%20de%20combustible">Filtros de combustible</Link><Link href="/catalogo?categoria=Filtros%20de%20polen">Filtros de polen</Link><Link href="/catalogo">Todos los repuestos</Link></div>
  <div><b>Atención al cliente</b><Link href="/talleres">Atención para talleres</Link><Link href="/carrito">Mi carrito</Link><WhatsappContact className="footer-whatsapp" label="WhatsApp comercial"/></div>
  <div><b>Información comercial</b><p>Paraguay</p>{commercial.address&&<p className="footer-detail"><MapPin size={15}/>{commercial.address}</p>}{commercial.hours&&<p className="footer-detail"><Clock size={15}/>{commercial.hours}</p>}{commercial.shipping&&<p className="footer-detail"><Truck size={15}/>{commercial.shipping}</p>}{commercial.payment&&<p className="footer-detail"><CreditCard size={15}/>{commercial.payment}</p>}{safeUrl(commercial.policiesUrl)&&<a href={safeUrl(commercial.policiesUrl)!} className="footer-detail" target="_blank" rel="noopener noreferrer"><FileText size={15}/>Políticas de compra</a>}{safeUrl(commercial.instagram)&&<a href={safeUrl(commercial.instagram)!} className="footer-detail" target="_blank" rel="noopener noreferrer"><Instagram size={15}/>Instagram</a>}{safeUrl(commercial.facebook)&&<a href={safeUrl(commercial.facebook)!} className="footer-detail" target="_blank" rel="noopener noreferrer"><Facebook size={15}/>Facebook</a>}<p>Confirmá compatibilidad y disponibilidad antes de comprar.</p></div>
 </div>
 <div className="footer-bottom"><div className="wrap">© {new Date().getFullYear()} MASTERPARTS | Repuestos y Filtros · Rendimiento que te acompaña.</div></div>
 </footer>}
