import { Link } from "wouter";
import { ArrowRight, BookOpen, ShieldCheck, Download, Users, TrendingUp, GraduationCap, School, Trophy, Building2, Star, Quote, Zap, Clock } from "lucide-react";
import { useListFeaturedDocuments, useListCategories, useListLevels } from "@workspace/api-client-react";
import { DocumentCard } from "@/components/DocumentCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

const CYCLE_CONFIG: Record<string, { color: string; bg: string; border: string; text: string; icon: React.ElementType; order: number }> = {
  "Primaire":   { color: "from-emerald-500 to-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", icon: BookOpen,      order: 1 },
  "Collège":    { color: "from-blue-500 to-blue-600",       bg: "bg-blue-50",    border: "border-blue-200",    text: "text-blue-700",    icon: School,         order: 2 },
  "Lycée":      { color: "from-violet-500 to-violet-600",   bg: "bg-violet-50",  border: "border-violet-200",  text: "text-violet-700",  icon: GraduationCap,  order: 3 },
  "Supérieur":  { color: "from-orange-500 to-orange-600",   bg: "bg-orange-50",  border: "border-orange-200",  text: "text-orange-700",  icon: Building2,      order: 4 },
  "Concours":   { color: "from-rose-500 to-rose-600",       bg: "bg-rose-50",    border: "border-rose-200",    text: "text-rose-700",    icon: Trophy,         order: 5 },
};
const DEFAULT_CYCLE = { color: "from-gray-500 to-gray-600", bg: "bg-gray-50", border: "border-gray-200", text: "text-gray-700", icon: BookOpen, order: 99 };

const TESTIMONIALS = [
  {
    name: "Fatou Diallo",
    level: "Terminale S2 — Lycée Lamine Guèye",
    avatar: "FD",
    color: "bg-emerald-500",
    text: "Grâce aux annales de maths XamXam, j'ai eu 16/20 au BAC. Les corrigés sont clairs et bien expliqués. Je recommande à tous mes camarades !",
    stars: 5,
  },
  {
    name: "Moussa Sow",
    level: "Licence L2 Économie — UCAD",
    avatar: "MS",
    color: "bg-blue-500",
    text: "J'ai trouvé tous les examens de ma fac avec les corrigés. Les prix sont très abordables et le paiement Wave est rapide. Super service !",
    stars: 5,
  },
  {
    name: "Aminata Ndiaye",
    level: "3ème — Dakar",
    avatar: "AN",
    color: "bg-violet-500",
    text: "Mon fils a utilisé XamXam pour préparer le BFEM. Il a eu une mention Bien ! Les fiches de révision sont vraiment très bien faites.",
    stars: 5,
  },
  {
    name: "Ibrahima Fall",
    level: "Concours ENA",
    avatar: "IF",
    color: "bg-rose-500",
    text: "Les annales des concours de la fonction publique sont introuvables ailleurs. XamXam m'a vraiment aidé à décrocher mon poste. Merci !",
    stars: 5,
  },
  {
    name: "Aissatou Bâ",
    level: "BTS Comptabilité — Thiès",
    avatar: "AB",
    color: "bg-orange-500",
    text: "Excellent catalogue ! J'ai commandé 5 documents d'un coup, tout était disponible immédiatement après validation. Service sérieux.",
    stars: 5,
  },
  {
    name: "Omar Dieng",
    level: "CM2 — Saint-Louis",
    avatar: "OD",
    color: "bg-teal-500",
    text: "Mon enfant prépare le CFEE avec les exercices XamXam. Les sujets sont conformes au programme officiel sénégalais. Très satisfait.",
    stars: 5,
  },
];

function PromoBanner() {
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  return (
    <div className="bg-secondary text-secondary-foreground py-2.5 px-4 text-center text-sm font-semibold flex items-center justify-center gap-2 relative">
      <Zap className="w-4 h-4 flex-shrink-0" />
      <span>
        🎓 Prépare ton BAC 2025 — Tous les annales corrigés disponibles !{" "}
        <Link href="/catalog?level=BAC+S2">
          <span className="underline cursor-pointer ml-1">Voir les documents →</span>
        </Link>
      </span>
      <button
        className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-foreground/70 hover:text-secondary-foreground text-lg leading-none"
        onClick={() => setClosed(true)}
        aria-label="Fermer"
      >
        ×
      </button>
    </div>
  );
}

