/** Configuración lista para conectar a un CMS. Solo se publican piezas activas con recursos y destino válidos. */
export type BannerSlot="hero"|"secondary";
export type CommercialBanner={id:string;slot:BannerSlot;desktopImage:string;mobileImage:string;href:string;alt:string;active:boolean;order:number;};
export const commercialBanners:CommercialBanner[]=[
{id:"home-primary",slot:"hero",desktopImage:"/banners/bridan-home-desktop.webp",mobileImage:"/banners/bridan-home-mobile.webp",href:"/catalogo?categoria=Kits",alt:"BRIDAN Repuestos: tu vehículo merece más. Kits de filtros para Toyota Hilux y Volkswagen Amarok.",active:true,order:1},
{id:"kits-secondary",slot:"secondary",desktopImage:"/banners/Banner%20de%20kits%20de%20filtros%20automotrices-1.png",mobileImage:"/banners/Anuncio%20Bridan_%20Kits%20de%20Filtros-1.png",href:"/catalogo?categoria=Kits",alt:"Kits de filtros para mantenimiento automotriz: cuatro filtros en un solo kit.",active:true,order:1},
{id:"workshops-secondary",slot:"secondary",desktopImage:"/banners/Soluciones%20profesionales%20para%20talleres%20mec%C3%A1nicos-2.png",mobileImage:"/banners/Mec%C3%A1nico%20profesional%20con%20repuestos%20BRIDAN-2.png",href:"/talleres",alt:"BRIDAN Profesional: tu taller en movimiento.",active:true,order:2}
];
export function getBanners(slot:BannerSlot){return commercialBanners.filter(b=>b.slot===slot&&b.active&&b.desktopImage&&b.mobileImage&&b.href.startsWith("/")&&!b.href.startsWith("//")&&b.alt).sort((a,b)=>a.order-b.order)}
