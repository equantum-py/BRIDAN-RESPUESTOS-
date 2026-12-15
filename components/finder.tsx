"use client";
import {useRouter} from "next/navigation";
import {useState,type FormEvent} from "react";
import {CarFront,Search,Info} from "lucide-react";
export function Finder(){
 const router=useRouter(),[make,setMake]=useState(""),[model,setModel]=useState(""),[engine,setEngine]=useState("");
 const go=(e:FormEvent)=>{e.preventDefault();if(!model)return;router.push("/catalogo?q="+encodeURIComponent(model+(model==="Amarok"&&engine?" "+engine:"")))};
 return <section className="wrap finder" id="vehiculo"><div className="finder-title"><span className="finder-icon"><CarFront size={24}/></span><div><span className="eyebrow">BUSCÁ POR VEHÍCULO</span><h2>Buscá repuestos para tu vehículo</h2><p>Explorá el catálogo. Confirmá la compatibilidad antes de comprar.</p></div></div>
 <form onSubmit={go} className="finder-form">
 <label>Marca<select value={make} onChange={e=>{setMake(e.target.value);setModel("");setEngine("")}}><option value="">Seleccionar marca</option><option>Toyota</option><option>Volkswagen</option></select></label>
 <label>Modelo<select value={model} disabled={!make} onChange={e=>{setModel(e.target.value);setEngine("")}}><option value="">Seleccionar modelo</option>{make==="Toyota"?<option>Hilux</option>:make==="Volkswagen"?<option>Amarok</option>:null}</select></label>
 <label>Año<select disabled value=""><option value="">Por confirmar</option></select></label>
 <label>Motorización<select value={engine} disabled={!model} onChange={e=>setEngine(e.target.value)}><option value="">No especificado</option>{model==="Amarok"?<><option>2.0</option><option>3.0</option></>:null}</select></label>
 <button type="submit" disabled={!model}><Search size={17}/> Buscar repuestos</button>
 </form><p className="finder-note"><Info size={15}/> La selección orienta la búsqueda, pero no certifica compatibilidad por año, motor o código.</p></section>;
}
