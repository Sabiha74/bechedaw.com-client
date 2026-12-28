"use client";
import Link from "next/link"; import {useRouter,useSearchParams} from "next/navigation"; import {Suspense,useState} from "react"; import {authClient} from "@/lib/auth-client"; import {inputCls,labelCls} from "@/components/dashboard/shared";
const OAUTH:{[k:string]:string}={access_denied:"Google sign-in was cancelled. Please try again.",state_mismatch:"Google sign-in expired. Please try again.",unable_to_get_user_info:"We could not read your Google profile. Please try email sign-in instead.",email_not_found:"Your Google account did not share an email address. Please try email sign-in instead.",account_already_linked_to_different_user:"That Google account is already linked to a different Bechedaw account. Please sign in with email."};
function Form(){
 const router=useRouter(); const sp=useSearchParams(); const redirect=sp.get("redirect");
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [loading,setLoading]=useState(false); const [error,setError]=useState(""); const [dismissed,setDismissed]=useState(false);
 const code=sp.get("error"); const oauth=!dismissed&&code?(OAUTH[code]||"Google sign-in could not be completed. Please try again."):"";
 const go=redirect&&redirect.startsWith("/")?redirect:"/dashboard";
 const submit=async(e:React.FormEvent)=>{ e.preventDefault(); setDismissed(true); setError(""); setLoading(true);
  try{ const {error}=await authClient.signIn.email({email,password}); if(error)setError(error.message||"Sign in failed"); else {router.push(go); router.refresh();} }
  catch{ setError("Something went wrong. Please try again."); } finally{setLoading(false);} };
 const google=async()=>{ setDismissed(true); try{ const {error}=await authClient.signIn.social({provider:"google",callbackURL:`${window.location.origin}/dashboard`}); if(error)setError(error.message||"Could not start Google sign-in."); }catch{ setError("Unable to reach the authentication server. Please make sure the backend is running."); } };
 return <main className="flex flex-1 items-center justify-center px-4 py-12"><div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-lg">
  <div className="mb-6 text-center"><Link href="/" className="font-display text-3xl font-bold text-primary">Bechedaw.com</Link><h1 className="mt-4 text-2xl font-bold">Welcome back</h1><p className="text-sm text-muted-foreground">Sign in to your marketplace account</p></div>
  <button type="button" onClick={google} className="w-full rounded-lg border px-4 py-3 font-medium hover:bg-muted">Continue with Google</button>
  <div className="my-4 flex items-center gap-3"><div className="h-px flex-1 bg-border"/><span className="text-xs text-muted-foreground">OR</span><div className="h-px flex-1 bg-border"/></div>
  <form onSubmit={submit} className="space-y-4">
   <div><label className={labelCls}>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="Enter your email" className={inputCls}/></div>
   <div><label className={labelCls}>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Enter your password" className={inputCls}/></div>
   {(error||oauth)&&<p className="text-sm text-destructive">{error||oauth}</p>}
   <button disabled={loading} className="w-full rounded-lg bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-60">{loading?"Signing in…":"Sign In"}</button>
  </form>
  <p className="mt-6 text-center text-sm text-muted-foreground">New to Bechedaw? <Link href="/sign-up" className="font-semibold text-primary">Create account</Link></p>
 </div></main>;
}
export default function Page(){return <Suspense fallback={<main className="flex flex-1 items-center justify-center py-20"/>}><Form/></Suspense>;}
