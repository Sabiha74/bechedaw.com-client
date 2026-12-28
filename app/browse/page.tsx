"use client";
import {Suspense,useEffect,useState} from "react"; import {useRouter,useSearchParams} from "next/navigation";
import {Search} from "lucide-react"; import {publicFetch,type Listing,type Category} from "@/lib/api"; import ListingCard,{ListingSkeleton} from "@/components/site/ListingCard"; import {inputCls} from "@/components/dashboard/shared";
function BrowseInner(){
 const params=useSearchParams(); const router=useRouter();
 const [q,setQ]=useState(params.get("search")||""); const [category,setCategory]=useState(params.get("category")||""); const [condition,setCondition]=useState(params.get("condition")||"");
 const [location,setLocation]=useState(params.get("location")||""); const [minPrice,setMinPrice]=useState(params.get("minPrice")||""); const [maxPrice,setMaxPrice]=useState(params.get("maxPrice")||"");
 const [sort,setSort]=useState(params.get("sort")||"newest"); const [page,setPage]=useState(parseInt(params.get("page")||"1"));
 const [items,setItems]=useState<Listing[]>([]); const [cats,setCats]=useState<Category[]>([]); const [totalPages,setTotalPages]=useState(1); const [total,setTotal]=useState(0); const [loading,setLoading]=useState(true);
 useEffect(()=>{ publicFetch<{categories:Category[]}>("/api/categories").then(d=>setCats(d.categories||[])).catch(()=>{}); },[]);
 useEffect(()=>{ const sp=new URLSearchParams(); if(q)sp.set("search",q); if(category)sp.set("category",category); if(condition)sp.set("condition",condition); if(location)sp.set("location",location); if(minPrice)sp.set("minPrice",minPrice); if(maxPrice)sp.set("maxPrice",maxPrice); if(sort&&sort!=="newest")sp.set("sort",sort==="price-asc"?"price-asc":sort==="price-desc"?"price-desc":sort==="popular"?"popular":"newest"); sp.set("page",String(page));
  router.replace(`/browse?${sp.toString()}`,{scroll:false});
  setLoading(true); publicFetch<{listings:Listing[];totalPages:number;total:number}>(`/api/listings?${sp.toString()}`).then(d=>{setItems(d.listings||[]); setTotalPages(d.totalPages||1); setTotal(d.total||0);}).catch(()=>setItems([])).finally(()=>setLoading(false)); },[q,category,condition,location,minPrice,maxPrice,sort,page]); // eslint-disable-next-line
 return <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6"><h1 className="font-display text-3xl font-bold">Browse Listings</h1><p className="text-sm text-muted-foreground">{total} result(s) · server-side search &amp; filtering</p>
  <div className="mt-5 grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-4">
   <label className="flex items-center gap-2 rounded-lg border px-3"><Search className="size-4 text-muted-foreground"/><input value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} placeholder="Search title or description…" className="w-full bg-transparent py-2 text-sm outline-none"/></label>
   <select value={category} onChange={e=>{setCategory(e.target.value); setPage(1);}} className={inputCls}><option value="">All Categories</option>{cats.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select>
   <select value={condition} onChange={e=>{setCondition(e.target.value); setPage(1);}} className={inputCls}><option value="">Any Condition</option><option value="new">New</option><option value="like-new">Like New</option><option value="used">Used</option><option value="refurbished">Refurbished</option></select>
   <select value={sort} onChange={e=>{setSort(e.target.value); setPage(1);}} className={inputCls}><option value="newest">Newest First</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="popular">Most Popular</option></select>
   <input value={location} onChange={e=>{setLocation(e.target.value); setPage(1);}} placeholder="Location (e.g. Dhaka)" className={inputCls}/>
   <input value={minPrice} onChange={e=>{setMinPrice(e.target.value); setPage(1);}} placeholder="Min price (৳)" type="number" className={inputCls}/>
   <input value={maxPrice} onChange={e=>{setMaxPrice(e.target.value); setPage(1);}} placeholder="Max price (৳)" type="number" className={inputCls}/>
   <button onClick={()=>{setQ("");setCategory("");setCondition("");setLocation("");setMinPrice("");setMaxPrice("");setSort("newest");setPage(1);}} className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted">Clear Filters</button>
  </div>
  {loading?<div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({length:6}).map((_,i)=><ListingSkeleton key={i}/>)}</div>:
  items.length?<div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(l=><ListingCard key={l.id||l._id} listing={l}/>)}</div>:
  <div className="mt-6 rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No listings match. Try different keywords or clear filters.</div>}
  {totalPages>1&&<div className="mt-8 flex items-center justify-center gap-2"><button disabled={page<=1} onClick={()=>setPage(page-1)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Prev</button>{Array.from({length:totalPages}).slice(0,9).map((_,i)=><button key={i} onClick={()=>setPage(i+1)} className={`rounded-lg px-3 py-2 text-sm ${page===i+1?"bg-primary text-primary-foreground":"border"}`}>{i+1}</button>)}<button disabled={page>=totalPages} onClick={()=>setPage(page+1)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Next</button></div>}
 </main>;
}
export default function Browse(){return <Suspense fallback={<main className="mx-auto max-w-7xl px-4 py-8">Loading…</main>}><BrowseInner/></Suspense>;}
