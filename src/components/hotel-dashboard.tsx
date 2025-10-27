import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tv, Calendar, UtensilsCrossed, Headphones, Gift } from "lucide-react";
import { NavigationIcon } from "@/components/ui/navigation-icon";
import hotelBackground from "@/assets/hotel-background.jpg";
import hotelBack from "@/assets/fondos/2.jpg";
import hotelLogo from "@/assets/logos/logosNoBackground.png";

interface TimeState {
  time: string;
  date: string;
  greeting: string;
}

// Icono Spotify (SVG)
function SpotifyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-label="Spotify" role="img">
      <path
        fill="currentColor"
        d="M12 1.5C6.21 1.5 1.5 6.21 1.5 12S6.21 22.5 12 22.5 22.5 17.79 22.5 12 17.79 1.5 12 1.5zm5.23 14.9a.94.94 0 0 1-1.3.33c-3.56-2.18-8.05-2.67-13.31-1.47a.94.94 0 1 1-.41-1.83c5.7-1.29 10.64-.72 14.58 1.68.45.28.6.87.34 1.29zm1.74-3.24a1.14 1.14 0 0 1-1.58.4c-4.08-2.51-10.3-3.25-15.13-1.79a1.14 1.14 0 1 1-.67-2.18c5.44-1.67 12.24-.86 16.9 1.98.54.33.71 1.05.48 1.59zm.16-3.39a1.32 1.32 0 0 1-1.83.47C13.23 7.4 7.17 6.96 3.07 8.2a1.32 1.32 0 1 1-.75-2.53c4.6-1.36 11.3-.86 16.1 2.03.62.37.82 1.17.47 1.81z"
      />
    </svg>
  );
}


const services = [
  { icon: Gift, label: "Promociones", id: "iptv" },
  { icon: Tv, label: "Movie", id: "movie" },
  { icon: UtensilsCrossed, label: "Servicios", id: "menu" },
  { icon: SpotifyIcon, label: "Music", id: "music" },
] as const;

type ServiceId = typeof services[number]["id"];

