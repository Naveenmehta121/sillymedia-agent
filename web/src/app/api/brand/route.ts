import { z } from "zod";
import { getBrand, saveBrand } from "@/lib/store";

const BrandInput = z.object({
  name: z.string().min(1),
  industry: z.string().min(1),
  city: z.string().default(""),
  audience: z.string().default(""),
  tone: z.string().default(""),
  offerings: z.string().default(""),
  languages: z.string().default("English"),
  website: z.string().optional(),
  instagram: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET() {
  return Response.json({ brand: await getBrand() });
}

export async function POST(req: Request) {
  const parsed = BrandInput.safeParse(await req.json());
  if (!parsed.success) {
    return Response.json({ error: "Business name and industry are required." }, { status: 400 });
  }
  return Response.json({ brand: await saveBrand(parsed.data) });
}
