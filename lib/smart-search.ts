import {categories, type Category, type Product} from "./products";

export const SEARCH_QUERY_LIMIT=160;
export type SearchIntent={brand?:string;model?:string;year?:string;engine?:string;fuel?:string;category?:Category;maintenance:boolean;vehicleQuery:boolean};
export type SearchMatch={product:Product;reason:"exact-code"|"code-prefix"|"text"};
export type SearchResult={matches:SearchMatch[];total:number;intent:SearchIntent;categories:Category[];suggestions:string[];notice:string|null;query:string};
export type SearchEvent={kind:"search"|"no-results"|"product-open"|"order-conversion";query:string;resultCount?:number;productSlug?:string;vehicle?:Pick<SearchIntent,"brand"|"model"|"year"|"engine">;occurredAt:string};
// A future administrative adapter can consume this contract. No data is persisted or counted in this block.
export type SearchEventSink=(event:SearchEvent)=>Promise<void>;

const plain=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const code=(s:string)=>plain(s).replace(/[^a-z0-9]/g,"");
const words=(s:string)=>plain(s).replace(/(\d)[,](\d)/g,"$1.$2").replace(/[^a-z0-9.]+/g," ").split(/\s+/).filter(Boolean);
const stop=new Set("a al ante con contra de del desde el ella en es esa este esto hacer hago hay la las le lo los me mi mis necesito necesitar necesito encontrar quiero quisiera requiero busco buscar para por que se sin sobre tengo un una unos unas mi vehiculo vehiculos auto carro camioneta motor ano modelo marca p c y o filtro filtros repuesto repuestos".split(" "));
const brands:Record<string,string>={toyota:"Toyota",volkswagen:"Volkswagen",vw:"Volkswagen",ford:"Ford",chevrolet:"Chevrolet",chevy:"Chevrolet",nissan:"Nissan",hyundai:"Hyundai",kia:"Kia",mitsubishi:"Mitsubishi",isuzu:"Isuzu",mazda:"Mazda",renault:"Renault",fiat:"Fiat",peugeot:"Peugeot",honda:"Honda",suzuki:"Suzuki",mercedes:"Mercedes-Benz",bmw:"BMW",audi:"Audi",jeep:"Jeep"};
// Recognizes names, not fitment. These mappings never establish product compatibility.
const models:Record<string,string>={hilux:"Toyota",amarok:"Volkswagen",corolla:"Toyota",yaris:"Toyota",rav4:"Toyota",fortuner:"Toyota",ranger:"Ford",s10:"Chevrolet",frontier:"Nissan",navara:"Nissan",tucson:"Hyundai",sportage:"Kia",l200:"Mitsubishi",triton:"Mitsubishi",dmax:"Isuzu",bt50:"Mazda",gol:"Volkswagen",saveiro:"Volkswagen",polo:"Volkswagen",golf:"Volkswagen"};
const aliases:Record<string,string>={aceites:"aceite",aceyte:"aceite",aseite:"aceite",aires:"aire",gasoil:"combustible",gasoiles:"combustible",diesel:"diesel",gasolina:"combustible",nafta:"combustible",habitaculo:"polen",cabina:"polen",antipolen:"polen",combustibles:"combustible",hidraulico:"hidraulico",hidraulicos:"hidraulico",kits:"kit",services:"service",mantenimiento:"service",servis:"service",vw:"volkswagen"};
const categoryTerms:Record<string,Category>={aceite:"Filtros de aceite",aire:"Filtros de aire",combustible:"Filtros de combustible",polen:"Filtros de polen",caja:"Filtros de caja",hidraulico:"Filtros hidráulicos",kit:"Kits"};
const token=(s:string)=>aliases[s]??s;
function tokenize(s:string){return words(s).map(token)}
function editDistance(a:string,b:string){
 if(Math.abs(a.length-b.length)>2)return 3;
 let prev=Array.from({length:b.length+1},(_,i)=>i),older=prev;
 for(let i=1;i<=a.length;i++){
  const row=[i];
  for(let j=1;j<=b.length;j++){
   let n=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])n=Math.min(n,older[j-2]+1);
   row.push(n);
  }
  older=prev;prev=row;
 }
 return prev[b.length];
}
const known=new Set([...Object.keys(categoryTerms),...Object.keys(models),...Object.keys(brands),"service","diesel"]);
function correct(t:string){
 if(known.has(t)||t.length<4||/\d/.test(t))return t;
 const options=[...known].map(v=>({v,d:editDistance(t,v)})).filter(x=>x.d<=1).sort((a,b)=>a.d-b.d);
 return options.length===1?options[0].v:t;
}
export function interpretSearch(raw:string):{intent:SearchIntent;terms:string[]}{
 const normalized=plain(raw).replace(/(\d),(\d)/g,"$1.$2").replace(/aire\s+acondicionado|a\s*\/\s*c\b|climatizador|filtro\s+de\s+cabina/g,"polen").replace(/\bgas\s*oil\b/g,"gasoil").replace(/\b(servicio|cambio\s+de\s+filtros)\b/g,"service");
 const original=words(normalized);
 const ts=original.map(t=>correct(token(t)));
 const model=ts.find(t=>models[t]);
 const brandToken=ts.find(t=>brands[t]);
 const brand=brandToken?brands[brandToken]:model?models[model]:undefined;
 const year=original.find(t=>/^(19|20)\d{2}$/.test(t));
 const engine=original.find(t=>/^\d\.\d{1,2}$/.test(t));
 const fuel=original.find(t=>["diesel","gasoil","nafta","gasolina"].includes(t));
 // Fuel is a filter synonym in "filtro de gasoil", but a vehicle attribute in "Hilux diésel".
 const vehicleQuery=Boolean(brand||model||year||engine);
 const maintenance=ts.includes("service");
 const kinds=ts.filter(t=>categoryTerms[t]&&!(vehicleQuery&&fuel&&t==="combustible"&&!original.includes("filtro")&&!original.includes("filtros")));
 const kind=kinds[0]??(!vehicleQuery&&fuel==="diesel"?"combustible":undefined);
 const category=kind?categoryTerms[kind]:maintenance?"Kits":undefined;
 const terms=[...new Set(ts.filter(t=>!stop.has(t)&&t!==model&&t!==brandToken&&t!==year&&t!==engine&&t!=="service"&&!categoryTerms[t]&&t!=="diesel"&&t!==fuel))];
 return {intent:{brand,model,year,engine,fuel:vehicleQuery?fuel:undefined,category,maintenance,vehicleQuery},terms};
}

