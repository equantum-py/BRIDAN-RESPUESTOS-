import type {DemoOrder} from "@/lib/demo-orders";

/** Label comercial derivado del identificador interno único, sin secuencia local. */
export function demoCommercialId(id:string):string{
 // FNV-1a de 64 bits: etiqueta compacta de 13 caracteres; ID interno se conserva.
 // Para los IDs nuevos, el valor completo aleatorio entra en el hash.
 // Con datos locales no puede garantizarse unicidad global absoluta; el ID interno es la referencia primaria.
 const chars=Array.from(new TextEncoder().encode(id));
 let hash=BigInt("0xcbf29ce484222325");
 for(const char of chars){hash^=BigInt(char);hash=(hash*BigInt("0x100000001b3"))&BigInt("0xffffffffffffffff");}
 const compact=hash.toString(36).toUpperCase().padStart(13,"0");
 return "BRD-"+compact;
}
export function demoPaymentLabel(order:DemoOrder){
 return {card:"Tarjeta (demo)",transfer:"Transferencia (demo)",qr:"QR (demo)",cash:"Efectivo (demo)"}[order.payment];
}
export function demoPaymentStatus(order:DemoOrder){
 return {approved:"Aprobado (simulado)",pending:"Pendiente (simulado)",rejected:"Rechazado (simulado)",error:"Error (simulado)"}[order.paymentStatus];
}
