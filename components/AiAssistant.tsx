"use client";
import {useState} from "react"; import Link from "next/link"; import {MessageCircle,X,Send,Loader2,Sparkles} from "lucide-react"; import {apiFetch,type Listing} from "@/lib/api"; import {formatMoney} from "@/lib/api";
interface Msg{role:"user"|"ai";text:string;listings?:Listing[]}
export default function AiAssistant(){
 const [open,setOpen]=useState(false); const [input,setInput]=useState(""); const [busy,setBusy]=useState(false);
 const [msgs,setMsgs]=useState<Msg[]>([{role:"ai",text:"Assalamu alaikum! I'm Bechedaw Assistant. Tell me what you need — e.g. “I need a used iPhone under 30,000 BDT in Dhaka” — and I'll find real listings."}]);
 const send=async(e?:React.FormEvent)=>{ e?.preventDefault(); const text=input.trim(); if(!text||busy)return; setInput(""); setMsgs(m=>[...m,{role:"user",text}]); setBusy(true);
  try{ const d=await apiFetch<{answer:string;listings:Listing[]}>("/api/ai/chat",{method:"POST",body:{message:text},auth:false}); setMsgs(m=>[...m,{role:"ai",text:d.answer,listings:d.listings}]); }
  catch{ setMsgs(m=>[...m,{role:"ai",text:"Sorry, I couldn't reach the assistant right now. Please browse listings directly."}]); } finally{setBusy(false);} };
 return <>
  <button onClick={()=>setOpen(v=>!v)} className="fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:opacity-90" aria-label="Bechedaw Assistant">{open?<X className="size-6"/>:<MessageCircle className="size-6"/>}</button>
  {open&&<div className="fixed bottom-24 right-5 z-50 flex h-[520px] max-h-[75vh] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl">
   <div className="flex items-center gap-2 bg-primary px-4 py-3 text-primary-foreground"><Sparkles className="size-5"/><div><p className="font-bold leading-tight">Bechedaw Assistant</p><p className="text-xs opacity-80">Real listings · No invented prices</p></div></div>
   <div className="flex-1 space-y-3 overflow-y-auto p-3">{msgs.map((m,i)=><div key={i} className={m.role==="user"?"ml-8 rounded-2xl rounded-br-sm bg-primary p-3 text-sm text-primary-foreground":"mr-4 rounded-2xl rounded-bl-sm bg-muted p-3 text-sm"}>
    <p className="whitespace-pre-wrap">{m.text}</p>
    {m.listings && m.listings.length > 0 && (
       <div className="mt-2 space-y-2">
         {m.listings.slice(0,4).map((l) => (
           <Link key={l.id||l._id} href={`/listings/${l.id||l._id}`} onClick={()=>setOpen(false)} className="flex gap-2 rounded-xl bg-background p-2 hover:ring-1 ring-primary">
             {l.images?.[0] ? <img src={l.images[0]} alt="" className="size-12 rounded-lg object-cover" /> : null}
             <div className="min-w-0"><p className="truncate text-xs font-semibold">{l.title}</p><p className="text-xs font-bold text-primary">{formatMoney(l.price)} · {l.condition} · {l.location}</p></div>
           </Link>
         ))}
       </div>
     )}
   </div>)}{busy&&<div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin"/>Searching real listings…</div>}</div>
   <div className="flex flex-wrap gap-1 px-3 pb-1">{["Used iPhone under 30000 BDT in Dhaka","Sofa like-new","How do I sell?"].map(s=><button key={s} onClick={()=>setInput(s)} className="rounded-full border px-2 py-1 text-xs hover:bg-muted">{s}</button>)}</div>
   <form onSubmit={send} className="flex gap-2 border-t p-3"><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Describe what you need…" className="w-full rounded-lg border px-3 py-2 text-sm outline-none"/><button disabled={busy} className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground disabled:opacity-50"><Send className="size-4"/></button></form>
  </div>}</>;
}
