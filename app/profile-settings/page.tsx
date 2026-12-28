"use client"; import RoleGuard from "@/components/auth/RoleGuard"; import ProfileSettings from "@/components/dashboard/ProfileSettings";
export default function Page(){ return <RoleGuard><main className="mx-auto w-full max-w-2xl px-4 py-10"><h1 className="font-display mb-5 text-3xl font-bold">Profile Settings</h1><ProfileSettings/></main></RoleGuard>; }
