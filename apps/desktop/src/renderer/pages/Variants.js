import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import VariantA from "../components/variants/VariantA";
import VariantB from "../components/variants/VariantB";
import VariantC from "../components/variants/VariantC";
const variants = [
    { key: "A", label: "Claude-classic", node: _jsx(VariantA, {}) },
    { key: "B", label: "Terminal", node: _jsx(VariantB, {}) },
    { key: "C", label: "Glassy premium", node: _jsx(VariantC, {}) },
];
export default function Variants() {
    const [pick, setPick] = useState("A");
    const current = variants.find((v) => v.key === pick);
    return (_jsxs("div", { className: "flex h-full flex-col", children: [_jsxs("header", { className: "flex items-center justify-between border-b border-border bg-background px-4 py-2", children: [_jsx("div", { className: "text-sm font-medium", children: "UI Variant Preview" }), _jsx("div", { className: "flex gap-1", children: variants.map((v) => (_jsxs("button", { onClick: () => setPick(v.key), className: "rounded-md px-3 py-1.5 text-xs font-medium " +
                                (pick === v.key ? "bg-primary text-primary-foreground" : "bg-accent"), children: [v.key, ". ", v.label] }, v.key))) })] }), _jsx("div", { className: "flex-1 overflow-hidden", children: current.node })] }));
}
