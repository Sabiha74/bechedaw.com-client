import type {Metadata} from "next"; import {Fraunces,Outfit} from "next/font/google"; import {Toaster} from "sonner"; import "./globals.css";
import Navbar from "@/components/site/Navbar"; import Footer from "@/components/site/Footer"; import AiAssistant from "@/components/AiAssistant";
const display=Fraunces({variable:"--font-display",subsets:["latin"],weight:["500","600","700","900"]});
const body=Outfit({variable:"--font-body",subsets:["latin"],weight:["400","500","600","700"]});
export const metadata:Metadata={title:"Bechedaw.com — Community Buy & Sell Marketplace",description:"Buy and sell pre-loved products in Bangladesh with verified sellers and secure Stripe payments."};
const themeScript=`try{var s=localStorage.getItem('bechedaw-theme'); if(s==='dark'||(!s&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}`;
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} h-full antialiased`}><body className="min-h-full flex flex-col bg-background text-foreground">
 <script dangerouslySetInnerHTML={{__html:themeScript}}/><Navbar/><div className="flex flex-1 flex-col">{children}</div><Footer/><AiAssistant/><Toaster richColors position="top-center"/></body></html>;
}
