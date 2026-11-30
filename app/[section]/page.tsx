import ClipApp from "@/components/clip-app";
import { notFound } from "next/navigation";
const sections = ["dashboard", "videos", "cuts", "ao-vivo", "atividade", "biblioteca", "musicas", "marca", "plano", "settings", "ajuda"];
export default async function Page({ params }: { params: Promise<{section: string}> }) { const { section } = await params; if (!sections.includes(section)) notFound(); return <ClipApp section={section} />; }
