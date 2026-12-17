import "server-only";
import {products, type Category, type Product} from "./products";
import rows from "../data/filter-catalog.json";
export type FilterRow = {sku:string;slug:string;name:string;description:string;category:Category;sort_order:number;price:number|null;visible:boolean;stock?:number|null};
export type SalesHistory = {sku:string;historical_rank:number;historical_units:number};
export const seedFilters:FilterRow[]=rows.map(row=>({...row,category:row.category as Category,price:null,stock:null,visible:true}));
export function catalogConfig(){
 const url=process.env.BRIDAN_SUPABASE_URL?.replace(/\/$/,"");
 const key=process.env.BRIDAN_SUPABASE_PUBLISHABLE_KEY;
 return url&&key?{url,key}:null;
}
export async function supabaseRequest<T>(path:string,token?:string,init:RequestInit={}):Promise<T>{
 const config=catalogConfig();
 if(!config)throw new Error("Base de datos sin configurar");
 const response=await fetch(config.url+path,{...init,cache:"no-store",headers:{"apikey":config.key,...(token?{Authorization:"Bearer "+token}:{}),...(init.body?{"Content-Type":"application/json"}:{}),...init.headers}});
 if(!response.ok)throw new Error("No se pudo acceder al catálogo");
 return response.status===204?undefined as T:await response.json() as T;
}
const publicFields="sku,slug,name,description,category,sort_order,price,visible";
export async function publicFilters():Promise<FilterRow[]>{
 if(!catalogConfig())return seedFilters;
 const result:FilterRow[]=[];
 for(let offset=0;;offset+=500){
  const page=await supabaseRequest<FilterRow[]>("/rest/v1/bridan_filters?select="+publicFields+"&visible=eq.true&order=sort_order.asc,sku.asc&limit=500&offset="+offset);
  result.push(...page);
  if(page.length<500)break;
 }
 return result;
}
export function filterProduct(row:FilterRow):Product{
 return {id:"bridan-ref-"+row.sku,sku:row.sku,slug:row.slug,name:row.name,description:row.description,category:row.category,vehicle:"Compatibilidad a confirmar",price:row.price,brand:"",model:null,engine:null,year:null,manufacturerReference:null,stock:null,images:[],status:"quote",type:row.category==="Kits"?"kit":"individual"};
}
export async function allCatalogProducts():Promise<Product[]>{
 return [...products,...(await publicFilters()).map(filterProduct)];
}
export async function findCatalogProduct(slug:string):Promise<Product|undefined>{
 const legacy=products.find(product=>product.slug===slug);
 if(legacy)return legacy;
 if(!catalogConfig()){
  const row=seedFilters.find(item=>item.slug===slug);
  return row?filterProduct(row):undefined;
 }
 const rows=await supabaseRequest<FilterRow[]>("/rest/v1/bridan_filters?select="+publicFields+"&visible=eq.true&slug=eq."+encodeURIComponent(slug)+"&limit=1");
 return rows[0]?filterProduct(rows[0]):undefined;
}
export const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("es").trim();
export function matchProduct(product:Product,query:string,category:string){
 const keyword=normalize(query);
 return (!category||product.category===category)&&(!keyword||[product.name,product.sku||"",product.vehicle,product.category,product.description,product.brand,product.model||"",product.engine||"",product.manufacturerReference||"",product.type==="kit"?"kit de mantenimiento":""].some(v=>normalize(v).includes(keyword)));
}
