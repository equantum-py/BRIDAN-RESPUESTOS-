"use client";
import {createContext,useCallback,useContext,useEffect,useMemo,useState} from "react";
import {CartDrawer} from "@/components/cart-drawer";
import {products,canPurchase} from "@/lib/products";
type Item={slug:string;qty:number};
type Context={loaded:boolean;open:boolean;setOpen:(open:boolean)=>void;clear:()=>void;items:Item[];count:number;add:(slug:string,qty?:number)=>void;remove:(slug:string)=>void;change:(slug:string,qty:number)=>void};
const CartContext=createContext<Context|null>(null);
const storage="bridan-cart-v1";
export function CartProvider({children}:{children:React.ReactNode}){
 const [open,setOpen]=useState(false);
 const [items,setItems]=useState<Item[]>([]),[loaded,setLoaded]=useState(false);
 useEffect(()=>{try{const saved:unknown=JSON.parse(localStorage.getItem(storage)||"[]");if(Array.isArray(saved))setItems(saved.filter((i:Item)=>i&&products.some(p=>p.slug===i.slug&&canPurchase(p))&&Number.isInteger(i.qty)&&i.qty>0&&i.qty<100));}catch{}setLoaded(true)},[]);
 useEffect(()=>{if(loaded)localStorage.setItem(storage,JSON.stringify(items))},[items,loaded]);
 const add=useCallback((slug:string,qty=1)=>{if(!products.some(p=>p.slug===slug&&canPurchase(p)))return;setItems(old=>old.some(i=>i.slug===slug)?old.map(i=>i.slug===slug?{...i,qty:Math.min(99,i.qty+Math.max(1,Math.min(99,Math.floor(qty)||1)))}:i):[...old,{slug,qty:Math.max(1,Math.min(99,Math.floor(qty)||1))}]);setOpen(true)},[]);
 const remove=useCallback((slug:string)=>setItems(old=>old.filter(i=>i.slug!==slug)),[]);
 const change=useCallback((slug:string,qty:number)=>setItems(old=>old.map(i=>i.slug===slug?{...i,qty:Math.max(1,Math.min(99,Math.floor(qty)||1))}:i)),[]);
 const clear=useCallback(()=>{setItems([]);setOpen(false)},[]);
 const value=useMemo(()=>({loaded,open,setOpen,clear,items,count:items.reduce((s,i)=>s+i.qty,0),add,remove,change}),[loaded,open,clear,items,add,remove,change]);
 return <CartContext.Provider value={value}>{children}<CartDrawer/></CartContext.Provider>;
}
export function useCart(){const c=useContext(CartContext);if(!c)throw Error("CartProvider required");return c}
