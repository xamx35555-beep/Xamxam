import { Link, useLocation } from "wouter";
import { ShoppingCart, BookOpen, Menu, X, Package } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { count } = useCart();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Accueil" },
    { href: "/catalog", label: "Catalogue" },
    { href: "/levels", label: "Niveaux" },
    { href: "/order/0", label: "Mes commandes" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-xl text-primary leading-none" style={{ fontFamily: "var(--app-font-serif)" }}>
                XamXam
              </span>
              <span className="hidden sm:block text-[10px] text-muted-foreground leading-none tracking-wide">
                Savoir en Wolof
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  location === link.href || (link.href === "/order/0" && location.startsWith("/order"))
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link href="/order/0" className="hidden sm:block md:hidden">
              <Button variant="outline" size="sm" className="gap-2">
                <Package className="w-4 h-4" />
                <span>Commandes</span>
              </Button>
            </Link>

            <Link href="/cart" data-testid="link-cart">
              <Button variant="outline" size="sm" className="relative gap-2">
                <ShoppingCart className="w-4 h-4" />
                <span className="hidden sm:inline">Panier</span>
                {count > 0 && (
                  <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {count}
                  </span>
                )}
              </Button>
            </Link>
            <button
              className="md:hidden p-2"
              onClick={() => setOpen(!open)}
              data-testid="button-mobile-menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden border-t border-border py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-2 py-2.5 text-sm font-medium rounded-md hover:bg-muted transition-colors ${
                  location === link.href || (link.href === "/order/0" && location.startsWith("/order"))
                    ? "text-primary bg-primary/5"
                    : ""
                }`}
                onClick={() => setOpen(false)}
              >
                {link.href === "/order/0" && <Package className="w-4 h-4" />}
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
