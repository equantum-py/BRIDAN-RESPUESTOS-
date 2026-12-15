import {MessageCircle} from "lucide-react";
import {getWhatsappUrl} from "@/lib/contact";
export function WhatsappContact({productName,reference,className="whatsapp-contact",label="Consultar por WhatsApp"}:{productName?:string;reference?:string;className?:string;label?:string}){
 const message=productName?"Hola, quiero consultar por "+productName+(reference?" (referencia "+reference+")":"")+". ¿Me pueden confirmar la disponibilidad y compatibilidad?":"Hola, quiero consultar por repuestos BRIDAN.";
 const href=getWhatsappUrl(message);
 if(!href)return null;
 return <a href={href} className={className} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>{label}</a>;
}
export function FloatingWhatsapp(){
 const href=getWhatsappUrl();
 if(!href)return null;
 return <a className="whatsapp-floating" href={href} aria-label="Consultar BRIDAN por WhatsApp" target="_blank" rel="noopener noreferrer"><MessageCircle size={23}/></a>;
}