function TestimonialCard({ t }: { t: typeof TESTIMONIALS[0] }) {
  return (
    <div className="bg-card border border-card-border rounded-2xl p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-1">
        {Array.from({ length: t.stars }).map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />
        ))}
      </div>
      <div className="relative">
        <Quote className="w-6 h-6 text-primary/15 absolute -top-1 -left-1" />
        <p className="text-sm text-foreground/80 leading-relaxed pl-4">{t.text}</p>
      </div>
      <div className="flex items-center gap-3 mt-auto pt-2 border-t border-border">
        <div className={`w-9 h-9 rounded-full ${t.color} text-white text-xs font-bold flex items-center justify-center flex-shrink-0`}>
          {t.avatar}
        </div>
        <div>
          <p className="text-sm font-semibold">{t.name}</p>
          <p className="text-xs text-muted-foreground">{t.level}</p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { data: featured, isLoading: loadingFeatured } = useListFeaturedDocuments();
  const { data: categories, isLoading: loadingCats } = useListCategories();
  const { data: levels, isLoading: loadingLevels } = useListLevels();

  const stats = [
    { icon: BookOpen, value: "500+", label: "Documents" },
    { icon: Users, value: "8 000+", label: "Étudiants" },
    { icon: Download, value: "25 000+", label: "Téléchargements" },
    { icon: TrendingUp, value: "95%", label: "Taux de réussite" },
  ];

  const steps = [
    { step: "01", title: "Choisissez", desc: "Parcourez notre catalogue et ajoutez les documents à votre panier.", icon: BookOpen },
    { step: "02", title: "Payez", desc: "Envoyez le montant par Wave, Orange Money ou Free Money.", icon: Clock },
    { step: "03", title: "Envoyez la preuve", desc: "Uploadez la capture d'écran de votre paiement.", icon: Download },
    { step: "04", title: "Téléchargez", desc: "Une fois validé, téléchargez vos documents en PDF.", icon: ShieldCheck },
  ];

  const heroLevels = (levels ?? []).slice(0, 8);

  const cycleGroups = (levels ?? []).reduce<Record<string, typeof levels>>((acc, lv) => {
    const g = lv.group ?? "Autres";
    if (!acc[g]) acc[g] = [];
    acc[g]!.push(lv);
    return acc;
  }, {});
  const sortedCycles = Object.entries(cycleGroups).sort(([a], [b]) => {
    const oa = CYCLE_CONFIG[a]?.order ?? 99;
    const ob = CYCLE_CONFIG[b]?.order ?? 99;
    return oa - ob;
  });

  return (
    <div>
      {/* Promo Banner */}
      <PromoBanner />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary to-primary/80 text-white">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-secondary via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28 relative">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/15 text-white/90 text-xs font-semibold px-3 py-1.5 rounded-full mb-5">
              <Star className="w-3.5 h-3.5 fill-secondary text-secondary" />
              Noté 5/5 par plus de 2 000 étudiants sénégalais
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-5" style={{ fontFamily: "var(--app-font-serif)" }}>
              Réussis ton{" "}
              <span className="text-secondary">programme sénégalais</span>{" "}
              du CM2 au Supérieur
            </h1>
            <p className="text-lg text-white/80 mb-6 leading-relaxed">
              Annales officielles, fiches de révision, exercices corrigés — tous les documents du programme sénégalais.
            </p>
            {heroLevels.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {loadingLevels
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <span key={i} className="bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full animate-pulse w-16 h-7 inline-block" />
                    ))
                  : heroLevels.map((lv) => (
                      <Link key={lv.id} href={`/catalog?level=${encodeURIComponent(lv.slug)}`}>
                        <span className="bg-white/15 hover:bg-white/25 text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer">
                          {lv.name}
                        </span>
                      </Link>
                    ))}
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <Link href="/catalog">
                <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold gap-2" data-testid="button-explore-catalog">
                  Explorer le catalogue
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/order/0">
                <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 gap-2">
                  Mes commandes
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-foreground text-background py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <s.icon className="w-6 h-6 mx-auto mb-2 opacity-60" />
                <div className="text-3xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>{s.value}</div>
                <div className="text-sm opacity-60 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-sm text-primary font-semibold uppercase tracking-wider mb-1">Par matière</p>
            <h2 className="text-3xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Catégories</h2>
          </div>
          <Link href="/catalog" className="text-sm text-primary hover:underline flex items-center gap-1">
            Voir tout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {loadingCats
            ? Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))
            : categories?.map((cat) => (
                <Link key={cat.id} href={`/catalog?category=${cat.slug}`}>
                  <div className="bg-card border border-card-border rounded-xl p-4 text-center hover:border-primary hover:shadow-md transition-all cursor-pointer group" data-testid={`card-category-${cat.id}`}>
                    <div className="w-10 h-10 bg-primary/10 rounded-lg mx-auto mb-2 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <BookOpen className="w-5 h-5 text-primary" />
                    </div>
                    <div className="font-semibold text-sm leading-tight">{cat.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{cat.documentCount} doc{cat.documentCount !== 1 ? "s" : ""}</div>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* Cycles */}
      {(loadingLevels || sortedCycles.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-sm text-primary font-semibold uppercase tracking-wider mb-1">Par cycle</p>
              <h2 className="text-3xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Niveaux scolaires</h2>
            </div>
            <Link href="/levels" className="text-sm text-primary hover:underline flex items-center gap-1">
              Voir tous <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {loadingLevels
              ? Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-32 rounded-2xl" />
                ))
              : sortedCycles.map(([groupName, groupLevels]) => {
                  const cfg = CYCLE_CONFIG[groupName] ?? DEFAULT_CYCLE;
                  const CycleIcon = cfg.icon;
                  const totalDocs = groupLevels!.reduce((s, l) => s + l.documentCount, 0);
                  return (
                    <Link key={groupName} href="/levels">
                      <div className={`group relative overflow-hidden rounded-2xl border ${cfg.border} bg-white hover:shadow-lg transition-all duration-200 cursor-pointer`}>
                        <div className={`absolute inset-0 bg-gradient-to-br ${cfg.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
                        <div className="p-5 flex items-center gap-4">
                          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${cfg.color} flex items-center justify-center shrink-0 shadow-sm`}>
                            <CycleIcon className="w-7 h-7 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-lg leading-tight">{groupName}</h3>
                            <p className={`text-xs font-medium mt-0.5 ${cfg.text}`}>
                              {groupLevels!.length} niveau{groupLevels!.length > 1 ? "x" : ""}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {totalDocs} document{totalDocs !== 1 ? "s" : ""} disponibles
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-1 max-w-[120px] justify-end">
                            {groupLevels!.slice(0, 3).map((lv) => (
                              <span key={lv.id} className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text} whitespace-nowrap`}>
                                {lv.name}
                              </span>
                            ))}
                            {groupLevels!.length > 3 && (
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
                                +{groupLevels!.length - 3}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
          </div>
        </section>
      )}

      {/* Featured Documents */}
      <section className="bg-muted/50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-sm text-primary font-semibold uppercase tracking-wider mb-1">Les plus populaires</p>
              <h2 className="text-3xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Documents vedettes</h2>
            </div>
            <Link href="/catalog" className="text-sm text-primary hover:underline flex items-center gap-1">
              Voir tout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {loadingFeatured
              ? Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-72 rounded-xl" />
                ))
              : (featured ?? []).map((doc) => (
                  <DocumentCard key={doc.id} doc={doc} />
                ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/catalog">
              <Button size="lg" variant="outline" className="gap-2">
                Voir tous les documents <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <p className="text-sm text-primary font-semibold uppercase tracking-wider mb-2">Ils ont réussi grâce à XamXam</p>
          <h2 className="text-3xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Ce que disent nos étudiants</h2>
          <p className="text-muted-foreground mt-2">Plus de 8 000 étudiants font confiance à XamXam chaque année</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <TestimonialCard key={t.name} t={t} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-muted/30 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-sm text-primary font-semibold uppercase tracking-wider mb-2">Simple et rapide</p>
            <h2 className="text-3xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Comment ça marche</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={s.step} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-border z-0" />
                )}
                <div className="relative bg-card border border-card-border rounded-xl p-6 z-10 text-center">
                  <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center font-bold text-sm mb-4 mx-auto">
                    {s.step}
                  </div>
                  <h3 className="font-bold mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary to-primary/90 text-white py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="flex justify-center mb-4">
            <ShieldCheck className="w-12 h-12 text-secondary" />
          </div>
          <h2 className="text-3xl font-bold mb-4" style={{ fontFamily: "var(--app-font-serif)" }}>
            Paiement 100% sécurisé
          </h2>
          <p className="text-white/80 mb-8 text-lg">
            Wave, Orange Money, Free Money — choisissez votre méthode préférée. Chaque paiement est vérifié manuellement pour votre sécurité.
          </p>
          <Link href="/catalog">
            <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold gap-2">
              Commencer maintenant
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background/70 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-5 h-5 text-secondary" />
              <span className="font-bold text-background" style={{ fontFamily: "var(--app-font-serif)" }}>XamXam</span>
            </div>
            <p className="text-sm max-w-xs mb-3">La bibliothèque numérique de l'étudiant sénégalais.</p>
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-secondary text-secondary" />
              ))}
              <span className="text-xs ml-1 text-background/50">8 000+ étudiants</span>
            </div>
          </div>
          <div className="flex gap-10">
            <div>
              <h4 className="text-background font-semibold text-sm mb-3">Navigation</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/" className="hover:text-background">Accueil</Link></li>
                <li><Link href="/catalog" className="hover:text-background">Catalogue</Link></li>
                <li><Link href="/levels" className="hover:text-background">Niveaux</Link></li>
                <li><Link href="/order/0" className="hover:text-background">Mes commandes</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-background font-semibold text-sm mb-3">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="tel:+221770000000" className="hover:text-background">+221 77 000 00 00</a></li>
                <li><a href="mailto:contact@xamxam.sn" className="hover:text-background">contact@xamxam.sn</a></li>
                <li><a href="https://wa.me/221770000000" className="hover:text-background">WhatsApp</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 pt-6 border-t border-background/10 text-xs text-center">
          © {new Date().getFullYear()} XamXam. Tous droits réservés. — La plateforme #1 de documents éducatifs au Sénégal
        </div>
      </footer>
    </div>
  );
}
