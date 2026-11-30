import { readFile } from "node:fs/promises";
import path from "node:path";
export const runtime="nodejs";
export async function GET(_req:Request,{params}:{params:Promise<{file:string}>}){const {file}=await params;if(!/^[a-f0-9-]+\.mp4$/.test(file))return new Response("Não encontrado",{status:404});try{const data=await readFile(path.join(process.cwd(),"data","clips",file));return new Response(data,{headers:{"Content-Type":"video/mp4","Cache-Control":"no-store"}})}catch{return new Response("Não encontrado",{status:404})}}
