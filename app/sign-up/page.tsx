"use client";
import Link from "next/link"; import {useRouter,useSearchParams} from "next/navigation"; import {Suspense,useState} from "react"; import {toast} from "sonner";
import {authClient} from "@/lib/auth-client"; import {inputCls,labelCls} from "@/components/dashboard/shared";
function pwdOk(p:string){ return p.length>=6&&/[A-Z]/.test(p)&&/[a-z]/.test(p); }
function Form(){
 const router=useRouter(); const sp=useSearchParams();
 const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [image,setImage]=useState("");
 const [mode,setMode]=useState<"user"|"seller">(sp.get("role")==="seller"?"seller":"user"); const [businessName,setBusinessName]=useState(""); const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
 const submit=async(e:React.FormEvent)=>{ e.preventDefault(); setError("");
  if(!pwdOk(password)){setError("Password must be at least 6 characters with one uppercase and one lowercase letter."); return;}
  if(mode==="seller"&&!businessName.trim()){setError("Business name is required for seller accounts."); return;}
  setLoading(true);
  try{ const fn=authClient.signUp.email as unknown as (i:Record<string,unknown>)=>Promise<{error:{message?:string}|null}>;
   const {error:err}=await fn({name,email,password,image:image||undefined,role:mode,businessName:mode==="seller"?businessName.trim():undefined});
   if(err){setError(err.message||"Sign up failed");} else { toast.success(mode==="seller"?"Seller account created! Your application is pending admin approval.":"Welcome to Bechedaw!"); router.push("/dashboard"); router.refresh(); }
  }catch{ setError("Something went wrong. Is the server running?"); } finally{setLoading(false);} };
 return <main className="flex flex-1 items-center justify-center px-4 py-12"><div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-lg">
  <div className="mb-6 text-center"><Link href="/" className="font-display text-3xl font-bold text-primary">Bechedaw.com</Link><h1 className="mt-4 text-2xl font-bold">Create your account</h1><p className="mt-1 text-sm text-muted-foreground">Buy pre-loved finds — or sell yours.</p></div>
  <div className="mb-4 grid grid-cols-2 gap-2" role="radiogroup">{([["user","I want to Buy"],["seller","I want to Sell"]] as const).map(([v,l])=><button key={v} type="button" role="radio" aria-checked={mode===v} onClick={()=>setMode(v)} className={`rounded-lg border px-3 py-2.5 text-sm font-semibold ${mode===v?"border-primary bg-primary text-primary-foreground":"hover:bg-muted"}`}>{l}</button>)}</div>
  {mode==="seller"&&<p className="mb-4 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">Seller accounts start as <strong>pending</strong>. You can log in right away, but listing creation unlocks after admin approval.</p>}
  <form onSubmit={submit} className="space-y-4">
   <div><label className={labelCls}>Name</label><input value={name} onChange={e=>setName(e.target.value)} required placeholder="Your full name" className={inputCls}/></div>
   <div><label className={labelCls}>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com" className={inputCls}/></div>
   <div><label className={labelCls}>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Min 6 chars, upper + lower case" className={inputCls}/>{password&&<p className={`mt-1 text-xs ${pwdOk(password)?"text-green-600":"text-destructive"}`}>{pwdOk(password)?"✓ Strong enough":"Needs 6+ chars, one uppercase and one lowercase letter"}</p>}</div>
   <div><label className={labelCls}>Profile image URL (optional)</label><input value={image} onChange={e=>setImage(e.target.value)} placeholder="https://…" className={inputCls}/></div>
   {mode==="seller"&&<div><label className={labelCls}>Business / shop name</label><input value={businessName} onChange={e=>setBusinessName(e.target.value)} placeholder="e.g. Dhaka Gadgets" className={inputCls}/></div>}
   {error&&<p className="text-sm text-destructive">{error}</p>}
   <button disabled={loading} className="w-full rounded-lg bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-60">{loading?"Creating account…":mode==="seller"?"Create Seller Account":"Create Buyer Account"}</button>
  </form>
  <p className="mt-6 text-center text-sm text-muted-foreground">Already have an account? <Link href="/sign-in" className="font-semibold text-primary">Sign In</Link></p>
 </div></main>;
}
export default function Page(){return <Suspense fallback={<main className="flex flex-1 items-center justify-center py-20">Loading…</main>}><Form/></Suspense>;}
