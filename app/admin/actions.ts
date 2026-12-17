"use server";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {categories} from "@/lib/products";
import {adminSession,signInAdmin,signOutAdmin} from "@/lib/admin-catalog";
import {supabaseRequest} from "@/lib/filter-catalog";
const value=(form:FormData,name:string)=>String(form.get(name)||"").trim();
export async function login(form:FormData){
 try{await signInAdmin(value(form,"email"),String(form.get("password")||""))}
 catch{redirect("/admin?error=login")}
 redirect("/admin");
}
export async function logout(){await signOutAdmin();redirect("/admin")}
export async function updateFilter(form:FormData){
 const session=await adminSession();
 if(!session)redirect("/admin?error=login");
 const sku=value(form,"sku"),name=value(form,"name"),description=value(form,"description"),category=value(form,"category");
 const price=value(form,"price"),stock=value(form,"stock");
 const integer=(s:string,min:number)=>!s||(/^\d+$/.test(s)&&Number.isSafeInteger(Number(s))&&Number(s)>=min&&Number(s)<=2147483647);
 const back="/admin?q="+encodeURIComponent(sku);
 if(!sku||sku.length>80||!name||name.length>250||!description||description.length>2000||!categories.includes(category as typeof categories[number])||!integer(price,1)||!integer(stock,0))redirect(back+"&error=validation");
 try{
  await supabaseRequest("/rest/v1/rpc/bridan_update_filter",session.token,{method:"POST",body:JSON.stringify({p_sku:sku,p_name:name,p_description:description,p_category:category,p_price:price?Number(price):null,p_stock:stock?Number(stock):null,p_visible:form.get("visible")==="on"})});
 }catch{redirect(back+"&error=save")}
 revalidatePath("/catalogo");revalidatePath("/producto/[slug]","page");revalidatePath("/admin");
 redirect(back+"&saved=1");
}
