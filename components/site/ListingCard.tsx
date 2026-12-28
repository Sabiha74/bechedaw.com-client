"use client";
import Link from "next/link"; import {MapPin,Heart,Eye} from "lucide-react"; import {formatMoney,type Listing} from "@/lib/api"; import {toast} from "sonner"; import {apiFetch} from "@/lib/api"; import {useState} from "react";
export function ListingSkeleton(){return <div className="overflow-hidden rounded-2xl border bg-card"><div className="aspect-[4/3] animate-pulse bg-muted"/><div className="space-y-2 p-4"><div className="h-4 animate-pulse rounded bg-muted"/><div className="h-4 w-1/2 animate-pulse rounded bg-muted"/></div></div>;}
export default function ListingCard({listing}:{listing:Listing}){
 const [fav,setFav]=useState(false);
 const toggle=async(e:React.MouseEvent)=>{e.preventDefault(); try{ await apiFetch("/api/wishlist/toggle",{method:"POST",body:{listingId:listing.id||listing._id}}); setFav(v=>!v); toast.success(fav?"Removed from wishlist":"Added to wishlist");}catch(err){toast.error(err instanceof Error?err.message:"Sign in to save items");}};
 return <Link href={`/listings/${listing.id||listing._id}`} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-md">
  <div className="relative aspect-[4/3] overflow-hidden bg-muted">{listing.images?.[0]?
   <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover group-hover:scale-105 transition duration-300"/>:<div className="flex h-full items-center justify-center text-muted-foreground">No image</div>}
   <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold capitalize">{listing.condition}</span>
   {listing.isFeatured&&<span className="absolute right-12 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">Featured</span>}
   <button onClick={toggle} aria-label="Wishlist" className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-background/90 hover:bg-background"><Heart className={`size-4 ${fav?"fill-destructive text-destructive":""}`}/></button>
  </div>
  <div className="p-4"><p className="font-display text-lg font-bold text-primary">{formatMoney(listing.price)}</p>
  <h3 className="line-clamp-1 font-semibold">{listing.title}</h3><p className="line-clamp-2 text-sm text-muted-foreground">{listing.description}</p>
  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span className="rounded-full bg-muted px-2 py-0.5">{listing.category?.name||"General"}</span><span className="flex items-center gap-1"><MapPin className="size-3"/>{listing.location}</span><span className="flex items-center gap-1"><Eye className="size-3"/>{listing.views||0}</span></div>
  <span className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground group-hover:opacity-90">View Details</span></div></Link>;
}
