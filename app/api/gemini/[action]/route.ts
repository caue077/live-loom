import { NextResponse } from "next/server";
import { analyzeLive, geminiStatus } from "@/lib/gemini";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(_req:Request,{params}:{params:Promise<{action:string}>}){const {action}=await params;return action==="status"?NextResponse.json(geminiStatus()):NextResponse.json({error:"Não encontrado"},{status:404})}
export async function POST(_req:Request,{params}:{params:Promise<{action:string}>}){const {action}=await params;if(action!=="analyze")return NextResponse.json({error:"Não encontrado"},{status:404});try{return NextResponse.json(await analyzeLive())}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Falha ao analisar o vídeo"},{status:400})}}
