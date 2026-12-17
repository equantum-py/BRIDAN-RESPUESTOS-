import "server-only";
import {cookies} from "next/headers";
import {catalogConfig,supabaseRequest,type FilterRow,type SalesHistory} from "./filter-catalog";
const cookieName="bridan-admin-access";
type User={id:string;email?:string;app_metadata?:{bridan_admin?:boolean}};
type LoginResponse={access_token:string;expires_in:number;user:User};
export async function adminSession(){
 if(!catalogConfig())return null;
 const token=(await cookies()).get(cookieName)?.value;
 if(!token)return null;
 try{
  const user=await supabaseRequest<User>("/auth/v1/user",token);
  return user.app_metadata?.bridan_admin===true?{token,user}:null;
 }catch{return null}
}
export async function signInAdmin(email:string,password:string){
 const result=await supabaseRequest<LoginResponse>("/auth/v1/token?grant_type=password",undefined,{method:"POST",body:JSON.stringify({email,password})});
 if(result.user.app_metadata?.bridan_admin!==true)throw new Error("Usuario no autorizado");
 (await cookies()).set(cookieName,result.access_token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/admin",maxAge:Math.min(result.expires_in,3600)});
}
export async function signOutAdmin(){
 const session=await adminSession();
 (await cookies()).set(cookieName,"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/admin",maxAge:0});
 if(session)try{await supabaseRequest("/auth/v1/logout?scope=local",session.token,{method:"POST"})}catch{}
}
export type AdminFilter=FilterRow&Partial<SalesHistory>&{stock:number|null};
export async function adminFilters(token:string):Promise<AdminFilter[]>{
 async function fetchRows<T>(table:string,order:string){
  const all:T[]=[];
  for(let offset=0;;offset+=500){
   const batch=await supabaseRequest<T[]>("/rest/v1/"+table+"?select=*&order="+order+"&limit=500&offset="+offset,token);
   all.push(...batch);
   if(batch.length<500)return all;
  }
 }
 const [rows,details]=await Promise.all([fetchRows<FilterRow>("bridan_filters","sort_order.asc,sku.asc"),fetchRows<SalesHistory&{stock:number|null}>("bridan_filter_details","sku.asc")]);
 const lookup=new Map(details.map(row=>[row.sku,row]));
 return rows.map(row=>({...row,stock:null,...lookup.get(row.sku)}));
}
