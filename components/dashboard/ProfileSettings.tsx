"use client";
import {useEffect,useState} from "react"; import {toast} from "sonner"; import {apiFetch,type SessionUser} from "@/lib/api"; import {useMe} from "@/lib/useMe"; import {inputCls,labelCls,ImageUpload} from "./shared";
export default function ProfileSettings({sellerMode=false}:{sellerMode?:boolean}){
 const {user,refresh}=useMe(); const [f,setF]=useState({name:"",image:"",phone:"",address:"",businessName:"",businessDescription:""}); const [busy,setBusy]=useState(false);
 useEffect(()=>{ if(user) setF({name:user.name||"",image:user.image||"",phone:user.phone||"",address:user.address||"",businessName:user.businessName||"",businessDescription:user.businessDescription||""}); },[user]);
 if(!user)return null;
 const save=async(e:React.FormEvent)=>{ e.preventDefault(); setBusy(true); try{ await apiFetch("/api/me/profile",{method:"PATCH",body:f}); toast.success("Profile updated"); await refresh(); }catch(err){toast.error(err instanceof Error?err.message:"Failed");} finally{setBusy(false);} };
 return <form onSubmit={save} className="space-y-4 rounded-2xl border bg-card p-5">
  <ImageUpload label="Profile image" initial={f.image} onChange={u=>setF({...f,image:u})}/>
  <div><label className={labelCls}>Name</label><input value={f.name} onChange={e=>setF({...f,name:e.target.value})} className={inputCls}/></div>
  <div><label className={labelCls}>Phone</label><input value={f.phone} onChange={e=>setF({...f,phone:e.target.value})} placeholder="+880…" className={inputCls}/></div>
  <div><label className={labelCls}>Address</label><input value={f.address} onChange={e=>setF({...f,address:e.target.value})} placeholder="City / area" className={inputCls}/></div>
  {(sellerMode||user.role==="seller")&&<><div><label className={labelCls}>Business name</label><input value={f.businessName} onChange={e=>setF({...f,businessName:e.target.value})} className={inputCls}/></div>
  <div><label className={labelCls}>Business description</label><textarea rows={3} value={f.businessDescription} onChange={e=>setF({...f,businessDescription:e.target.value})} className={inputCls}/></div></>}
  <p className="text-xs text-muted-foreground">Role: <strong className="capitalize">{user.role}</strong>{user.role==="seller"?` · seller status: ${user.sellerStatus}`:""} · {user.email}</p>
  <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60">{busy?"Saving…":"Save Profile"}</button>
 </form>;
}
export function NotificationsPanel(){
 const [items,setItems]=useState<any[]>([]); // eslint-disable-line @typescript-eslint/no-explicit-any
 useEffect(()=>{ apiFetch<{notifications:any[]}>("/api/notifications").then(d=>setItems(d.notifications||[])).catch(()=>{}); },[]); // eslint-disable-line
 const readAll=async()=>{ await apiFetch("/api/notifications/all/read",{method:"PATCH"}).catch(()=>{}); setItems(items.map(i=>({...i,isRead:true}))); };
 return <div className="space-y-2">{items.length?<><button onClick={readAll} className="text-sm font-medium text-primary">Mark all read</button>{items.map(n=><div key={n._id} className={`rounded-xl border p-3 ${n.isRead?"bg-card":"bg-primary/5 border-primary/30"}`}><p className="font-semibold text-sm">{n.title}</p><p className="text-sm text-muted-foreground">{n.message}</p><p className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString()}</p></div>)}</>:<p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No notifications yet.</p>}</div>;
}
