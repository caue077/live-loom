import { NextResponse } from "next/server";
import { start, stop, status, clip, setAspect } from "@/lib/live";
import { validateAspect } from "@/lib/aspect-ratio.cjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(_req:Request,{params}:{params:Promise<{action:string}>}){const {action}=await params;return action==="status"?NextResponse.json(status()):NextResponse.json({error:"Não encontrado"},{status:404})}
export async function POST(req:Request,{params}:{params:Promise<{action:string}>}){try{const {action}=await params;const body=await req.json();if(action==="start")return NextResponse.json(await start(String(body.url||""),validateAspect(body.aspect||"16:9")));if(action==="aspect")return NextResponse.json(setAspect(body.aspect));if(action==="stop")return NextResponse.json(stop());if(action==="clip"){const seconds=Number(body.seconds);if(![30,45,60,90].includes(seconds))throw Error("Duração inválida.");return NextResponse.json(await clip(seconds,validateAspect(body.aspect||"16:9")))}return NextResponse.json({error:"Não encontrado"},{status:404})}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Erro inesperado"},{status:400})}}
