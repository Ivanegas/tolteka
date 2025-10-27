import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import hotelBackground from "@/assets/hotel-background.jpg";

// Importa logos o imágenes de cada plataforma
import netflixLogo from "@/assets/img/plataformas/netflix.png";
import streamtvLogo from "@/assets/img/plataformas/tv.png";
import youtubeLogo from "@/assets/img/plataformas/youtube.png";
import vixLogo from "@/assets/img/plataformas/vix.png";

type Service = {
  name: string;
  key: "netflix" | "streamtv" | "youtube" | "vix";
  image: string;
  route?: string;
  description?: string;
};

const services: Service[] = [
  { name: "Netflix", key: "netflix", image: netflixLogo, description: "Películas y series" },
  { name: "Stream TV", key: "streamtv", image: streamtvLogo, route: "/app/stream-tv", description: "Canales en vivo" },
  { name: "YouTube", key: "youtube", image: youtubeLogo, description: "Videos y música" },
  { name: "Vix", key: "vix", image: vixLogo, description: "Series y novelas" },
];

// URLs/IDs de las aplicaciones por plataforma
const APP_URIS = {
  tizen: {
    netflix: "11101200001",
    youtube: "11101200003",
    vix: "tv.vix.app"
  },
  webos: {
    netflix: "intent:#Intent;action=android.intent.action.VIEW;package=com.netflix.ninja;scheme=netflix;end",
    youtube: "youtube.leanback.v4",
    vix: "tv.vix.app"
  },
  androidtv: {
    netflix: "intent:#Intent;action=android.intent.action.VIEW;package=com.netflix.ninja;scheme=netflix;end",
    youtube: "com.google.android.youtube.tv",
    vix: "com.vix.tv"
  }
};

export default function MoviePage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(0);
  const [cols, setCols] = useState(4);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const serviceRefs = useRef<HTMLDivElement[]>([]);

  // === Detección de plataforma ===
  const isTizen = () => typeof (window as any).tizen !== "undefined";
  const isWebOS = () => typeof (window as any).webOS !== "undefined" || typeof (window as any).webOSSystem !== "undefined";
  const isAndroidTV = () => {
    const ua = navigator.userAgent.toLowerCase();
    return /android/.test(ua) && (/bravia|shield|android tv|aft|leanback/.test(ua));
  };

  // === Función para abrir la aplicación ===
  const launchApp = (appId: string, platform: keyof typeof APP_URIS) => {
    if (platform === "tizen") {
      try {
        (window as any).tizen.application.launch(appId, () => { }, (err: any) => console.warn(`Tizen launch error for ${appId}`, err));
      } catch (e) {
        console.warn(`Tizen launch failed for ${appId}`, e);
      }
    } else if (platform === "webos") {
      try {
        (window as any).webOS.service.request("luna://com.webos.applicationManager", {
          method: "launch",
          parameters: { id: appId },
          onFailure: (err: any) => console.warn(`webOS launch error for ${appId}`, err)
        });
      } catch (e) {
        console.warn(`webOS launch failed for ${appId}`, e);
      }
    } else if (platform === "androidtv") {
      try {
        const intentUri = `intent://open#Intent;component=${appId};end`;
        const a = document.createElement("a");
        a.href = intentUri;
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (e) {
        console.warn(`AndroidTV intent failed for ${appId}`, e);
      }
    }
  };

  // === Función para abrir el servicio, ahora con lógica para Smart TV ===
  function openService(s: Service) {
    if (s.route) {
      navigate(s.route, { state: { service: s } });
      return;
    }

    // Lógica para abrir apps de Smart TV
    if (isTizen() && APP_URIS.tizen[s.key as keyof typeof APP_URIS.tizen]) {
      launchApp(APP_URIS.tizen[s.key as keyof typeof APP_URIS.tizen], "tizen");
    } else if (isWebOS() && APP_URIS.webos[s.key as keyof typeof APP_URIS.webos]) {
      launchApp(APP_URIS.webos[s.key as keyof typeof APP_URIS.webos], "webos");
    } else if (isAndroidTV() && APP_URIS.androidtv[s.key as keyof typeof APP_URIS.androidtv]) {
      launchApp(APP_URIS.androidtv[s.key as keyof typeof APP_URIS.androidtv], "androidtv");
    } else {
      // Fallback para otros navegadores (si es necesario)
      const fallbackUrl = `https://${s.key}.com`;
      window.open(fallbackUrl, "_blank");
    }
  }

  // autoscroll tarjeta activa
  useEffect(() => {
    const el = serviceRefs.current[selected];
    if (el) el.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [selected]);

  // medir # columnas actuales del grid (por si cambias estilos luego)
  useEffect(() => {
    const measure = () => {
      if (!gridRef.current) return;
      const style = getComputedStyle(gridRef.current);
      const tpl = style.getPropertyValue("grid-template-columns");
      const count = tpl ? tpl.trim().split(/\s+/).length : 1;
      setCols(Math.max(1, count));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (gridRef.current) ro.observe(gridRef.current);
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
    };
  }, []);

  // navegación con control remoto (wrap en ←/→ y ↑/↓)
  useEffect(() => {
    const len = services.length;
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
        case "Backspace":
          navigate("/");
          break;
        case "ArrowLeft":
          e.preventDefault();
          setSelected((p) => (p - 1 + len) % len);
          break;
        case "ArrowRight":
          e.preventDefault();
          setSelected((p) => (p + 1) % len);
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelected((p) => (p - cols + len) % len);
          break;
        case "ArrowDown":
          e.preventDefault();
          setSelected((p) => (p + cols) % len);
          break;
        case "Enter":
          e.preventDefault();
          openService(services[selected]);
          break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate, selected, cols]);

  return (
    <div
      className="min-h-screen relative overflow-hidden bg-background"
      style={{
        backgroundImage: `url(${hotelBackground})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="absolute inset-0 bg-gradient-overlay" />

      <div className="relative z-10 min-h-screen p-8">
        <header className="flex items-center justify-between gap-4 mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-foreground">Entretenimiento</h1>

          <div className="w-32" />
        </header>

        <main className="lg:col-span-3">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Elige un servicio</h2>

          <div
            ref={gridRef}
            className="grid grid-cols-4 gap-6 max-h-[60vh] overflow-auto pr-1"
            role="listbox"
            aria-label="Servicios de streaming"
            aria-activedescendant={`service-${selected}`}
          >
            {services.map((s, i) => (
              <Card
                key={s.key}
                ref={(el) => { if (el) serviceRefs.current[i] = el; }}
                id={`service-${i}`}
                role="option"
                aria-selected={selected === i}
                tabIndex={-1}
                className={`p-6 cursor-pointer transition-smooth bg-glass backdrop-blur-md border-glass-border hover:shadow-glow outline-none focus:ring-2 focus:ring-primary/40 ${selected === i ? "shadow-glow border-primary/30 bg-primary/15" : ""
                  }`}
                onMouseEnter={() => setSelected(i)}
                onClick={() => openService(s)}
              >
                <div className="aspect-video bg-muted/60 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                  <img src={s.image} alt={s.name} className="object-contain w-full h-full" />
                </div>
                <h3 className={`text-lg font-semibold mb-1 ${selected === i ? "text-primary" : "text-foreground"}`}>
                  {s.name}
                </h3>
                {s.description && (
                  <p className="text-sm text-foreground/70">{s.description}</p>
                )}
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}