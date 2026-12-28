"use client";
import {Suspense} from "react"; import {useSearchParams} from "next/navigation"; import Link from "next/link"; import {XCircle} from "lucide-react";
function Inner(){ const p=useSearchParams(); const orderId=p.get("orderId");
 return <main className="flex flex-1 items-center justify-center px-4 py-20"><div className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-lg">
 <XCircle className="mx-auto size-12 text-amber-600"/><h1 className="font-display mt-4 text-2xl font-bold">Checkout cancelled</h1>
 <p className="mt-2 text-sm text-muted-foreground">No charge was made. You are still signed in — your session is safe. You can retry payment from the listing anytime.</p>
 <div className="mt-6 flex justify-center gap-2">{orderId&&<Link href={`/dashboard/user/orders`} className="rounded-lg border px-4 py-2">My Orders</Link>}<Link href="/browse" className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">Browse Listings</Link></div>
 </div></main>; }
export default function Page(){return <Suspense><Inner/></Suspense>;}
