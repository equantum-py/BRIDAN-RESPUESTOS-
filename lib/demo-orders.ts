export type Delivery="shipping"|"pickup";
export type Payment="card"|"transfer"|"qr"|"cash";
export type PaymentResult="approved"|"rejected"|"pending"|"error";
export type DemoLine={slug:string;name:string;quantity:number;unitPrice:number};
export type DemoOrder={id:string;createdAt:string;buyer:{name:string;phone:string;email:string;invoice:boolean;ruc?:string;legalName?:string};delivery:Delivery;shipping?:{department:string;city:string;address:string;reference?:string;maps?:string};payment:Payment;lines:DemoLine[];subtotal:number;shippingCost:number|null;total:number|null;paymentStatus:PaymentResult;orderStatus:"confirmed"|"pending"|"rejected"|"error";demo:true};
const key="bridan-demo-orders-v1";
export function saveDemoOrder(order:DemoOrder){try{const existing=getDemoOrders();localStorage.setItem(key,JSON.stringify([order,...existing.filter(o=>o.id!==order.id)].slice(0,30)));return true}catch{return false}}
export function getDemoOrders():DemoOrder[]{try{const parsed:unknown=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(parsed)?parsed.filter((o):o is DemoOrder=>Boolean(o&&typeof o==="object"&&typeof (o as DemoOrder).id==="string")):[]}catch{return []}}
export function getDemoOrder(id:string){return getDemoOrders().find(o=>o.id===id)}
export function demoOrderId(){return "DEMO-"+Date.now().toString(36).toUpperCase()+"-"+Math.random().toString(36).slice(2,7).toUpperCase()}
