"use client";
import { useEffect, useState } from "react";
import { api } from "@/components/api";

type Brand = {
  name: string;
  industry: string;
  city: string;
  audience: string;
  tone: string;
  offerings: string;
  languages: string;
  website?: string;
  instagram?: string;
  notes?: string;
};

const EMPTY: Brand = {
  name: "",
  industry: "",
  city: "",
  audience: "",
  tone: "Friendly, local, a little witty",
  offerings: "",
  languages: "English, Hinglish",
  website: "",
  instagram: "",
  notes: "",
};

const fields: { key: keyof Brand; label: string; placeholder: string; long?: boolean }[] = [
  { key: "name", label: "Business name", placeholder: "Sharma Sweets" },
  { key: "industry", label: "Industry", placeholder: "Sweet shop & bakery" },
  { key: "city", label: "City / area", placeholder: "Lajpat Nagar, Delhi" },
  { key: "audience", label: "Who are your customers?", placeholder: "Families, office-goers, festive gift buyers", long: true },
  { key: "offerings", label: "What do you sell?", placeholder: "Kaju katli, custom cakes, corporate Diwali hampers", long: true },
  { key: "tone", label: "Brand tone", placeholder: "Warm, traditional, a bit playful" },
  { key: "languages", label: "Languages", placeholder: "English, Hindi, Hinglish" },
  { key: "website", label: "Website (optional)", placeholder: "https://" },
  { key: "instagram", label: "Instagram handle (optional)", placeholder: "@sharmasweets" },
  { key: "notes", label: "Anything else the AI should know", placeholder: "Open 9am-10pm, free delivery over ₹999, never mention competitors", long: true },
];

export default function BrandPage() {
  const [brand, setBrand] = useState<Brand>(EMPTY);
  const [status, setStatus] = useState("");

  useEffect(() => {
    api<{ brand: Brand | null }>("/api/brand").then((d) => d.brand && setBrand({ ...EMPTY, ...d.brand }));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Saving…");
    try {
      await api("/api/brand", brand);
      setStatus("Saved. Every post and reply now uses this profile.");
    } catch (err) {
      setStatus((err as Error).message);
    }
  }

  return (
    <form onSubmit={save} className="max-w-2xl space-y-5">
      <header>
        <h1 className="text-2xl font-black">Brand profile</h1>
        <p className="text-sm text-black/60">The AI reads this before writing anything for you.</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={f.long ? "sm:col-span-2" : ""}>
            <label className="label">{f.label}</label>
            {f.long ? (
              <textarea
                className="field min-h-20"
                placeholder={f.placeholder}
                value={brand[f.key] ?? ""}
                onChange={(e) => setBrand({ ...brand, [f.key]: e.target.value })}
              />
            ) : (
              <input
                className="field"
                placeholder={f.placeholder}
                value={brand[f.key] ?? ""}
                onChange={(e) => setBrand({ ...brand, [f.key]: e.target.value })}
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button className="btn">Save profile</button>
        <span className="text-sm text-black/60">{status}</span>
      </div>
    </form>
  );
}
