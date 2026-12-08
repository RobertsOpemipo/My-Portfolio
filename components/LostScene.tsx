"use client";
import dynamic from "next/dynamic";
const LostCanvas = dynamic(() => import("./three/Scenes").then((m) => m.LostCanvas), { ssr: false });
export function LostScene() { return <LostCanvas />; }
