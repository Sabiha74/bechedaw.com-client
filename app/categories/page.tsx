"use client"; import {useEffect,useState} from "react"; import Link from "next/link"; import {publicFetch,type Category} from "@/lib/api";
export default function Categories(){ const [cats,setCats]=useState<Category[]>([]); const [loading,setLoading]=useState(true);
 useEffect(()=>{publicFetch<{categories:Category[]}>("/api/categories").then(d=>setCats(d.categories||[])).catch(()=>{}).finally(()=>setLoading(false));},[]);
 return <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6"><h1 className="font-display text-3xl font-bold">Categories</h1><p className="text-sm text-muted-foreground">Browse the marketplace by category.</p>
 {loading?<div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(i=><div key={i} className="h-44 animate-pulse rounded-2xl bg-muted"/>)}</div>:
 cats.length?<div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cats.map(c=><Link key={c._id} href={`/browse?category=${c._id}`} className="group overflow-hidden rounded-2xl border bg-card hover:shadow-md">{c.image?
 <img src={c.image} alt={c.name} className="h-40 w-full object-cover group-hover:scale-105 transition duration-300"/>:<div className="h-40 bg-muted"/>}<div className="p-4"><h2 className="font-display text-xl font-bold">{c.name}</h2><p className="text-sm text-muted-foreground">{c.description}</p><p className="mt-1 text-xs font-semibold text-primary">{c.listingCount||0} live listings →</p></div></Link>)}</div>:
 <div className="mt-6 rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No categories yet — run the server seed script.</div>}
 </main>; }
