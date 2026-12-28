"use client";
import {toast} from "sonner"; import {apiFetch,uploadImage,formatMoney} from "@/lib/api"; import {useState} from "react";
export const inputCls="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 ring-primary/30";
export const labelCls="mb-1 block text-sm font-medium";
export function StatCard({label,value,sub}:{label:string;value:React.ReactNode;sub?:string}){return <div className="rounded-2xl border bg-card p-4 shadow-sm"><p className="text-sm text-muted-foreground">{label}</p><p className="font-display mt-1 text-2xl font-bold">{value}</p>{sub&&<p className="mt-1 text-xs text-muted-foreground">{sub}</p>}</div>;}
export function Empty({text}:{text:string}){return <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">{text}</div>;}
export function Badge({children}:{children:React.ReactNode}){return <span className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs font-medium capitalize">{children}</span>;}
export async function act(fn:()=>Promise<unknown>,ok:string){ try{await fn(); toast.success(ok); return true;}catch(e){toast.error(e instanceof Error?e.message:"Failed"); return false;} }
export function ImageUpload({label,onChange,initial}:{label:string;onChange:(url:string)=>void;initial?:string}){
 const [url,setUrl]=useState(initial||""); const [busy,setBusy]=useState(false);
 const handle=async(f:File)=>{ setBusy(true); try{ const u=await uploadImage(f); setUrl(u); onChange(u); toast.success("Image uploaded"); }catch(e){ toast.error(e instanceof Error?e.message:"Upload failed — paste an image URL instead"); } finally{setBusy(false);} };
 return <div><label className={labelCls}>{label}</label>{url&&
 <img src={url} alt="" className="mb-2 h-32 w-full rounded-xl object-cover"/>}
 <input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0]; if(f)handle(f);}} className="text-sm"/><p className="my-1 text-xs text-muted-foreground">or paste URL {busy?"· uploading…":""}</p>
 <input value={url} onChange={e=>{setUrl(e.target.value); onChange(e.target.value);}} placeholder="https://…" className={inputCls}/></div>;
}
export {formatMoney};
export async function patchOrder(id:string,status:string){ return apiFetch(`/api/orders/${id}/status`,{method:"PATCH",body:{status}}); }
