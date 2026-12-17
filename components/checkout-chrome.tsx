"use client";
import {usePathname} from "next/navigation";
import {Header} from "@/components/header";
import {Footer} from "@/components/footer";
import {MobileNavigation} from "./mobile-navigation";
import {FloatingWhatsapp} from "@/components/whatsapp-contact";
export function CheckoutChrome({children}:{children:React.ReactNode}){
 const route=usePathname();
 const checkout=route.startsWith("/checkout")||route==="/admin"||route.startsWith("/admin/");
 return <>{!checkout&&<Header/>}<main>{children}</main>{!checkout&&<><Footer/><FloatingWhatsapp/><MobileNavigation/></>}</>;
}
