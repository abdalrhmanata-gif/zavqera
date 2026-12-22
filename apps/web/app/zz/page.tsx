import { headers } from "next/headers";
export default async function P() { await headers(); throw new Error("x"); }
