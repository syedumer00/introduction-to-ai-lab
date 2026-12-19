import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "AI Fieldnotes — Introduction to AI", description: "An interactive university AI lab: explore prompting, structured outputs, and tool calling." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }

