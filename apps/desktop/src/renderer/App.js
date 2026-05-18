import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import Chat from "./pages/Chat";
import Variants from "./pages/Variants";
function getRoute() {
    return window.location.hash.replace(/^#\/?/, "") || "chat";
}
export default function App() {
    const [route, setRoute] = useState(getRoute());
    useEffect(() => {
        const onHash = () => setRoute(getRoute());
        window.addEventListener("hashchange", onHash);
        return () => window.removeEventListener("hashchange", onHash);
    }, []);
    if (route === "variants")
        return _jsx(Variants, {});
    return _jsx(Chat, {});
}
