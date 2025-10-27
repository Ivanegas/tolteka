import { useState, useEffect } from "react";
import { ArrowLeft, UtensilsCrossed, Clock, Phone, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import hotelBackground from "@/assets/hotel-background.jpg";
import wifiQr from "@/assets/qr/wifiQr.jpg"; // <-- Imagen del QR o conexión WiFi

const menuCategories = [
  {
    name: "Room Service",
    icon: UtensilsCrossed,
    items: [
      { name: "Desayuno Continental", price: "€25", time: "30-45 min", description: "Croissants, café, jugos naturales" },
      { name: "Hamburguesa Gourmet", price: "€18", time: "20-30 min", description: "Carne Angus, papas fritas, ensalada" },
    ]
  },
  {
    name: "Servicios de Hotel",
    icon: Phone,
    items: [
      { name: "Servicio de Lavandería", price: "€15", time: "24h", description: "Recogida y entrega en habitación" },
      { name: "Spa & Wellness", price: "€80", time: "60-90 min", description: "Masaje relajante y acceso a sauna" },
    ]
  },
  {
    name: "Facilidades",
    icon: Wifi,
    items: [
      {
        name: "Internet WiFi Premium",
        price: "Gratis",
        time: "24/7",
        description: "Conexión de alta velocidad — escanea la imagen para disfrutar de la mejor conexión.",
        image: wifiQr // <-- Imagen añadida aquí
      }
    ]
  }
];

export default function MenuPage() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [selectedItem, setSelectedItem] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
        case "Backspace":
          navigate("/");
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedCategory(prev => Math.max(0, prev - 1));
          setSelectedItem(0);
          break;
        case "ArrowDown":
          e.preventDefault();
          setSelectedCategory(prev => Math.min(menuCategories.length - 1, prev + 1));
          setSelectedItem(0);
          break;
        case "ArrowLeft":
          e.preventDefault();
          setSelectedItem(prev => Math.max(0, prev - 1));
          break;
        case "ArrowRight":
          e.preventDefault();
          setSelectedItem(prev => Math.min(menuCategories[selectedCategory].items.length - 1, prev + 1));
          break;
        case "Enter":
          e.preventDefault();
          console.log(`Ordering: ${menuCategories[selectedCategory].items[selectedItem].name}`);
          break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate, selectedCategory, selectedItem]);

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
      {/* overlay más oscuro para TV */}
      <div className="absolute inset-0 bg-black/30" />

      <div className="relative z-10 min-h-screen p-6 md:p-8">

        {/* Content: barra fija + contenido */}
        <main className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-6 md:gap-8">
          {/* Categorías */}
          <aside>
            <h2 className="text-2xl font-semibold text-foreground mb-4 md:mb-6">Categorías</h2>
            <div className="space-y-4 h-[calc(100vh-220px)] overflow-y-auto pr-1">
              {menuCategories.map((category, index) => {
                const Icon = category.icon;
                const active = selectedCategory === index;
                return (
                  <Card
                    key={category.name}
                    className={`p-6 cursor-pointer transition-smooth bg-glass/85 backdrop-blur-md border-glass-border hover:shadow-glow ${active ? "shadow-glow border-primary/30 bg-primary/15" : ""
                      }`}
                    onClick={() => { setSelectedCategory(index); setSelectedItem(0); }}
                  >
                    <div className="flex items-center gap-4">
                      <Icon className={`w-7 h-7 ${active ? "text-primary" : "text-foreground/80"}`} />
                      <span className={`text-lg font-medium ${active ? "text-primary" : "text-foreground"}`}>
                        {category.name}
                      </span>
                    </div>
                  </Card>
                );
              })}
            </div>
          </aside>

          {/* Items */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4 md:mb-6">
              {menuCategories[selectedCategory].name}
            </h2>

            {/* Altura fija + scroll propio del panel */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 h-[calc(70vh-260px)] overflow-y-auto pr-1">
              {menuCategories[selectedCategory].items.map((item, index) => {
                const active = selectedItem === index;
                return (
                  <Card
                    key={item.name}
                    className={`p-6 cursor-pointer transition-smooth bg-glass/90 backdrop-blur-md border-glass-border hover:shadow-glow ${active ? "shadow-glow border-primary/30 bg-primary/10" : ""
                      }`}
                    onClick={() => setSelectedItem(index)}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <h3 className={`text-xl font-semibold mb-2 ${active ? "text-primary" : "text-foreground"}`}>
                          {item.name}
                        </h3>
                        <p className="text-foreground/70 mb-3">{item.description}</p>

                        {/* Imagen WiFi pequeña */}
                        {item.image && (
                          <div className="flex flex-col items-center justify-center mt-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-20 h-auto rounded-lg shadow-md border border-foreground/10"
                              loading="lazy"
                            />
                            <p className="text-xs text-foreground/60 mt-2">
                              Escanea el código para conectarte al WiFi.
                            </p>
                          </div>
                        )}

                        <div className="flex items-center gap-4 text-sm text-foreground/60 mt-3">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{item.time}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right whitespace-nowrap">
                        <span className={`text-2xl font-bold ${active ? "text-primary" : "text-accent"}`}>
                          {item.price}
                        </span>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
