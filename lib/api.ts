export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
export interface SessionUser { id:string; name:string; email:string; image?:string|null; profileImage?:string|null; phone?:string|null; address?:string|null; role:"user"|"seller"|"admin"; sellerStatus?:"none"|"pending"|"approved"|"rejected"; businessName?:string|null; businessDescription?:string|null; isBanned?:boolean; isBlocked?:boolean; wishlist?:string[]; }
export interface Category { _id:string; id?:string; name:string; description?:string; image?:string|null; isActive?:boolean; listingCount?:number }
export interface SellerInfo { id:string; name:string; email?:string; businessName?:string|null; image?:string|null }
export interface Listing { _id:string; id?:string; title:string; description:string; price:number; condition:"new"|"like-new"|"used"|"refurbished"; location:string; images:string[]; status:string; isFeatured?:boolean; views?:number; categoryId:string; sellerId?:string; category?:Category|null; seller?:SellerInfo|null; createdAt:string }
export interface Order { _id:string; id?:string; buyerId:string; sellerId:string; listingId:string; amount:number; currency?:string; status:string; paymentStatus:string; shippingAddress?:string; stripeSessionId?:string|null; createdAt:string; listing?:Listing|null; buyer?:SellerInfo|null; seller?:SellerInfo|null }
export interface Review { _id:string; id?:string; orderId:string; reviewerId:string; sellerId:string; listingId:string; rating:number; comment?:string; createdAt:string }
export interface NotificationItem { _id:string; id?:string; userId:string; title:string; message:string; type?:string; isRead?:boolean; link?:string; createdAt:string }
export interface SellerApplication { _id:string; id?:string; userId:string; businessName:string; businessDescription?:string; nidOrDocument?:string; status:string; reviewedBy?:string|null; reviewedAt?:string|null; createdAt:string; user?:SessionUser|null }
let cachedToken:{token:string;expiresAt:number}|null=null;
export async function getJwtToken():Promise<string|null>{
 if(cachedToken&&cachedToken.expiresAt>Date.now()+30000) return cachedToken.token;
 try{ const res=await fetch(`${API_URL}/api/auth/token`,{credentials:"include"}); if(!res.ok)return null; const data=await res.json(); if(!data?.token)return null;
  let expiresAt=Date.now()+5*60*1000; try{const p=JSON.parse(atob(data.token.split(".")[1])); if(p.exp)expiresAt=p.exp*1000;}catch{}
  cachedToken={token:data.token,expiresAt}; return data.token; }catch{return null;}
}
export function clearJwtToken(){cachedToken=null;}
interface ApiOptions{method?:string;body?:unknown;formData?:FormData;auth?:boolean}
export async function apiFetch<T=unknown>(path:string,options:ApiOptions={}):Promise<T>{
 const {method="GET",body,formData,auth=true}=options;
 const doFetch=async(token:string|null)=>{ const headers:Record<string,string>={}; if(token)headers.Authorization=`Bearer ${token}`; if(body!==undefined)headers["Content-Type"]="application/json";
  return fetch(`${API_URL}${path}`,{method,headers,credentials:"include",cache:"no-store",body:formData??(body!==undefined?JSON.stringify(body):undefined)}); };
 let token=auth?await getJwtToken():null; let res=await doFetch(token);
 if(res.status===401&&auth){ clearJwtToken(); token=await getJwtToken(); if(token)res=await doFetch(token); }
 const data=await res.json().catch(()=>null); if(!res.ok)throw new Error(data?.message||`Request failed (${res.status})`); return data as T;
}
export function publicFetch<T=unknown>(path:string):Promise<T>{return apiFetch<T>(path,{auth:false});}
export async function uploadImage(file:File):Promise<string>{ const f=new FormData(); f.append("image",file); const d=await apiFetch<{url:string}>("/api/upload/image",{method:"POST",formData:f}); return d.url; }
export function formatDate(v?:string|null):string{ if(!v)return "—"; const d=new Date(v); return isNaN(d.getTime())?String(v):d.toLocaleDateString(); }
export function formatMoney(v:number):string{ return `৳${Number(v||0).toLocaleString("en-IN")}`; }
