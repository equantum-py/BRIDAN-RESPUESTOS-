export type Product = {slug:string; name:string;vehicle:string;category:"Kits"|"Filtros de aceite"|"Filtros de aire";price:number;description:string;included?:string[];image?:string;reference?:string};
const kit=["Filtro de aire","Filtro de polen","Filtro de combustible","Filtro de aceite"];
// Importes públicos de venta: NO incluir costos internos ni compatibilidades no verificadas.
export const products:Product[]=[
{slug:"kit-filtros-hilux",name:"Kit de filtros Toyota Hilux",vehicle:"Toyota Hilux",category:"Kits",price:290000,description:"Kit de mantenimiento preventivo. Consultá año y motorización antes de comprar.",included:kit},
{slug:"kit-filtros-amarok-3",name:"Kit de filtros Volkswagen Amarok 3.0",vehicle:"Volkswagen Amarok 3.0",category:"Kits",price:550000,description:"Kit de mantenimiento preventivo. Consultá compatibilidad exacta.",included:kit},
{slug:"kit-filtros-amarok-2",name:"Kit de filtros Volkswagen Amarok 2.0",vehicle:"Volkswagen Amarok 2.0",category:"Kits",price:290000,description:"Kit de mantenimiento preventivo. Consultá compatibilidad exacta.",included:kit},
{slug:"filtro-aceite-sellado",name:"Filtro de aceite sellado Toyota",vehicle:"Toyota · línea general",category:"Filtros de aceite",price:23000,description:"Confirmá referencia y aplicación exacta antes de comprar."},
{slug:"filtro-aceite-cartucho",name:"Filtro de aceite tipo cartucho Toyota",vehicle:"Toyota · línea general",category:"Filtros de aceite",price:25000,description:"Confirmá referencia y aplicación exacta antes de comprar."},
{slug:"filtro-aire-toyota",name:"Filtro de aire Toyota",vehicle:"Toyota · línea general",category:"Filtros de aire",price:30000,description:"Confirmá referencia y aplicación exacta antes de comprar."}
];
export const gs=(price:number)=>"Gs. "+price.toLocaleString("es-PY");
