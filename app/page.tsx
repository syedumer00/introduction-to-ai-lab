import Lab from "@/components/Lab";
export default function Home() { return <Lab fallback={!process.env.OPENAI_API_KEY} />; }

