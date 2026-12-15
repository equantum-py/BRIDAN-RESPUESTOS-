import type {Metadata} from "next";
import {CheckoutForm} from "@/components/checkout-form";
export const metadata:Metadata={title:"Finalizar compra — Demo"};
export default function Checkout(){return <CheckoutForm/>}
