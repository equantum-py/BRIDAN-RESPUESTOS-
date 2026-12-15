import type {DemoOrder} from "@/lib/demo-orders";

/** Label comercial derivado del identificador interno único, sin secuencia local susceptible a colisiones. */
export function demoCommercialId(id:string):string{
 const normalized=id.replace(/^DEMO-/,"").replace(/[^a-zA-Z0-9]/g,"").toUpperCase();
 return "BRD-"+normalized;
}
export function demoPaymentLabel(order:DemoOrder){
 return {card:"Tarjeta (demo)",transfer:"Transferencia (demo)",qr:"QR (demo)",cash:"Efectivo (demo)"}[order.payment];
}
export function demoPaymentStatus(order:DemoOrder){
 return {approved:"Aprobado (simulado)",pending:"Pendiente (simulado)",rejected:"Rechazado (simulado)",error:"Error (simulado)"}[order.paymentStatus];
}
