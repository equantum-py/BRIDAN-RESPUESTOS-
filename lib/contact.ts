/** Configurar el número real del negocio en NEXT_PUBLIC_BRIDAN_WHATSAPP, sin + ni separadores. */
const raw=(process.env.NEXT_PUBLIC_BRIDAN_WHATSAPP||"").replace(/\D/g,"");
export const contactDisplay=raw?("+"+raw):null;
export const whatsappUrl=raw.length>=10&&raw.length<=15?"https://wa.me/"+raw+"?text="+encodeURIComponent("Hola, quiero consultar por repuestos BRIDAN."):null;
