import { NextResponse } from "next/server";
import { estimatePrice } from "../../../lib/valuation";
export async function POST(req: Request){ try{ const body=await req.json(); const price=estimatePrice(body); return NextResponse.json(price); } catch(e:any){ return NextResponse.json({error:e?.message||"Bad request"},{status:400}); } }