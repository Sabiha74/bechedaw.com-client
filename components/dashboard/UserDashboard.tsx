"use client";
import {useCallback,useEffect,useState} from "react"; import Link from "next/link"; import {useRouter} from "next/navigation"; import {toast} from "sonner";
import {apiFetch,formatMoney,formatDate,type Order,type Review,type Listing,type SellerApplication} from "@/lib/api";
import {StatCard,Empty,Badge,inputCls,labelCls,act,ImageUpload} from "./shared"; import ProfileSettings,{NotificationsPanel} from "./ProfileSettings"; import ListingCard from "@/components/site/ListingCard";
export function OrderActions({order,onDone}:{order:Order;onDone:()=>void}){
 const st=order.status;
 const doIt=async(s:string)=>{ if(await act(()=>apiFetch(`/api/orders/${order.id||order._id}/status`,{method:"PATCH",body:{status:s}}),`Order marked ${s}`)) onDone(); };
 return <div className="flex flex-wrap gap-2">
  <Link href={`/dashboard/user/orders/${order.id||order._id}`} className="rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-muted">Details</Link>
  {st==="shipped"&&<button onClick={()=>doIt("delivered")} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">Mark Delivered</button>}
  {(st==="pending"||st==="confirmed")&&<button onClick={()=>doIt("cancelled")} className="rounded-lg border px-3 py-1.5 text-sm text-destructive hover:bg-muted">Cancel</button>}
  {st==="delivered"&&<Link href={`/dashboard/user/orders/${order.id||order._id}#review`} className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-white">Leave Review</Link>}
 </div>;
}
export function OrderTable({orders,onDone,buyerView=true}:{orders:Order[];onDone:()=>void;buyerView?:boolean}){
 if(!orders.length)return <Empty text="No orders yet."/>;
 return <div className="space-y-3">{orders.map(o=><div key={o._id} className="rounded-2xl border bg-card p-4">
  <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0">
   <p className="truncate font-semibold">{o.listing?.title||"Listing"}</p>
   <p className="text-xs text-muted-foreground">Order {(o.id||o._id).slice(0,8)} · {formatDate(o.createdAt)} · {buyerView?`Seller: ${o.seller?.name||o.seller?.businessName||"—"}`:`Buyer: ${o.buyer?.name||o.buyer?.email||"—"}`}</p>
   <div className="mt-2 flex gap-2"><Badge>{o.status}</Badge><Badge>payment: {o.paymentStatus}</Badge></div></div>
   <p className="font-display text-lg font-bold text-primary">{formatMoney(o.amount)}</p></div>
  <div className="mt-3">{buyerView?<OrderActions order={o} onDone={onDone}/>:
   <div className="flex flex-wrap gap-2">{o.status==="confirmed"&&<button onClick={async()=>{if(await act(()=>apiFetch(`/api/orders/${o.id||o._id}/status`,{method:"PATCH",body:{status:"shipped"}}),"Marked shipped"))onDone();}} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">Mark Shipped</button>}<Link href={`/dashboard/user/orders/${o.id||o._id}`} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">Details</Link></div>}</div>
 </div>)}</div>;
}
export default function UserDashboard({view="overview"}:{view?:string}){
 const [stats,setStats]=useState<any>(null); const [orders,setOrders]=useState<Order[]>([]); const [reviews,setReviews]=useState<Review[]>([]); const [wish,setWish]=useState<Listing[]>([]);
 const [app,setApp]=useState<SellerApplication|null|undefined>(undefined); const [biz,setBiz]=useState({businessName:"",businessDescription:"",nidOrDocument:""}); const [loading,setLoading]=useState(true);
 const load=useCallback(()=>{ Promise.allSettled([apiFetch("/api/stats/user"),apiFetch<{orders:Order[]}>("/api/orders/mine"),apiFetch<{reviews:Review[]}>("/api/reviews/mine"),apiFetch<{listings:Listing[]}>("/api/wishlist"),apiFetch<{application:SellerApplication|null}>("/api/seller-applications/mine")]).then(([s,o,r,w,a])=>{
  if(s.status==="fulfilled")setStats(s.value); if(o.status==="fulfilled")setOrders(o.value.orders||[]); if(r.status==="fulfilled")setReviews(r.value.reviews||[]); if(w.status==="fulfilled")setWish(w.value.listings||[]); if(a.status==="fulfilled")setApp(a.value.application); setLoading(false); }); },[]);
 useEffect(()=>{load();},[load]);
 if(loading)return <div className="grid gap-4 sm:grid-cols-3">{[1,2,3].map(i=><div key={i} className="h-24 animate-pulse rounded-2xl bg-muted"/>)}</div>;
 if(view==="orders")return <OrderTable orders={orders} onDone={load}/>;
 if(view==="wishlist")return wish.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{wish.map(l=><ListingCard key={l.id||l._id} listing={l}/>)}</div>:<Empty text="Your wishlist is empty. Tap the heart on any listing."/>;
 if(view==="reviews")return reviews.length?<div className="space-y-3">{reviews.map(r=><div key={r._id} className="rounded-2xl border bg-card p-4"><p className="text-amber-500">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</p><p className="text-sm">{r.comment||"—"}</p><p className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</p></div>)}</div>:<Empty text="No reviews yet. Review after a delivered order."/>;
 if(view==="profile")return <ProfileSettings/>;
 if(view==="notifications")return <NotificationsPanel/>;
 if(view==="become-seller")return <div className="space-y-4">
  {app&&<div className="rounded-2xl border bg-card p-4"><p className="font-semibold">Latest application: <span className="capitalize">{app.status}</span></p><p className="text-sm text-muted-foreground">{app.businessName} · {formatDate(app.createdAt)}{app.reviewedAt?` · reviewed ${formatDate(app.reviewedAt)}`:""}</p>{app.status==="approved"&&<Link href="/dashboard/seller" className="mt-2 inline-block font-semibold text-primary">Go to Seller Dashboard →</Link>}</div>}
  {(!app||app.status==="rejected")&&<form className="space-y-4 rounded-2xl border bg-card p-5" onSubmit={async e=>{e.preventDefault(); if(await act(()=>apiFetch("/api/seller-applications",{method:"POST",body:biz}),"Application submitted — pending admin review")){load();}}}>
   <h3 className="font-display text-xl font-bold">Become a Seller</h3>
   <div><label className={labelCls}>Business name</label><input value={biz.businessName} onChange={e=>setBiz({...biz,businessName:e.target.value})} required className={inputCls}/></div>
   <div><label className={labelCls}>Business description</label><textarea rows={4} value={biz.businessDescription} onChange={e=>setBiz({...biz,businessDescription:e.target.value})} className={inputCls}/></div>
   <ImageUpload label="NID / document (image URL or upload)" onChange={u=>setBiz({...biz,nidOrDocument:u})}/>
   <div><label className={labelCls}>Or paste document URL</label><input value={biz.nidOrDocument} onChange={e=>setBiz({...biz,nidOrDocument:e.target.value})} placeholder="https://…" className={inputCls}/></div>
   <button className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">Submit Application</button></form>}
 </div>;
 return <div className="space-y-6">
  <div className="grid gap-4 sm:grid-cols-3"><StatCard label="Total Orders" value={stats?.totalOrders??orders.length}/><StatCard label="Total Spent" value={formatMoney(stats?.totalSpent||0)}/><StatCard label="Wishlist Items" value={stats?.wishlistCount??wish.length}/></div>
  <div><h3 className="mb-3 font-display text-xl font-bold">Recent Orders</h3><OrderTable orders={orders.slice(0,3)} onDone={load}/></div>
  <div><h3 className="mb-3 font-display text-xl font-bold">Recent Reviews</h3>{reviews.length?<div className="grid gap-3 sm:grid-cols-2">{reviews.slice(0,2).map(r=><div key={r._id} className="rounded-2xl border bg-card p-4"><p className="text-amber-500">{"★".repeat(r.rating)}</p><p className="text-sm">{r.comment}</p></div>)}</div>:<Empty text="No reviews yet."/>}</div>
 </div>;
}
export function OrderDetail({id}:{id:string}){
 const [order,setOrder]=useState<Order|null>(null); const [rating,setRating]=useState(5); const [comment,setComment]=useState(""); const [err,setErr]=useState(""); const router=useRouter();
 const load=useCallback(()=>{ apiFetch<{order:Order}>(`/api/orders/${id}`).then(d=>setOrder(d.order)).catch(e=>setErr(e instanceof Error?e.message:"Failed")); },[id]);
 useEffect(()=>{load();},[load]);
 // payment status sync for pending
 useEffect(()=>{ if(order&&order.paymentStatus!=="paid") apiFetch(`/api/payments/status/${id}`).then((d:any)=>{if(d.order)setOrder(d.order);}).catch(()=>{}); },[order?.paymentStatus,id]); // eslint-disable-line
 if(err)return <Empty text={err}/>; if(!order)return <div className="h-40 animate-pulse rounded-2xl bg-muted"/>;
 const receipt=()=>{ const w=window.open("","_blank"); if(!w)return; w.document.write(`<title>Receipt</title><h1>Bechedaw.com Receipt</h1><p>Order: ${order.id||order._id}</p><p>Item: ${order.listing?.title||""}</p><p>Amount: ${formatMoney(order.amount)} (${order.paymentStatus})</p><p>Date: ${new Date(order.createdAt).toLocaleString()}</p>`); w.document.close(); w.print(); };
 return <div className="space-y-5">
  <div className="rounded-2xl border bg-card p-5"><div className="flex flex-wrap justify-between gap-2"><h2 className="font-display text-2xl font-bold">{order.listing?.title||"Order"}</h2><p className="text-xl font-bold text-primary">{formatMoney(order.amount)}</p></div>
  <p className="mt-1 text-sm text-muted-foreground">Order {(order.id||order._id)} · {formatDate(order.createdAt)}</p>
  <div className="mt-3 flex flex-wrap gap-2"><Badge>status: {order.status}</Badge><Badge>payment: {order.paymentStatus}</Badge></div>
  <p className="mt-3 text-sm">Seller: <strong>{order.seller?.businessName||order.seller?.name||"—"}</strong> ({order.seller?.email||""})</p>
  <p className="text-sm">Shipping: {order.shippingAddress||"—"}</p>
  <div className="mt-4"><p className="mb-2 text-sm font-semibold">Timeline</p><div className="flex flex-wrap gap-2">{["pending","confirmed","shipped","delivered"].map(s=><span key={s} className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${s===order.status?"bg-primary text-primary-foreground":"bg-muted"}`}>{s}</span>)}</div></div>
  <div className="mt-4"><OrderActions order={order} onDone={load}/>{order.paymentStatus==="paid"&&<button onClick={receipt} className="mt-2 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">Download Receipt</button>}</div></div>
  {order.status==="delivered"&&<div id="review" className="rounded-2xl border bg-card p-5"><h3 className="font-display text-xl font-bold">Leave a Review</h3>
   <label className={labelCls}>Rating (1–5)</label><div className="flex gap-1">{[1,2,3,4,5].map(n=><button key={n} onClick={()=>setRating(n)} className={`text-2xl ${n<=rating?"text-amber-500":"text-muted-foreground"}`}>★</button>)}</div>
   <label className={labelCls}>Comment</label><textarea value={comment} onChange={e=>setComment(e.target.value)} rows={3} className={inputCls}/>
   <button onClick={async()=>{ if(await act(()=>apiFetch("/api/reviews",{method:"POST",body:{orderId:order.id||order._id,rating,comment}}),"Review submitted")) router.push("/dashboard/user/reviews"); }} className="mt-3 rounded-lg bg-amber-500 px-4 py-2 font-semibold text-white">Submit Review</button></div>}
 </div>;
}
