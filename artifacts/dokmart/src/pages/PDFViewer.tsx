import { useRoute, useSearch, Link } from "wouter";
import { ArrowLeft, Download, AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function PDFViewer() {
  const [, params] = useRoute("/order/:orderId/view/:fileId");
  const searchStr = useSearch();
  const urlParams = new URLSearchParams(searchStr);

  const orderId = parseInt(params?.orderId ?? "0", 10);
  const fileId = parseInt(params?.fileId ?? "0", 10);
  const email = urlParams.get("email") ?? "";
  const fileName = urlParams.get("name") ?? "Document";

  const [iframeError, setIframeError] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  if (!orderId || !fileId || !email) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Lien invalide</h2>
          <p className="text-muted-foreground text-sm mb-4">Paramètres manquants. Retournez au suivi de commande.</p>
          <Link href="/">
            <Button variant="outline">Accueil</Button>
          </Link>
        </div>
      </div>
    );
  }

  const viewUrl = `/api/orders/${orderId}/view-file/${fileId}?email=${encodeURIComponent(email)}`;
  const downloadUrl = `${viewUrl}&download=1`;
  const backUrl = `/order/${orderId}?email=${encodeURIComponent(email)}`;

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      {/* Toolbar */}
      <div className="sticky top-0 z-10 bg-card border-b border-border flex items-center gap-3 px-4 py-2.5 shadow-sm">
        <Link href={backUrl}>
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Retour
          </button>
        </Link>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{decodeURIComponent(fileName)}</p>
        </div>
        <a href={downloadUrl} download>
          <Button size="sm" variant="outline" className="gap-1.5 text-xs flex-shrink-0">
            <Download className="w-3.5 h-3.5" />
            Télécharger
          </Button>
        </a>
      </div>

      {/* PDF Viewer */}
      <div className="flex-1 relative bg-zinc-800">
        {!iframeLoaded && !iframeError && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white/60">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
              <p className="text-sm">Chargement du document...</p>
            </div>
          </div>
        )}
        {iframeError ? (
          <div className="absolute inset-0 flex items-center justify-center px-4">
            <div className="bg-card rounded-xl p-6 text-center max-w-sm shadow-lg">
              <AlertTriangle className="w-10 h-10 text-yellow-500 mx-auto mb-3" />
              <h3 className="font-bold mb-1">Impossible d'afficher le document</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Votre navigateur ne peut pas afficher ce PDF directement. Téléchargez-le pour le lire.
              </p>
              <a href={downloadUrl} download>
                <Button className="gap-2 w-full">
                  <Download className="w-4 h-4" /> Télécharger le PDF
                </Button>
              </a>
            </div>
          </div>
        ) : (
          <iframe
            src={viewUrl}
            className="w-full h-full border-0"
            style={{ minHeight: "calc(100vh - 53px)" }}
            title={decodeURIComponent(fileName)}
            onLoad={() => setIframeLoaded(true)}
            onError={() => setIframeError(true)}
          />
        )}
      </div>
    </div>
  );
}
