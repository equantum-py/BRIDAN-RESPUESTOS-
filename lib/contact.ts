/** Los datos oficiales se configuran desde el despliegue, no desde código público. */
const digits=(process.env.NEXT_PUBLIC_BRIDAN_WHATSAPP||"").replace(/\D/g,"");
const valid=/^595\d{9}$/.test(digits);
export const contactDisplay=valid?"+"+digits:null;
export function getWhatsappUrl(message="Hola, quiero consultar por repuestos BRIDAN."){
 if(!valid)return null;
 return "https://wa.me/"+digits+"?text="+encodeURIComponent(message);
}
export const whatsappUrl=getWhatsappUrl();
