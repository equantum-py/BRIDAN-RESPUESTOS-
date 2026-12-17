import Image from "next/image";
import type {Product} from "@/lib/products";

const illustrations:Record<string,string>={
 "kit-filtros-hilux":"/products/kit-hilux.svg",
 "kit-filtros-amarok-3":"/products/kit-amarok-30.svg",
 "kit-filtros-amarok-2":"/products/kit-amarok-20.svg",
 "filtro-aceite-sellado":"/products/filtro-aceite-sellado.svg",
 "filtro-aceite-cartucho":"/products/filtro-aceite-cartucho.svg",
 "filtro-aire-toyota":"/products/filtro-aire-toyota.svg"
};
/** Una sola fuente para fotos e ilustraciones en catálogo, ficha y carrito. */
export function ProductImage({product,priority=false}:{product:Product;priority?:boolean}){
 const actual=Boolean(product.image||product.images[0]);
 const examples:Record<string,string>={"aire":"/products/filtro-aire-toyota.svg","polen":"/products/filtro-polen-ilustrativo.svg","combustible":"/products/filtro-combustible-ilustrativo.svg","aceite":"/products/filtro-aceite-sellado.svg"};
 const categoryExamples:Partial<Record<Product["category"],string>>={"Kits":"/products/kit-hilux.svg","Filtros de aire":examples.aire,"Filtros de aceite":examples.aceite,"Filtros de combustible":examples.combustible,"Filtros de polen":examples.polen};
 const src=product.image||product.images[0]||illustrations[product.slug]||categoryExamples[product.category];
 if(!src)return <div className="illustration image-pending" role="img" aria-label="Fotografía pendiente">Fotografía pendiente</div>;
 return <div className="illustration product-visual">
  <Image src={src} alt={actual?product.name:"Imagen ilustrativa de "+product.name+"; fotografía real pendiente"} width={560} height={420} priority={priority} sizes="(max-width: 520px) 47vw, (max-width: 780px) 33vw, (max-width: 1280px) 25vw, 300px"/>
  {!actual&&<span className="product-illustration-label">Imagen ilustrativa</span>}
 </div>;
}
