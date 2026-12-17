/** Run once after provisioning BRIDAN. Reimports do not overwrite administrative edits. */
import {readFile} from "node:fs/promises";
const url=process.env.BRIDAN_SUPABASE_URL?.replace(/\/$/,"");
const key=process.env.BRIDAN_SUPABASE_SERVICE_ROLE_KEY;
if(!url||!key)throw Error("Configure the dedicated BRIDAN Supabase URL and server-only service key.");
const rows=JSON.parse(await readFile(new URL("../data/filter-catalog.json",import.meta.url),"utf8"));
const history=process.env.BRIDAN_IMPORT_HISTORY_PATH?JSON.parse(await readFile(process.env.BRIDAN_IMPORT_HISTORY_PATH,"utf8")):null;
const skuSet=new Set(rows.map(row=>row.sku));
if(skuSet.size!==rows.length||new Set(rows.map(row=>row.slug)).size!==rows.length)throw Error("Duplicate SKUs or slugs.");
if(history&&(!Array.isArray(history)||history.length!==rows.length||new Set(history.map(row=>row.sku)).size!==rows.length||history.some(row=>!skuSet.has(row.sku)||!Number.isInteger(row.historical_rank)||row.historical_rank<1||!Number.isInteger(row.historical_units)||row.historical_units<0)))throw Error("Invalid private sales history.");
async function insert(table,items){
 for(let i=0;i<items.length;i+=100){
  const response=await fetch(url+"/rest/v1/"+table+"?on_conflict=sku",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json",Prefer:"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify(items.slice(i,i+100))});
  if(!response.ok)throw Error("Import stopped in "+table+" at row "+(i+1)+" (HTTP "+response.status+")");
 }
}
await insert("bridan_filters",rows.map(row=>({...row,visible:true,price:null})));
if(history)await insert("bridan_filter_details",history.map(({sku,historical_rank,historical_units})=>({sku,historical_rank,historical_units})));
console.log("Imported "+rows.length+" filter references without overwriting existing records."+(history?" Historical quantities imported privately.":" Historical quantities not imported."));
