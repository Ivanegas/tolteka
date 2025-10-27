import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Percent, CalendarCheck, Utensils, BedDouble, Phone, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import hotelBackground from "@/assets/hotel-background.jpg";

// Imágenes (mantén tus rutas)
import promoSpaImg from "@/assets/img/promociones/promo-spa.jpg";
import promoCenaImgAvif from "@/assets/img/promociones/promo-cena.avif"; // AVIF // <-- agrega un JPG/PNG de respaldo
import promoLateImg from "@/assets/img/promociones/promo-late.jpg";
import promoTourImg from "@/assets/img/promociones/promo-tour.jpg";

type Promo = {
  title: string;
  subtitle?: string;
  image: string;
  badge?: string;
  price?: string;
  details: string;
  validUntil?: string;
  action?: "call" | "navigate" | "none";
  route?: string;
  phone?: string;
};

type PromoCategory = {
  name: string;
  icon: React.ComponentType<any>;
  promos: Promo[];
};

const promoCategories: PromoCategory[] = [
  {
    name: "Promocion 1",
    icon: BedDouble,
    promos: [
      {
        title: "Cafeteria",
        subtitle: "Promocion de Cafe",
        image: promoLateImg,
        badge: "-15%",
        price: "$5",
        details: "Lorem Ipsum is simply dummy text of the printing and typesetting industry..",
        validUntil: "30 Sep 2025",
      },
      {
        title: "Late Check-out",
        subtitle: "Hasta las 3:00 PM",
        image: promoLateImg,
        badge: "Incluido",
        details: "Extiende tu salida sin costo adicional al reservar 2+ noches.",
        validUntil: "15 Oct 2025",
      },
    ],
  },
  {
    name: "Promocion 2",
    icon: Utensils,
    promos: [
      {
        title: "Cena Romántica",
        subtitle: "Menú 3 tiempos + vino",
        image: promoCenaImgAvif, // usa JPG por defecto (fallback)
        badge: "2x1",
        price: "$69",
        details: "Velas, música en vivo y mesa en terraza (cupos limitados).",
        validUntil: "25 Sep 2025",
      },
      {
        title: "Brunch Dominical",
        subtitle: "11:00–14:00",
        image: promoCenaImgAvif, // idem
        price: "$29",
        details: "Estaciones frías y calientes, bebidas incluidas.",
        validUntil: "Todos los domingos",
      },
    ],
  },
  {
    name: "Promocion 3",
    icon: Percent,
    promos: [
      {
        title: "Spa Day Pass",
        subtitle: "Sauna + masajes 30’",
        image: promoSpaImg,
        badge: "-20%",
        price: "$49",
        details: "Acceso a hidroterapia y relajación. Reserva previa requerida.",
        validUntil: "30 Sep 2025",
        action: "call",
        phone: "9",
      },
      {
        title: "Masaje Parejas",
        subtitle: "60 minutos",
        image: promoSpaImg,
        price: "$89",
        details: "Aceites aromáticos y té de cortesía al finalizar.",
        validUntil: "30 Nov 2025",
        action: "call",
        phone: "9",
      },
    ],
  },
  {
    name: "Promocion 4",
    icon: CalendarCheck,
    promos: [
      {
        title: "Tour Ciudad Histórica",
        subtitle: "3 horas",
        image: promoTourImg,
        price: "$39",
        details: "Guía bilingüe, traslados desde el hotel.",
        validUntil: "Sábados y domingos",
      },
      {
        title: "Atardecer en Mirador",
        subtitle: "Copa de cortesía",
        image: promoTourImg,
        badge: "Nuevo",
        details: "Salidas 17:00. Regreso 19:30.",
        validUntil: "Vigente",
      },
    ],
  },
];