export default function HotelDashboard() {
  const navigate = useNavigate();
  const [timeState, setTimeState] = useState<TimeState>({ time: "", date: "", greeting: "" });
  const [focusedService, setFocusedService] = useState(0);

  // ====== Detectores de plataforma (best-effort) ======
  const isTizen = () => typeof (window as any).tizen !== "undefined";
  const isWebOS = () => typeof (window as any).webOS !== "undefined" || typeof (window as any).webOSSystem !== "undefined";
  const isAndroidTV = () => {
    const ua = navigator.userAgent.toLowerCase();
    return /android/.test(ua) && (/bravia|shield|android tv|aft|leanback/.test(ua));
  };

  // ====== IDs / paquetes de Spotify por plataforma ======
  const APP_IDS = {
    tizen: {
      spotify: "RELLENAR.SPOTIFY.TIZEN.APPID" // Ej: "spotify-tv" (reemplazar por el real)
    },
    webos: {
      spotify: "com.spotify.tv.webos" // Ej: "spotify.webos" (reemplazar por el real)
    },
    androidtv: {
      spotify: "com.spotify.tv.android" // Spotify para Android TV
    }
  } as const;

  // ====== Utilidad para abrir enlaces (app-links/web) ======
  const tryOpen = (url: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ====== Abrir Spotify según plataforma, con fallbacks ======
  const openSpotify = () => {
    // 1) Tizen: lanzar app nativa
    if (isTizen()) {
      try {
        const id = (APP_IDS as any).tizen.spotify;
        if (id && (window as any).tizen?.application?.launch) {
          (window as any).tizen.application.launch(id, () => { }, (err: any) => console.warn("Tizen launch error", err));
          return;
        }
      } catch (e) {
        console.warn("Tizen launch failed", e);
      }
    }

    // 2) webOS: usar applicationManager
    if (isWebOS()) {
      try {
        const id = (APP_IDS as any).webos.spotify;
        const webOS = (window as any).webOS;
        if (id && webOS?.service?.request) {
          webOS.service.request("luna://com.webos.applicationManager", {
            method: "launch",
            parameters: { id },
            onFailure: (err: any) => console.warn("webOS launch error", err)
          });
          return;
        }
      } catch (e) {
        console.warn("webOS launch failed", e);
      }
    }

    // 3) Android TV: intentar intent URI con package (desde WebView/app nativa funciona mejor)
    if (isAndroidTV()) {
      try {
        const pkg = (APP_IDS as any).androidtv.spotify;
        if (pkg) {
          tryOpen(`intent://open#Intent;package=${pkg};end`);
          return;
        }
      } catch (e) {
        console.warn("AndroidTV intent failed", e);
      }
    }

    // 4) Fallbacks: app-links/https que pueden invocar la app
    tryOpen("spotify://");
    tryOpen("https://open.spotify.com/");
  };

  // ====== Hora/fecha y saludo ======
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const time = now.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      const date = now.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      const hour = now.getHours();
      let greeting = "Buenos días";
      if (hour >= 12 && hour < 18) greeting = "Buenas tardes";
      else if (hour >= 18) greeting = "Buenas noches";
      setTimeState({ time, date, greeting });
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // ====== Navegación por teclado ======
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          setFocusedService((prev) => Math.max(0, prev - 1));
          break;
        case "ArrowRight":
          e.preventDefault();
          setFocusedService((prev) => Math.min(services.length - 1, prev + 1));
          break;
        case "Enter":
          e.preventDefault();
          handleServiceClick(services[focusedService].id);
          break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusedService]);

  // ====== Click/Enter en servicio ======
  const handleServiceClick = (serviceId: ServiceId) => {
    switch (serviceId) {
      case "iptv":
        navigate("/iptv");
        break;
      case "movie":
        navigate("/movie");
        break;
      case "menu":
        navigate("/menu");
        break;
      case "music":
        // 👉 Abrir Spotify en Smart TV
        openSpotify();
        break;
      default:
        console.log(`Service ${serviceId} not implemented yet`);
    }
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden bg-background"
      style={{
        backgroundImage: `url(${hotelBack})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-overlay" />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex justify-between items-start p-8">
          {/* Time and Date */}
          <div className="text-left">
            <div className="text-5xl font-bold text-foreground mb-2 font-mono">{timeState.time}</div>
            <div className="text-lg text-foreground/80 capitalize">{timeState.date}</div>
          </div>

          {/* Weather and Language */}
          <div className="text-right">
            <div className="text-2xl font-semibold text-foreground mb-1">23° / 21° C</div>
            <div className="text-sm text-foreground/70">ES | EN</div>
            <div className="text-sm text-foreground/70 mt-1">RM 1</div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center justify-center px-8">
          {/* Hotel Logo */}
          <div className="mb-8 -mt-20"> {/* Se añade '-mt-20' para mover el logo 20 unidades hacia arriba */}
            <img src={hotelLogo} alt="Logo de Mi Hotel" width={"350px"} />
            {/* <p className="text-2xl text-foreground/80">Logo del hotel</p> */}
          </div>

          {/* Welcome Message */}
          <div className="text-center mb-16">
            <h1 className="text-7xl font-bold text-foreground mb-4">{timeState.greeting}</h1>
            <p className="text-2xl text-foreground/80">Le deseamos una agradable estancia</p>
          </div>

          {/* Navigation */}
          <nav className="flex gap-8">
            {services.map((service, index) => (
              <NavigationIcon
                key={service.id}
                icon={service.icon}
                label={service.label}
                focused={focusedService === index}
                onClick={() => {
                  setFocusedService(index);
                  handleServiceClick(service.id);
                }}
              />
            ))}
          </nav>
        </main>
      </div>
    </div>
  );
}
