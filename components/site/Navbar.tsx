"use client";
import Link from "next/link"; import {useRouter} from "next/navigation"; import {useEffect,useRef,useState} from "react";
import {ChevronDown,Heart,LayoutDashboard,LogOut,Menu,Search,Settings,ShoppingBag,Store,X,Tag} from "lucide-react";
import {roleDashboardPath,useMe} from "@/lib/useMe"; import {apiFetch} from "@/lib/api"; import {Button} from "@/components/ui/button";
function Avatar({name,image}:{name:string;image?:string|null}){ return image?
 <img src={image} alt={name} className="size-9 rounded-full object-cover"/>:<span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{name.slice(0,1).toUpperCase()}</span>; }
export default function Navbar(){
 const {user,isPending,signOut}=useMe(); const router=useRouter(); const [open,setOpen]=useState(false); const [mobile,setMobile]=useState(false); const [q,setQ]=useState(""); const [unread,setUnread]=useState(0); const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{ const h=(e:MouseEvent)=>{if(ref.current&&!ref.current.contains(e.target as Node))setOpen(false)}; document.addEventListener("mousedown",h); return ()=>document.removeEventListener("mousedown",h);},[]);
 useEffect(()=>{ if(user) apiFetch<{unread:number}>("/api/notifications").then(d=>setUnread(d.unread||0)).catch(()=>{}); },[user]);
 const out=async()=>{setOpen(false); await signOut(); router.push("/"); router.refresh();};
 const submit=(e:React.FormEvent)=>{e.preventDefault(); router.push(q?`/browse?search=${encodeURIComponent(q)}`:"/browse"); setMobile(false);};
 const links=[["Home","/"],["Browse Listings","/browse"],["Categories","/categories"],["About Us","/about"],["Contact","/contact"]];
 return <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
  <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
   <Link href="/" className="flex items-center gap-2"><span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground"><Tag className="size-5"/></span><span className="font-display text-2xl font-bold tracking-tight text-primary">Beche<span className="text-amber-600">daw</span><span className="text-sm align-top">.com</span></span></Link>
   <nav className="hidden items-center gap-5 text-sm font-medium lg:flex">{links.map(([l,h])=><Link key={h} href={h} className="hover:text-primary">{l}</Link>)}</nav>
   <form onSubmit={submit} className="hidden md:flex items-center rounded-full border border-border bg-card px-3 py-1.5 w-52"><Search className="size-4 text-muted-foreground"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search products…" className="w-full bg-transparent px-2 text-sm outline-none"/></form>
   <div className="flex items-center gap-2">
    {isPending?<span className="h-9 w-24 animate-pulse rounded-lg bg-muted"/>:user?(
     <div className="relative" ref={ref}>
      <button onClick={()=>setOpen(v=>!v)} className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-muted"><Avatar name={user.name} image={user.image}/><span className="hidden max-w-28 truncate text-sm font-medium sm:block">{user.name}</span>{unread>0&&<span className="rounded-full bg-destructive px-1.5 text-xs text-white">{unread}</span>}<ChevronDown className="size-4"/></button>
      {open&&<div className="absolute right-0 mt-2 w-64 rounded-xl border border-border bg-card p-2 shadow-lg z-50">
       <div className="flex items-center gap-3 px-3 py-2"><Avatar name={user.name} image={user.image}/><div className="min-w-0"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p><p className="text-xs font-medium text-primary capitalize">{user.role}{user.role==="seller"?` · ${user.sellerStatus}`:""}</p></div></div><div className="my-1 h-px bg-border"/>
       <Link href={roleDashboardPath(user.role)} onClick={()=>setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><LayoutDashboard className="size-4"/>Dashboard</Link>
       {user.role==="seller"&&<Link href="/dashboard/seller/listings" onClick={()=>setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><Store className="size-4"/>My Listings</Link>}
       <Link href="/dashboard/user/orders" onClick={()=>setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><ShoppingBag className="size-4"/>My Orders</Link>
       <Link href="/wishlist" onClick={()=>setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><Heart className="size-4"/>Wishlist</Link>
       <Link href="/profile-settings" onClick={()=>setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><Settings className="size-4"/>Profile Settings</Link>
       <button onClick={out} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive hover:bg-muted"><LogOut className="size-4"/>Logout</button>
      </div>}
     </div>):(<div className="flex items-center gap-2"><Button variant="ghost" render={<Link href="/sign-in"/>}>Login</Button><Button render={<Link href="/sign-up"/>}>Register</Button></div>)}
    <button className="lg:hidden flex size-10 items-center justify-center rounded-lg border border-border" onClick={()=>setMobile(v=>!v)} aria-label="Menu">{mobile?<X className="size-5"/>:<Menu className="size-5"/>}</button>
   </div>
  </div>
  {mobile&&<div className="border-t border-border px-4 py-3 lg:hidden"><form onSubmit={submit} className="mb-3 flex items-center rounded-full border px-3 py-2"><Search className="size-4"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search…" className="w-full bg-transparent px-2 text-sm outline-none"/></form><nav className="grid gap-1 text-sm font-medium">{links.map(([l,h])=><Link key={h} href={h} onClick={()=>setMobile(false)} className="rounded-lg px-3 py-2 hover:bg-muted">{l}</Link>)}{user&&<Link href={roleDashboardPath(user.role)} onClick={()=>setMobile(false)} className="rounded-lg px-3 py-2 hover:bg-muted">Dashboard</Link>}</nav></div>}
 </header>;
}
