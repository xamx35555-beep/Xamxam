import { Link } from "wouter";
import { ShoppingCart, Check, FileText, Star, Download, Eye } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";

interface Document {
  id: number;
  title: string;
  description: string;
  subject: string;
  level: string;
  categoryName?: string | null;
  price: number;
  previewUrl?: string | null;
  isFeatured: boolean;
  pageCount?: number | null;
  downloadCount: number;
}

interface DocumentCardProps {
  doc: Document;
}

const LEVEL_COLORS: Record<string, string> = {
  "CM1": "bg-yellow-100 text-yellow-800",
  "CM2": "bg-yellow-200 text-yellow-900",
  "6ème": "bg-cyan-100 text-cyan-800",
  "5ème": "bg-cyan-200 text-cyan-900",
  "4ème": "bg-sky-100 text-sky-800",
  "3ème": "bg-sky-200 text-sky-900",
  "Seconde": "bg-indigo-100 text-indigo-800",
  "Première": "bg-indigo-200 text-indigo-900",
  "Terminale": "bg-blue-100 text-blue-800",
  "BAC L": "bg-violet-100 text-violet-800",
  "BAC S1": "bg-blue-200 text-blue-900",
  "BAC S2": "bg-emerald-100 text-emerald-800",
  "BAC S3": "bg-teal-100 text-teal-800",
  "BAC G": "bg-orange-100 text-orange-800",
  "BAC T": "bg-amber-100 text-amber-800",
  "CFEE": "bg-lime-100 text-lime-800",
  "BFEM": "bg-rose-100 text-rose-800",
  "BTS": "bg-purple-100 text-purple-800",
  "DUT": "bg-purple-200 text-purple-900",
  "Licence L1": "bg-green-100 text-green-800",
  "Licence L2": "bg-green-200 text-green-900",
  "Licence L3": "bg-green-300 text-green-900",
  "Licence": "bg-green-100 text-green-800",
  "Master M1": "bg-orange-100 text-orange-800",
  "Master M2": "bg-orange-200 text-orange-900",
  "Master": "bg-orange-100 text-orange-800",
  "Doctorat": "bg-red-100 text-red-800",
  "Concours 6ème": "bg-fuchsia-100 text-fuchsia-800",
  "Concours 2nde": "bg-fuchsia-200 text-fuchsia-900",
  "Concours ENA": "bg-pink-100 text-pink-800",
  "Concours Police": "bg-slate-100 text-slate-800",
  "Concours Gendarmerie": "bg-slate-200 text-slate-900",
  "Concours Douanes": "bg-zinc-100 text-zinc-800",
  "Concours Santé": "bg-rose-100 text-rose-800",
  "Concours Enseignement": "bg-pink-200 text-pink-900",
  "Concours Armée": "bg-stone-100 text-stone-800",
};

function formatDownloads(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(".0", "") + "k";
  return String(n);
}

export function DocumentCard({ doc }: DocumentCardProps) {
  const { addItem, isInCart } = useCart();
  const inCart = isInCart(doc.id);

  const formatPrice = (price: number) =>
    price.toLocaleString("fr-FR") + " FCFA";

  const levelColor = LEVEL_COLORS[doc.level] ?? "bg-gray-100 text-gray-700";
  const isHot = doc.downloadCount >= 50 || doc.isFeatured;

  return (
    <div
      className="bg-card border border-card-border rounded-xl overflow-hidden flex flex-col group transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 relative"
      data-testid={`card-document-${doc.id}`}
    >
      {/* Thumbnail */}
      <div className="h-36 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center relative overflow-hidden">
        {doc.previewUrl ? (
          <img
            src={doc.previewUrl}
            alt={doc.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <FileText className="w-12 h-12 text-primary/40" />
        )}

        {/* Badges top-left */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {doc.isFeatured && (
            <span className="bg-secondary text-secondary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
              <Star className="w-2.5 h-2.5" /> Populaire
            </span>
          )}
          {!doc.isFeatured && doc.downloadCount >= 100 && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              🔥 Très demandé
            </span>
          )}
        </div>

        {/* Download count overlay */}
        {doc.downloadCount > 0 && (
          <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full flex items-center gap-1">
            <Download className="w-2.5 h-2.5" />
            {formatDownloads(doc.downloadCount)}
          </div>
        )}

        {/* Hover overlay — aperçu */}
        <Link href={`/documents/${doc.id}`}>
          <div className="absolute inset-0 bg-primary/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-white text-xs font-semibold flex items-center gap-1.5">
              <Eye className="w-4 h-4" /> Voir le document
            </span>
          </div>
        </Link>
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${levelColor}`}>
            {doc.level}
          </span>
          {doc.categoryName && (
            <span className="text-xs text-muted-foreground">{doc.categoryName}</span>
          )}
        </div>

        <Link href={`/documents/${doc.id}`}>
          <h3 className="font-semibold text-sm leading-snug line-clamp-2 hover:text-primary transition-colors cursor-pointer">
            {doc.title}
          </h3>
        </Link>

        <p className="text-xs text-muted-foreground line-clamp-2 flex-1">
          {doc.description}
        </p>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{doc.subject}</span>
          {doc.pageCount && <span>{doc.pageCount} pages</span>}
        </div>

        <div className="flex items-center justify-between mt-1 pt-3 border-t border-border">
          <span className="font-bold text-primary text-base" data-testid={`text-price-${doc.id}`}>
            {formatPrice(doc.price)}
          </span>
          <Button
            size="sm"
            variant={inCart ? "outline" : "default"}
            className="gap-1.5 text-xs"
            onClick={() =>
              addItem({
                id: doc.id,
                title: doc.title,
                subject: doc.subject,
                level: doc.level,
                price: doc.price,
              })
            }
            disabled={inCart}
            data-testid={`button-add-cart-${doc.id}`}
          >
            {inCart ? (
              <><Check className="w-3.5 h-3.5" /> Ajouté</>
            ) : (
              <><ShoppingCart className="w-3.5 h-3.5" /> Ajouter</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