export default function HotelPromosPage() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [selectedPromo, setSelectedPromo] = useState(0);

  const catRefs = useRef<HTMLDivElement[]>([]);
  const promoRefs = useRef<HTMLDivElement[]>([]);

  const promos = useMemo(() => promoCategories[selectedCategory].promos, [selectedCategory]);

  useEffect(() => {
    setSelectedPromo((p) => Math.min(Math.max(0, p), Math.max(0, promos.length - 1)));
  }, [promos.length]);

  useEffect(() => {
    catRefs.current[selectedCategory]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [selectedCategory]);
  useEffect(() => {
    promoRefs.current[selectedPromo]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [selectedPromo]);

  function openPromo(p: Promo) {
    if (p.action === "call" && p.phone) {
      // BUG FIX: faltaban las comillas/backticks
      window.location.href = `tel:${p.phone}`;
      return;
    }
    if (p.action === "navigate" && p.route) {
      navigate(p.route, { state: { promo: p, category: promoCategories[selectedCategory].name } });
      return;
    }
  }

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
        case "Backspace":
          navigate("/");
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedCategory((c) => (c - 1 + promoCategories.length) % promoCategories.length);
          setSelectedPromo(0);
          break;
        case "ArrowDown":
          e.preventDefault();
          setSelectedCategory((c) => (c + 1) % promoCategories.length);
          setSelectedPromo(0);
          break;
        case "ArrowLeft":
          e.preventDefault();
          setSelectedPromo((p) => (promos.length ? (p - 1 + promos.length) % promos.length : 0));
          break;
        case "ArrowRight":
          e.preventDefault();
          setSelectedPromo((p) => (promos.length ? (p + 1) % promos.length : 0));
          break;
        case "Home":
          e.preventDefault();
          setSelectedPromo(0);
          break;
        case "End":
          e.preventDefault();
          setSelectedPromo(Math.max(0, promos.length - 1));
          break;
        case "Enter":
          e.preventDefault();
          const p = promos[selectedPromo];
          if (p) openPromo(p);
          break;
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [navigate, promos, selectedPromo, selectedCategory]);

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
        {/* Header */}
        {/* <header className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-foreground">Promociones del Hotel</h1>
          <div className="w-32" />
        </header> */}

        {/* Content */}
        {/* Cambiamos lg:grid-cols-3 -> md:grid-cols-3 para que se active más pronto en TV */}
        <main className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Categorías */}
          <aside className="md:col-span-1">
            <h2 className="text-2xl font-semibold text-foreground mb-6">Categorías</h2>
            <div
              role="listbox"
              aria-label="Categorías"
              aria-activedescendant={`cat-${selectedCategory}`}
              className="space-y-4 pr-1 overflow-visible"
            >
              {promoCategories.map((cat, i) => {
                const Icon = cat.icon;
                const active = selectedCategory === i;
                return (
                  <Card
                    key={cat.name}
                    id={`cat-${i}`}
                    ref={(el) => { if (el) catRefs.current[i] = el; }}
                    role="option"
                    aria-selected={active}
                    tabIndex={-1}
                    className={`p-6 cursor-pointer transition-smooth bg-glass backdrop-blur-md border-glass-border hover:shadow-glow outline-none focus:ring-2 focus:ring-primary/40 ${active ? "shadow-glow border-primary/30 bg-primary/15" : ""
                      }`}
                    onClick={() => { setSelectedCategory(i); setSelectedPromo(0); }}
                  >
                    <div className="flex items-center gap-4">
                      <Icon className={`w-8 h-8 ${active ? "text-primary" : "text-foreground/80"}`} />
                      <span className={`text-lg font-medium ${active ? "text-primary" : "text-foreground"}`}>{cat.name}</span>
                    </div>
                  </Card>
                );
              })}
            </div>
          </aside>

          {/* Promos */}
          <section className="md:col-span-2">
            <h2 className="text-2xl font-semibold text-foreground mb-6">{promoCategories[selectedCategory].name}</h2>

            <div
              role="listbox"
              aria-label="Promociones"
              aria-activedescendant={`promo-${selectedPromo}`}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[60vh] overflow-auto pr-1"
            >
              {promos.map((p, i) => {
                const active = selectedPromo === i;
                return (
                  <Card
                    key={p.title}
                    id={`promo-${i}`}
                    ref={(el) => { if (el) promoRefs.current[i] = el; }}
                    role="option"
                    aria-selected={active}
                    tabIndex={-1}
                    className={`p-0 cursor-pointer transition-smooth bg-glass backdrop-blur-md border-glass-border hover:shadow-glow overflow-hidden outline-none focus:ring-2 focus:ring-primary/40 ${active ? "shadow-glow border-primary/30 bg-primary/10" : ""
                      }`}
                    onMouseEnter={() => setSelectedPromo(i)}
                    onClick={() => openPromo(p)}
                  >
                    {/* Fallback AVIF */}
                    <div className="aspect-video w-full overflow-hidden">
                      {p.image === promoCenaImgAvif ? (
                        <picture>
                          <source srcSet={promoCenaImgAvif} type="image/avif" />
                          <img src={promoCenaImgAvif} alt={p.title} className="w-full h-full object-cover" />
                        </picture>
                      ) : (
                        <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className={`text-lg font-semibold ${active ? "text-primary" : "text-foreground"}`}>{p.title}</h3>
                        {p.badge && (
                          <span className="text-xs px-2 py-1 rounded-full bg-primary/20 text-primary border border-primary/30">{p.badge}</span>
                        )}
                      </div>
                      {p.subtitle && <p className="text-sm text-foreground/70 mb-1">{p.subtitle}</p>}
                      <div className="flex items-center gap-3 text-sm text-foreground/70">
                        {p.price && <span className="font-medium text-foreground">{p.price}</span>}
                        {p.validUntil && (
                          <span className="inline-flex items-center gap-1"><CalendarCheck className="w-4 h-4" /> {p.validUntil}</span>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Promo Destacada / CTA */}
          </section>
        </main>
      </div>
    </div>
  );
}