type Indexed={product:Product;order:number;refs:string[];compactRefs:string[];tokens:Set<string>;vehicleTokens:Set<string>;engines:string[];years:string[]};
export function createSearchIndex(products:readonly Product[]){
 const index:Indexed[]=products.map((product,order)=>{
  const refs=[product.sku,product.manufacturerReference,product.reference].filter((x):x is string=>Boolean(x));
  const vehicleText=[product.brand,product.model,product.vehicle,product.name,product.description].filter(Boolean).join(" ");
  return {product,order,refs:refs.map(plain),compactRefs:refs.map(code),tokens:new Set(tokenize([vehicleText,product.category,product.type==="kit"?"kit":"",...refs].join(" "))),vehicleTokens:new Set(tokenize(vehicleText)),engines:[...new Set([...(product.engine?[product.engine]:[]),...words(vehicleText).filter(t=>/^\d\.\d{1,2}$/.test(t))])],years:product.year?words(product.year).filter(t=>/^(19|20)\d{2}$/.test(t)):[]};
 });
 // The public catalogue already orders imported references by actual sort_order.
 // Use it only as a tie-break; never return private units or rankings.
 const popularity=(a:Indexed,b:Indexed)=>a.order-b.order;
 const popular=index.filter(x=>x.product.sku&&x.product.slug.startsWith("ref-")).sort(popularity).slice(0,6).map(x=>({product:x.product,reason:"text" as const}));
 const similarity=(t:string,tokens:Set<string>)=>{
  if(tokens.has(t))return 12;
  if(t.length>=3&&[...tokens].some(v=>v.startsWith(t)))return 6;
  if(t.length>=4&&!/\d/.test(t)&&[...tokens].some(v=>v.length>=4&&!/\d/.test(v)&&editDistance(t,v)<=1))return 3;
  return 0;
 };
 function search(raw:string,categoryFilter="",limit=Infinity):SearchResult{
  const query=raw.trim().slice(0,SEARCH_QUERY_LIMIT);
  const {intent,terms}=interpretSearch(query);
  const candidates=categoryFilter?index.filter(x=>x.product.category===categoryFilter):index;
  const q=plain(query);
  const compact=code(query);
  const codeLike=/^[a-z\d][a-z\d ._/-]*$/i.test(query)&&/[a-z]/i.test(query)&&/\d/.test(query)&&!intent.vehicleQuery&&!intent.category&&!/\b(filtro|referencia|codigo)\b/i.test(query);
  const embedded=(plain(query).match(/[a-z0-9]+(?:[\/_-][a-z0-9]+)*/g)??[]).filter(t=>/[a-z]/.test(t)&&/\d/.test(t));
  const exact=candidates.filter(x=>x.refs.includes(q));
  const compactExact=codeLike&&!exact.length?candidates.filter(x=>x.compactRefs.includes(compact)):[];
  const embeddedExact=!exact.length&&!compactExact.length&&embedded.length>0?candidates.filter(x=>embedded.some(t=>x.refs.includes(t))):[];
  let scored:{x:Indexed;score:number;reason:SearchMatch["reason"]}[]=[];
  if(!query){scored=candidates.map(x=>({x,score:0,reason:"text"}))}
  else if(exact.length||compactExact.length||embeddedExact.length){
   scored=[...exact,...compactExact,...embeddedExact].map(x=>({x,score:1000,reason:"exact-code"}));
  }else if(codeLike){
   if(compact.length>=3)scored=candidates.filter(x=>x.compactRefs.some(r=>r.startsWith(compact))).map(x=>({x,score:100,reason:"code-prefix"}));
  }else{
   for(const x of candidates){
    const p=x.product;
    if(intent.category&&p.category!==intent.category)continue;
    // Demand the actual model in product text. Never treat a generic reference as a fit.
    if(intent.model&&!x.vehicleTokens.has(intent.model))continue;
    if(intent.brand&&!intent.model&&!tokenize(intent.brand).every(t=>x.vehicleTokens.has(t)))continue;
    if(intent.model&&p.brand&&intent.brand&&plain(p.brand)!==plain(intent.brand))continue;
    if(intent.engine&&x.engines.length&&!x.engines.includes(intent.engine))continue;
    if(intent.year&&x.years.length&&!x.years.includes(intent.year))continue;
    if(intent.vehicleQuery&&!intent.model&&!intent.brand&&!terms.length)continue;
    const termScores=terms.map(t=>similarity(t,x.tokens));
    if(termScores.some(s=>s===0))continue;
    if(!intent.category&&!intent.vehicleQuery&&!terms.length&&!/\bfiltros?\b/i.test(query))continue;
    if(!intent.category&&!intent.vehicleQuery&&!terms.length&&p.category==="Otros repuestos")continue;
    const score=termScores.reduce<number>((a,b)=>a+b,0)+(intent.category?30:0)+(intent.model?60:0)+(intent.brand&&p.brand&&plain(p.brand)===plain(intent.brand)?15:0)+(intent.engine&&x.engines.includes(intent.engine)?25:0)+(intent.year&&x.years.includes(intent.year)?20:0);
    scored.push({x,score,reason:"text"});
   }
  }
  scored.sort((a,b)=>b.score-a.score||popularity(a.x,b.x));
  const suggestions:string[]=[];
  if(query&&!scored.length){
   if(intent.model&&intent.category)suggestions.push(intent.model);
   if(intent.category)suggestions.push(intent.category);
   else if(intent.model)suggestions.push(...categories.slice(0,5));
   else if(codeLike){
    const prefixes=candidates.filter(x=>x.compactRefs.some(r=>r.startsWith(compact.slice(0,Math.min(4,compact.length))))).slice(0,3);
    suggestions.push(...prefixes.flatMap(x=>x.product.sku?[x.product.sku]:[]));
   }
   if(!suggestions.length)suggestions.push(...categories.slice(0,5));
  }
  if(query&&scored.length&&scored.some(s=>s.reason==="code-prefix"))suggestions.push(...scored.slice(0,5).flatMap(s=>s.x.product.sku?[s.x.product.sku]:[]));
  const matchingCategories=categories.filter(c=>scored.some(s=>s.x.product.category===c));
  const notice=(!exact.length&&!compactExact.length&&!embeddedExact.length&&intent.vehicleQuery)
   ? "Coincidencias de catálogo, no compatibilidad confirmada. "+(!intent.year||!intent.engine?"Indicá año y motorización o código de pieza.":"Confirmá la aplicación con el código de la pieza antes de comprar.")
   : scored.some(s=>s.reason==="code-prefix")?"Referencias que comienzan con tu búsqueda; verificá el código completo.":null;
  return {query,intent,total:scored.length,matches:scored.slice(0,limit).map(({x,reason})=>({product:x.product,reason})),categories:matchingCategories,suggestions:[...new Set(suggestions)].slice(0,5),notice};
 }
 return {search,popular};
}
