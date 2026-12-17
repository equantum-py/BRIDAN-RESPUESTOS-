import {NextRequest,NextResponse} from "next/server";
import {catalogSearchIndex} from "@/lib/catalog-search";
import {SEARCH_QUERY_LIMIT} from "@/lib/smart-search";
export const dynamic="force-dynamic";
export async function GET(request:NextRequest){
 const q=(request.nextUrl.searchParams.get("q")??"").trim().slice(0,SEARCH_QUERY_LIMIT);
 try{
  const index=await catalogSearchIndex();
  return NextResponse.json(q?index.search(q,"",8):{...index.search("","",0),matches:index.popular},{headers:{"Cache-Control":"private, no-store"}});
 }catch{
  return NextResponse.json({error:"No pudimos consultar el catálogo. Intentá nuevamente."},{status:503,headers:{"Cache-Control":"no-store"}});
 }
}
