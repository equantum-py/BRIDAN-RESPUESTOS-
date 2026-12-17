import "server-only";
import {allCatalogProducts,catalogConfig} from "./filter-catalog";
import {createSearchIndex} from "./smart-search";

type Index=ReturnType<typeof createSearchIndex>;
let cached:Index|undefined;
let expires=0;
let loading:Promise<Index>|undefined;
// Same public catalogue and visibility rules as product details. Short-lived cache
// for remote catalogues; static versioned data only needs one index per worker.
export async function catalogSearchIndex():Promise<Index>{
 if(cached&&Date.now()<expires)return cached;
 if(!loading)loading=allCatalogProducts().then(products=>{
  cached=createSearchIndex(products);
  expires=catalogConfig()?Date.now()+15_000:Infinity;
  return cached;
 }).finally(()=>{loading=undefined});
 return loading;
}
