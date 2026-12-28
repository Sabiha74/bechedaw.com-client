"use client";
import Link from "next/link"; import {useEffect,useState} from "react"; import {motion} from "framer-motion";
import {ArrowRight,ShieldCheck,Search,CreditCard,Star,Sparkles,BadgeCheck,MessageCircle} from "lucide-react";
import {publicFetch,type Listing,type Category} from "@/lib/api"; import ListingCard,{ListingSkeleton} from "@/components/site/ListingCard"; import {Button} from "@/components/ui/button";
export default function Home(){
 const [featured,setFeatured]=useState<Listing[]>([]); const [cats,setCats]=useState<Category[]>([]); const [loading,setLoading]=useState(true);
 useEffect(()=>{ Promise.allSettled([publicFetch<{listings:Listing[]}>("/api/listings/featured"),publicFetch<{categories:Category[]}>("/api/categories")]).then(([f,c])=>{
  if(f.status==="fulfilled")setFeatured(f.value.listings||[]); if(c.status==="fulfilled")setCats(c.value.categories||[]); setLoading(false);}); },[]);
 return <main>
  <section className="relative overflow-hidden bg-primary text-primary-foreground">
   <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
    <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:.5}}>
     <p className="text-sm font-bold uppercase tracking-widest text-amber-300">Community Buy &amp; Sell · Bangladesh</p>
     <h1 className="font-display mt-3 text-4xl font-black leading-tight sm:text-5xl">Pre-loved treasures, <span className="text-amber-300">honest prices.</span></h1>
     <p className="mt-4 max-w-lg text-primary-foreground/85">Bechedaw.com connects buyers and verified local sellers. Browse moderated listings, pay securely with Stripe, and give good things a second life.</p>
     <div className="mt-6 flex flex-wrap gap-3"><Button size="lg" className="bg-amber-500 text-white hover:bg-amber-600" render={<Link href="/become-seller"/>}>Start Selling</Button><Button size="lg" variant="outline" className="border-white/50 bg-transparent text-white hover:bg-white/10" render={<Link href="/browse"/>}>Explore Listings</Button></div>
     <div className="mt-6 flex gap-4 text-sm text-primary-foreground/80"><span className="flex items-center gap-1"><ShieldCheck className="size-4"/>Verified sellers</span><span className="flex items-center gap-1"><CreditCard className="size-4"/>Secure payments</span><span className="flex items-center gap-1"><Sparkles className="size-4"/>AI assistant</span></div>
    </motion.div>
    <motion.div initial={{opacity:0,scale:.97}} animate={{opacity:1,scale:1}} transition={{duration:.5}} className="hidden overflow-hidden rounded-3xl shadow-2xl lg:block">
     {/* eslint-disable-next-line @next/next/no-img-element */}<img src={featured[0]?.images?.[0]||"https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80"} alt="Marketplace" className="aspect-[4/3] w-full object-cover"/>
    </motion.div>
   </div></section>

  <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6"><div className="mb-6 flex items-end justify-between"><div><h2 className="font-display text-3xl font-bold">Featured Listings</h2><p className="text-sm text-muted-foreground">Hand-picked, admin-approved finds near you.</p></div><Link href="/browse" className="flex items-center gap-1 text-sm font-semibold text-primary">View all <ArrowRight className="size-4"/></Link></div>
   {loading?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({length:6}).map((_,i)=><ListingSkeleton key={i}/>)}</div>:
   featured.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.map(l=><ListingCard key={l.id||l._id} listing={l}/>)}</div>:
   <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No featured listings yet. <Link className="font-semibold text-primary" href="/browse">Browse all listings</Link> or sellers — <Link className="font-semibold text-primary" href="/become-seller">list the first item!</Link></div>}
  </section>

  <section className="bg-card border-y border-border"><div className="mx-auto max-w-7xl px-4 py-12 sm:px-6"><h2 className="font-display text-3xl font-bold">Popular Categories</h2>
   {cats.length?<div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">{cats.slice(0,6).map(c=><Link key={c._id} href={`/browse?category=${c._id}`} className="group overflow-hidden rounded-2xl border bg-background hover:shadow-md">{c.image?
   <img src={c.image} alt={c.name} className="h-24 w-full object-cover group-hover:scale-105 transition"/>:<div className="h-24 bg-muted"/>}<div className="p-3"><p className="font-semibold">{c.name}</p><p className="text-xs text-muted-foreground">{c.listingCount||0} listings</p></div></Link>)}</div>:
   <p className="mt-4 text-sm text-muted-foreground">Categories appear here once the database is seeded (run <code>npm run seed</code> in server/).</p>}
  </div></section>

  <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6"><h2 className="font-display text-3xl font-bold">How It Works</h2><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
   {[[Search,"1. Create an account","Sign up as a buyer in seconds — or choose Sell to apply as a seller."],[BadgeCheck,"2. Browse or list","Find pre-loved gems, or list yours for admin approval."],[CreditCard,"3. Secure transaction","Pay safely via Stripe Checkout; price always comes from the listing."],[Star,"4. Receive & review","Seller ships, you confirm delivery and leave a trusted review."]].map(([Icon,t,d]:any)=><div key={t} className="rounded-2xl border bg-card p-5"><Icon className="size-8 text-primary"/><h3 className="mt-3 font-bold">{t}</h3><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>)}
  </div></section>

  <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6"><div className="rounded-3xl bg-primary p-8 text-primary-foreground sm:p-10"><h2 className="font-display text-3xl font-bold">Why Choose Bechedaw?</h2>
   <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{["Verified Sellers","Moderated Listings","Secure Payments","Community Reviews","AI Shopping Assistant"].map(x=><div key={x} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-sm font-semibold">{x==="AI Shopping Assistant"?<MessageCircle className="size-4 shrink-0"/>:<ShieldCheck className="size-4 shrink-0"/>}{x}</div>)}</div>
   <div className="mt-8 grid gap-4 md:grid-cols-3">{[["Rahim, Dhaka","Bought a like-new laptop for my studies. Seller shipped the same day and the review system kept everything honest."],["Nusrat, Chattogram","Sold our extra sofa in a week. Admin approval made buyers trust the listing."],["Tanvir, Sylhet","The AI assistant found a bike within my budget in seconds — real listings, no fake prices."]].map(([n,q])=><blockquote key={n} className="rounded-2xl bg-background p-4 text-foreground"><p className="text-sm">“{q}”</p><footer className="mt-2 text-xs font-bold text-primary">{n} ★★★★★</footer></blockquote>)}</div>
   <Button size="lg" className="mt-8 bg-amber-500 text-white hover:bg-amber-600" render={<Link href="/sign-up?role=seller"/>}>Sell Your First Item</Button></div></section>
 </main>;
}
