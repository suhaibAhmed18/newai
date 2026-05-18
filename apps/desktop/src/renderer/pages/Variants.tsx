import { useState } from "react";
import VariantA from "../components/variants/VariantA";
import VariantB from "../components/variants/VariantB";
import VariantC from "../components/variants/VariantC";

const variants = [
  { key: "A", label: "Claude-classic", node: <VariantA /> },
  { key: "B", label: "Terminal", node: <VariantB /> },
  { key: "C", label: "Glassy premium", node: <VariantC /> },
];

export default function Variants() {
  const [pick, setPick] = useState("A");
  const current = variants.find((v) => v.key === pick)!;
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-border bg-background px-4 py-2">
        <div className="text-sm font-medium">UI Variant Preview</div>
        <div className="flex gap-1">
          {variants.map((v) => (
            <button
              key={v.key}
              onClick={() => setPick(v.key)}
              className={
                "rounded-md px-3 py-1.5 text-xs font-medium " +
                (pick === v.key ? "bg-primary text-primary-foreground" : "bg-accent")
              }
            >
              {v.key}. {v.label}
            </button>
          ))}
        </div>
      </header>
      <div className="flex-1 overflow-hidden">{current.node}</div>
    </div>
  );
}
