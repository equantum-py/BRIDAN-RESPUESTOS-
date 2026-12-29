import type {Metadata} from "next";
import {CheckoutChrome} from "@/components/checkout-chrome";
import {CartProvider} from "@/components/cart";
import {Header} from "@/components/header";
import {Footer} from "@/components/footer";
import {FloatingWhatsapp} from "@/components/whatsapp-contact";
import "./globals.css";
export const metadata:Metadata={title:{default:"MASTERPARTS | Repuestos y Filtros | Rendimiento que te acompaña",template:"%s | MASTERPARTS | Repuestos y Filtros"},description:"Kits de filtros y repuestos de mantenimiento para Toyota Hilux y Volkswagen Amarok en Paraguay."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="es-PY"><body><CartProvider><CheckoutChrome>{children}</CheckoutChrome></CartProvider></body></html>}
