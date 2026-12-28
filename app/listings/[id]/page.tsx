"use client";
import {useEffect,useState} from "react"; import {useParams,useRouter} from "next/navigation"; import Link from "next/link";
import {MapPin,Eye,Heart,ShieldCheck,Loader2} from "lucide-react"; import {toast} from "sonner";
import {publicFetch,apiFetch,formatMoney,type Listing,type Review} from "@/lib/api"; import {useMe} from "@/lib/useMe"; import {inputCls,labelCls,Badge} from "@/components/dashboard/shared";
export default function ListingDetail(){
 const {id}=useParams<{id:string}>(); const router=useRouter(); const {user}=useMe();
 const [listing,setListing]=useState<Listing|null>(null); const [reviews,setReviews]=useState<Review[]>([]); const [loading,setLoading]=useState(true); const [buying,setBuying]=useState(false); const [address,setAddress]=useState(""); const [imgIdx,setImgIdx]=useState(0);
 useEffect(()=>{ publicFetch<{listing:Listing}>(`/api/listings/${id}`).then(d=>{setListing(d.listing); if(d.listing.sellerId) publicFetch<{reviews:Review[]}>(`/api/reviews/seller/${d.listing.sellerId}`).then(r=>setReviews(r.reviews||[])).catch(()=>{});}).catch(()=>{}).finally(()=>setLoading(false)); },[id]);
 useEffect(()=>{ if(user?.address) setAddress(user.address); },[user]);
 if(loading)return <main className="mx-auto max-w-5xl px-4 py-10"><div className="h-72 animate-pulse rounded-2xl bg-muted"/></main>;
 if(!listing)return <main className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="font-display text-3xl font-bold">Listing not found</h1><p className="mt-2 text-muted-foreground">It may be pending approval, sold, or removed.</p><Link href="/browse" className="mt-4 inline-block text-primary font-semibold">Browse listings</Link></main>;
 const buy=async()=>{ if(!user){router.push("/sign-in"); return;} setBuying(true);
  try{ const d=await apiFetch<{url:string}>("/api/payments/checkout",{method:"POST",body:{listingId:listing.id||listing._id,shippingAddress:address||user.address||""}}); toast.success("Redirecting to secure Stripe checkout…"); window.location.href=d.url; }
  catch(e){ toast.error(e instanceof Error?e.message:"Checkout failed"); setBuying(false);} };
 const wish=async()=>{ try{ await apiFetch("/api/wishlist/toggle",{method:"POST",body:{listingId:listing.id||listing._id}}); toast.success("Wishlist updated"); }catch(e){toast.error(e instanceof Error?e.message:"Sign in first");} };
 const sold=listing.status==="sold";
 return <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6"><Link href="/browse" className="text-sm font-medium text-primary">← Back to listings</Link>
  <div className="mt-4 grid gap-8 lg:grid-cols-2">
   <div>
    {listing.images?.[imgIdx] ? (
      <img src={listing.images[imgIdx]} alt={listing.title} className="aspect-[4/3] w-full rounded-2xl object-cover" />
    ) : (
      <div className="aspect-[4/3] rounded-2xl bg-muted" />
    )}
    {listing.images && listing.images.length > 1 && (
      <div className="mt-3 flex gap-2">
        {listing.images.map((src, i) => (
          <button key={i} onClick={() => setImgIdx(i)}>
            <img src={src} alt="" className={i === imgIdx ? "size-16 rounded-lg object-cover ring-2 ring-primary" : "size-16 rounded-lg object-cover opacity-70"} />
          </button>
        ))}
      </div>
    )}
   </div>
   <div><div className="flex gap-2"><Badge>{listing.condition}</Badge><Badge>{listing.category?.name||"General"}</Badge>{sold&&<Badge>sold</Badge>}</div>
    <h1 className="mt-3 font-display text-3xl font-bold">{listing.title}</h1>
    <p className="mt-2 text-3xl font-black text-primary">{formatMoney(listing.price)}</p>
    <p className="mt-1 flex items-center gap-3 text-sm text-muted-foreground"><span className="flex items-center gap-1"><MapPin className="size-4"/>{listing.location}</span><span className="flex items-center gap-1"><Eye className="size-4"/>{listing.views||0} views</span></p>
    <p className="mt-4 whitespace-pre-wrap text-muted-foreground">{listing.description}</p>
    <div className="mt-5 rounded-2xl border bg-card p-4"><p className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-primary"/>Seller: {listing.seller?.businessName||listing.seller?.name||"Verified seller"}</p><p className="text-sm text-muted-foreground">Approved seller · payment protected by Stripe verification</p></div>
    {!sold&&<div className="mt-5 space-y-3"><div><label className={labelCls}>Shipping address</label><input value={address} onChange={e=>setAddress(e.target.value)} placeholder="House, road, area, city" className={inputCls}/></div>
     <div className="flex gap-2"><button onClick={buy} disabled={buying} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground disabled:opacity-60">{buying&&<Loader2 className="size-4 animate-spin"/>}Buy Now — {formatMoney(listing.price)}</button>
     <button onClick={wish} className="flex items-center gap-2 rounded-lg border px-4 py-3 font-medium hover:bg-muted"><Heart className="size-4"/>Save</button></div>
     <p className="text-xs text-muted-foreground">Price is taken securely from the listing on the server. You&apos;ll pay via Stripe Checkout; payment is verified server-side on return.</p></div>}
    {sold&&<p className="mt-5 rounded-lg bg-muted px-4 py-3 font-semibold">This item has been sold.</p>}
   </div></div>
  <section className="mt-10"><h2 className="font-display text-2xl font-bold">Seller Reviews</h2>
   {reviews.length?reviews.map(r=><div key={r._id} className="mt-3 rounded-2xl border bg-card p-4"><p className="text-amber-500">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</p><p className="mt-1 text-sm">{r.comment||"—"}</p><p className="mt-1 text-xs text-muted-foreground">Verified delivered order</p></div>):<p className="mt-3 text-sm text-muted-foreground">No reviews yet for this seller.</p>}
  </section></main>;
}
