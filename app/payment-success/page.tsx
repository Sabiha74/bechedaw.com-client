"use client";
import {Suspense,useEffect,useRef,useState} from "react"; import {useRouter,useSearchParams} from "next/navigation"; import Link from "next/link";
import {Loader2,CheckCircle2,XCircle,RotateCcw} from "lucide-react"; import {apiFetch} from "@/lib/api"; import {authClient} from "@/lib/auth-client";
function Inner(){
 const params=useSearchParams(); const router=useRouter(); const sessionId=params.get("session_id"); const orderId=params.get("orderId");
 const [state,setState]=useState<"loading"|"ok"|"pending"|"error"|"signedout">("loading"); const [msg,setMsg]=useState("Verifying your payment securely with Stripe…"); const tried=useRef(false);
 const verify=async()=>{
  if(!sessionId){setState("error"); setMsg("Missing Stripe session. Please open your order and retry."); return;}
  try{ const d=await apiFetch<{verified:boolean;message?:string;order?:{id?:string}}>("/api/payments/verify",{method:"POST",body:{sessionId}});
   if(d.verified){setState("ok"); setMsg("Payment verified! Your order is confirmed — the seller can now ship it.");}
   else {setState("pending"); setMsg(d.message||"Payment not confirmed yet. Checking again shortly…");} }
  catch(e:any){ if(String(e?.message||"").toLowerCase().includes("unauthorized")||String(e?.message||"").toLowerCase().includes("sign in")){setState("signedout"); setMsg("Please sign in with the same account to verify payment. Your session was not cleared.");}
   else {setState("error"); setMsg((e instanceof Error?e.message:"Verification failed")+" — safe to retry, you will not be charged twice by retrying verification.");} }
 };
 useEffect(()=>{ if(tried.current)return; tried.current=true;
  // Wait briefly for session restore after Stripe redirect (never clear tokens)
  const t=setTimeout(()=>{ verify(); },600); return ()=>clearTimeout(t); },[]); // eslint-disable-line
 return <main className="flex flex-1 items-center justify-center px-4 py-20"><div className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-lg">
  {state==="loading"&&<><Loader2 className="mx-auto size-10 animate-spin text-primary"/><h1 className="mt-4 font-display text-2xl font-bold">Verifying payment…</h1><p className="mt-2 text-sm text-muted-foreground">{msg}</p></>}
  {state==="ok"&&<><CheckCircle2 className="mx-auto size-12 text-green-600"/><h1 className="mt-4 font-display text-2xl font-bold text-green-700">Payment successful!</h1><p className="mt-2 text-sm text-muted-foreground">{msg}</p><div className="mt-6 flex justify-center gap-2"><Link href="/dashboard/user/orders" className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">View My Orders</Link><Link href="/browse" className="rounded-lg border px-4 py-2">Continue Shopping</Link></div></>}
  {state==="pending"&&<><Loader2 className="mx-auto size-10 animate-spin text-amber-600"/><h1 className="mt-4 font-display text-2xl font-bold">Payment pending</h1><p className="mt-2 text-sm text-muted-foreground">{msg}</p><button onClick={()=>{setState("loading"); verify();}} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground"><RotateCcw className="size-4"/>Check Again</button></>}
  {(state==="error"||state==="signedout")&&<><XCircle className="mx-auto size-12 text-destructive"/><h1 className="mt-4 font-display text-2xl font-bold">Verification needed</h1><p className="mt-2 text-sm text-muted-foreground">{msg}</p><div className="mt-6 flex flex-wrap justify-center gap-2">{state==="signedout"?<button onClick={async()=>{await authClient.signIn.email({email:"",password:""}).catch(()=>{}); router.push(`/sign-in?redirect=${encodeURIComponent(`/payment-success?session_id=${sessionId||""}&orderId=${orderId||""}`)}`);}} className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">Sign In to Verify</button>:<button onClick={verify} className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">Retry Verification</button>}<Link href="/dashboard/user/orders" className="rounded-lg border px-4 py-2">My Orders</Link></div></>}
 </div></main>;
}
export default function Page(){return <Suspense fallback={<main className="flex flex-1 items-center justify-center py-20"><Loader2 className="size-8 animate-spin"/></main>}><Inner/></Suspense>;}
