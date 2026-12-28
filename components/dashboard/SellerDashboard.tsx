"use client";
import {useCallback,useEffect,useState} from "react"; import Link from "next/link"; import {useRouter} from "next/navigation"; import {toast} from "sonner"; import {Plus,Pencil,Trash2} from "lucide-react";
import {apiFetch,formatMoney,type Listing,type Category,type Order,type SellerApplication} from "@/lib/api"; import {useMe} from "@/lib/useMe";
import {StatCard,Empty,Badge,inputCls,labelCls,ImageUpload,act} from "./shared"; import {OrderTable} from "./UserDashboard"; import ProfileSettings,{NotificationsPanel} from "./ProfileSettings";
export function ListingForm({id}:{id?:string}){
 const router=useRouter(); const [cats,setCats]=useState<Category[]>([]); const [f,setF]=useState({title:"",description:"",categoryId:"",condition:"used",price:"",location:"",images:[""]});
 useEffect(()=>{ apiFetch<{categories:Category[]}>("/api/categories").then(d=>setCats(d.categories||[])).catch(()=>{}); if(id) apiFetch<{listing:Listing}>(`/api/listings/${id}`).then(d=>setF({title:d.listing.title,description:d.listing.description,categoryId:d.listing.categoryId,condition:d.listing.condition,price:String(d.listing.price),location:d.listing.location,images:d.listing.images?.length?d.listing.images:[""]})).catch(()=>{}); },[id]);
 const submit=async(e:React.FormEvent)=>{ e.preventDefault(); const body={...f,price:Number(f.price),images:f.images.filter(Boolean)};
  const ok=await act(()=> id?apiFetch(`/api/listings/${id}`,{method:"PATCH",body}):apiFetch("/api/listings",{method:"POST",body}), id?"Listing updated":"Listing submitted for admin approval"); if(ok)router.push("/dashboard/seller/listings"); };
 return <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-5">
  <div><label className={labelCls}>Title</label><input required value={f.title} onChange={e=>setF({...f,title:e.target.value})} className={inputCls}/></div>
  <div><label className={labelCls}>Description</label><textarea required rows={5} value={f.description} onChange={e=>setF({...f,description:e.target.value})} className={inputCls}/></div>
  <div className="grid gap-3 sm:grid-cols-2"><div><label className={labelCls}>Category</label><select required value={f.categoryId} onChange={e=>setF({...f,categoryId:e.target.value})} className={inputCls}><option value="">Select…</option>{cats.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
  <div><label className={labelCls}>Condition</label><select value={f.condition} onChange={e=>setF({...f,condition:e.target.value})} className={inputCls}><option value="new">New</option><option value="like-new">Like New</option><option value="used">Used</option><option value="refurbished">Refurbished</option></select></div>
  <div><label className={labelCls}>Price (৳)</label><input required type="number" min="1" value={f.price} onChange={e=>setF({...f,price:e.target.value})} className={inputCls}/></div>
  <div><label className={labelCls}>Location</label><input required value={f.location} onChange={e=>setF({...f,location:e.target.value})} placeholder="Dhaka" className={inputCls}/></div></div>
  <ImageUpload label="Main image" onChange={u=>setF(prev=>({...prev,images:[u,...prev.images.filter(Boolean).slice(0,3)]}))}/>
  <div><label className={labelCls}>Image URLs (one per line)</label><textarea rows={3} value={f.images.join("\n")} onChange={e=>setF({...f,images:e.target.value.split("\n")})} className={inputCls}/></div>
  <button className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">{id?"Save Changes":"Submit for Approval"}</button>
 </form>;
}
export default function SellerDashboard({view="overview"}:{view?:string}){
 const {user}=useMe(); const [stats,setStats]=useState<any>(null); const [listings,setListings]=useState<Listing[]>([]); const [sales,setSales]=useState<Order[]>([]); const [purchases,setPurchases]=useState<Order[]>([]); const [app,setApp]=useState<SellerApplication|null|undefined>(undefined); const [loading,setLoading]=useState(true);
 const load=useCallback(()=>{ Promise.allSettled([apiFetch("/api/stats/seller"),apiFetch<{listings:Listing[]}>("/api/listings/mine"),apiFetch<{orders:Order[]}>("/api/orders/sales"),apiFetch<{orders:Order[]}>("/api/orders/mine"),apiFetch<{application:SellerApplication|null}>("/api/seller-applications/mine")]).then(([s,l,sa,p,a])=>{
  if(s.status==="fulfilled")setStats(s.value); if(l.status==="fulfilled")setListings(l.value.listings||[]); if(sa.status==="fulfilled")setSales(sa.value.orders||[]); if(p.status==="fulfilled")setPurchases(p.value.orders||[]); if(a.status==="fulfilled")setApp(a.value.application); setLoading(false);}); },[]);
 useEffect(()=>{load();},[load]);
 if(loading)return <div className="h-32 animate-pulse rounded-2xl bg-muted"/>;
 const approved=user?.sellerStatus==="approved";
 if(!approved)return <div className="space-y-4"><div className="rounded-2xl border border-amber-300 bg-amber-500/10 p-6"><h2 className="font-display text-2xl font-bold">Seller application {user?.sellerStatus||"pending"}</h2>
  <p className="mt-2 text-sm text-muted-foreground">{user?.sellerStatus==="rejected"?"Your application was rejected — you remain a buyer and can re-apply.":"Only approved sellers can create listings and access the full seller dashboard. An admin will review your application."}</p>
  {app&&<p className="mt-2 text-sm">Business: <strong>{app.businessName}</strong> · status: <strong className="capitalize">{app.status}</strong></p>}
  <div className="mt-4 flex gap-2"><Link href="/dashboard/user/become-seller" className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">View / Submit Application</Link><Link href="/dashboard/user" className="rounded-lg border px-4 py-2">Buyer Dashboard</Link></div></div>
  {view==="profile"&&<ProfileSettings sellerMode/>}{view==="notifications"&&<NotificationsPanel/>}{view==="purchases"&&<OrderTable orders={purchases} onDone={load}/>}</div>;
 if(view==="create")return <ListingForm/>;
 if(view==="edit")return null; // handled by route wrapper
 if(view==="listings")return <div className="space-y-3"><div className="flex justify-end"><Link href="/dashboard/seller/listings/create" className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><Plus className="size-4"/>New Listing</Link></div>
  {listings.length?listings.map(l=><div key={l._id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-3">{l.images?.[0]&&
  <img src={l.images[0]} alt="" className="size-14 rounded-xl object-cover"/>}<div className="min-w-0 flex-1"><p className="truncate font-semibold">{l.title}</p><p className="text-xs text-muted-foreground">{formatMoney(l.price)} · {l.views||0} views · {sales.filter(s=>String(s.listingId)===String(l.id||l._id)).length} sales</p><div className="mt-1"><Badge>{l.status}</Badge>{l.isFeatured&&<Badge>featured</Badge>}</div></div>
  <Link href={`/dashboard/seller/listings/${l.id||l._id}/edit`} className="flex items-center gap-1 rounded-lg border px-2 py-1.5 text-sm hover:bg-muted"><Pencil className="size-3"/>Edit</Link>
  <button onClick={async()=>{if(confirm("Delete this listing? Past orders stay intact.")) { if(await act(()=>apiFetch(`/api/listings/${l.id||l._id}`,{method:"DELETE"}),"Deleted"))load(); }}} className="flex items-center gap-1 rounded-lg border px-2 py-1.5 text-sm text-destructive hover:bg-muted"><Trash2 className="size-3"/>Delete</button></div>):<Empty text="No listings yet. Create your first!"/>}</div>;
 if(view==="sales")return <OrderTable orders={sales} onDone={load} buyerView={false}/>;
 if(view==="purchases")return <OrderTable orders={purchases} onDone={load}/>;
 if(view==="profile")return <ProfileSettings sellerMode/>;
 if(view==="notifications")return <NotificationsPanel/>;
 return <div className="space-y-6"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
  <StatCard label="Total Listings" value={stats?.totalListings??listings.length}/><StatCard label="Active" value={stats?.activeListings??0}/><StatCard label="Pending" value={stats?.pendingListings??0}/><StatCard label="Sold" value={stats?.soldListings??0}/>
  <StatCard label="Orders Received" value={stats?.totalOrders??sales.length}/><StatCard label="Revenue" value={formatMoney(stats?.revenue||0)}/><StatCard label="Pending Shipments" value={stats?.pendingShipments??0}/><StatCard label="Total Sales" value={stats?.totalSales??0}/></div>
  <div><h3 className="mb-3 font-display text-xl font-bold">Recent Orders</h3><OrderTable orders={sales.slice(0,3)} onDone={load} buyerView={false}/></div></div>;
}
