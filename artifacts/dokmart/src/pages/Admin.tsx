import { useState, useRef } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BarChart3, Package, ShoppingBag, Clock, CheckCircle, Plus, Trash2, BookOpen,
  Tag, Upload, FileText, GraduationCap, X, Files, ChevronRight, Sparkles,
  AlertCircle, ArrowLeft
} from "lucide-react";
import {
  useGetAdminStats, useListAdminOrders, useListDocuments, useListCategories,
  useListLevels, useCreateDocument, useDeleteDocument, useCreateCategory,
  useCreateLevel, useDeleteLevel, useDeleteCategory, useGetDocumentFiles, useAddDocumentFile,
  useDeleteDocumentFile, getGetAdminStatsQueryKey, getListAdminOrdersQueryKey,
  getListDocumentsQueryKey, getListCategoriesQueryKey, getListLevelsQueryKey,
  getGetDocumentFilesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const ADMIN_EMAIL = "maodok595@gmail.com";
const ADMIN_PASSWORD = "782662435";

const DOC_TYPES = [
  { value: "cours", label: "Cours", emoji: "📖" },
  { value: "td", label: "TD", emoji: "✏️" },
  { value: "tp", label: "TP", emoji: "🔬" },
  { value: "examen", label: "Examen", emoji: "📝" },
  { value: "corrige", label: "Corrigé", emoji: "✅" },
  { value: "annales", label: "Annales", emoji: "📚" },
  { value: "fiche", label: "Fiche de révision", emoji: "🗂️" },
  { value: "resume", label: "Résumé", emoji: "📄" },
  { value: "exercices", label: "Exercices", emoji: "🧮" },
  { value: "qcm", label: "QCM", emoji: "☑️" },
  { value: "devoir", label: "Devoir", emoji: "🖊️" },
  { value: "memoire", label: "Mémoire / Rapport", emoji: "🎓" },
];

const SEMESTERS = [
  { value: "s1", label: "Semestre 1 (S1)" },
  { value: "s2", label: "Semestre 2 (S2)" },
  { value: "annuel", label: "Annuel" },
];

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  pending: { label: "En attente", className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  payment_uploaded: { label: "Preuve envoyée", className: "bg-blue-100 text-blue-800 border-blue-200" },
  approved: { label: "Approuvé", className: "bg-green-100 text-green-800 border-green-200" },
  rejected: { label: "Rejeté", className: "bg-red-100 text-red-800 border-red-200" },
};

const docSchema = z.object({
  level: z.string().min(1, "Choisissez un niveau"),
  semester: z.string().optional(),
  subject: z.string().min(2, "La matière est requise"),
  categoryId: z.string().optional(),
  title: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
  docType: z.string().optional(),
  description: z.string().optional(),
  price: z.coerce.number().min(100, "Le prix minimum est 100 FCFA"),
  isFeatured: z.boolean().default(false),
});

const catSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
});

const levelSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  group: z.string().optional(),
  description: z.string().optional(),
  sortOrder: z.coerce.number().default(0),
});

function DocFileManager({ documentId, queryClient, toast }: { documentId: number; queryClient: any; toast: any }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const { data: files, isLoading } = useGetDocumentFiles(documentId, { query: { queryKey: getGetDocumentFilesQueryKey(documentId) } });
  const deleteFile = useDeleteDocumentFile();

  const handleAddFiles = async (selected: File[]) => {
    setUploading(true);
    for (let i = 0; i < selected.length; i++) {
      const file = selected[i];
      setProgress(`Envoi ${i + 1}/${selected.length} : ${file.name}...`);
      try {
        const form = new FormData();
        form.append("file", file);
        const uploadRes = await fetch("/api/storage/upload", { method: "POST", body: form });
        if (!uploadRes.ok) continue;
        const { objectPath, fileSize } = await uploadRes.json() as { objectPath: string; fileSize: number };
        await fetch(`/api/documents/${documentId}/files`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ objectPath, fileName: file.name, fileSize: fileSize ?? file.size, sortOrder: (files?.length ?? 0) + i }),
        });
      } catch { /* skip */ }
    }
    setUploading(false);
    setProgress("");
    queryClient.invalidateQueries({ queryKey: getGetDocumentFilesQueryKey(documentId) });
  };

  const handleDelete = (fileId: number) => {
    if (!confirm("Supprimer ce fichier ?")) return;
    deleteFile.mutate({ id: documentId, fileId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetDocumentFilesQueryKey(documentId) }),
    });
  };

  return (
    <div className="border-t border-border bg-muted/30 px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Fichiers du lot</p>
        <button className="text-xs text-primary hover:underline flex items-center gap-1" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
          <Plus className="w-3 h-3" /> Ajouter
        </button>
        <input ref={fileInputRef} type="file" accept=".pdf,application/pdf" multiple className="hidden"
          onChange={(e) => { const files = Array.from(e.target.files ?? []); if (files.length > 0) handleAddFiles(files); e.target.value = ""; }} />
      </div>
      {isLoading ? <p className="text-xs text-muted-foreground">Chargement...</p>
        : (files ?? []).length === 0 ? <p className="text-xs text-muted-foreground italic">Aucun fichier — cliquez sur Ajouter pour en uploader.</p>
        : (
          <div className="space-y-1">
            {(files ?? []).map((f) => (
              <div key={f.id} className="flex items-center gap-2 text-xs">
                <FileText className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span className="truncate flex-1 font-medium">{f.fileName}</span>
                {f.fileSize && <span className="text-muted-foreground flex-shrink-0">{(f.fileSize / 1024 / 1024).toFixed(1)} MB</span>}
                <a href={`/api${f.objectPath}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex-shrink-0">Voir</a>
                <button className="text-muted-foreground hover:text-destructive flex-shrink-0" onClick={() => handleDelete(f.id)}><X className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>
        )}
      {progress && <p className="text-xs text-primary mt-1.5 animate-pulse">{progress}</p>}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: number | string; color: string }) {
  return (
    <div className="bg-card border border-card-border rounded-xl p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}><Icon className="w-5 h-5" /></div>
      <div className="text-2xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>{value}</div>
      <div className="text-sm text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}

/* ── Formulaire d'ajout de document ─────────────────────────────── */
function AddDocumentForm({
  onClose, onCreate, levels, categories,
}: {
  onClose: () => void;
  onCreate: (data: z.infer<typeof docSchema>, files: File[]) => Promise<void>;
  levels: any[];
  categories: any[];
}) {
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [success, setSuccess] = useState<{ id: number; title: string } | null>(null);
  const multiFileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof docSchema>>({
    resolver: zodResolver(docSchema),
    defaultValues: { level: "", semester: "", subject: "", categoryId: "", title: "", docType: "", description: "", price: 500, isFeatured: false },
  });

  const levelsByGroup = levels.reduce<Record<string, any[]>>((acc, l) => {
    const g = l.group ?? "Autres";
    if (!acc[g]) acc[g] = [];
    acc[g].push(l);
    return acc;
  }, {});

  const handleSubmit = async (data: z.infer<typeof docSchema>) => {
    setUploading(true);
    try {
      await onCreate(data, pendingFiles);
      setSuccess({ id: Date.now(), title: data.title });
      form.reset();
      setPendingFiles([]);
    } catch (err: unknown) {
      const e = err as any;
      const apiMsg: string = e?.data?.error ?? e?.message ?? "";
      console.error("[CreateDoc] erreur:", e);
      const display = apiMsg ? (apiMsg.length <= 150 ? apiMsg : apiMsg.slice(0, 147) + "…") : "Erreur lors de la création";
      toast({ title: display, variant: "destructive" });
    } finally {
      setUploading(false);
      setUploadProgress("");
    }
  };

  if (success) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-5">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--app-font-serif)" }}>Document publié !</h2>
        <p className="text-muted-foreground mb-2">
          <span className="font-semibold text-foreground">"{success.title}"</span> a été ajouté au catalogue.
        </p>
        {uploadProgress && <p className="text-sm text-primary animate-pulse mb-4">{uploadProgress}</p>}
        <div className="flex gap-3 mt-6">
          <Button onClick={() => setSuccess(null)} className="gap-2">
            <Plus className="w-4 h-4" /> Ajouter un autre document
          </Button>
          <Button variant="outline" onClick={onClose}>Retour à la liste</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto p-6 pb-16">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Ajouter un document</h1>
            <p className="text-sm text-muted-foreground">Remplissez les informations et uploadez le fichier PDF</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">

            {/* Section 1 — Localisation */}
            <div className="bg-card border border-card-border rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</div>
                <h2 className="font-semibold">Localisation dans le programme</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="level" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Niveau <span className="text-destructive">*</span></FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Choisir un niveau" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {Object.entries(levelsByGroup).map(([group, ls]) => (
                          <div key={group}>
                            <p className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{group}</p>
                            {ls.map((l) => <SelectItem key={l.id} value={l.slug}>{l.name}</SelectItem>)}
                          </div>
                        ))}
                        {levels.length === 0 && <SelectItem value="_none" disabled>Aucun niveau — créez-en d'abord</SelectItem>}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="semester" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Semestre</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={(v) => field.onChange(v === "__none" ? "" : v)}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Optionnel" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="__none">— Aucun —</SelectItem>
                        {SEMESTERS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="subject" render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Matière <span className="text-destructive">*</span></FormLabel>
                    <div className="flex gap-2">
                      <Select value={field.value} onValueChange={(v) => {
                        field.onChange(v);
                        const matched = categories.find((c: any) => c.name === v);
                        if (matched) form.setValue("categoryId", String(matched.id));
                      }}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Choisir ou saisir une matière" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {categories.map((c: any) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Saisir manuellement…"
                        value={field.value}
                        onChange={(e) => { field.onChange(e.target.value); form.setValue("categoryId", ""); }}
                        className="flex-1"
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            {/* Section 2 — Informations du document */}
            <div className="bg-card border border-card-border rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</div>
                <h2 className="font-semibold">Informations du document</h2>
              </div>

              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem>
                  <FormLabel>Titre du document <span className="text-destructive">*</span></FormLabel>
                  <FormControl><Input placeholder="Ex: Annales Mathématiques 2023 — BAC S" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="docType" render={({ field }) => (
                <FormItem>
                  <FormLabel>Type de document</FormLabel>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {DOC_TYPES.map((t) => (
                      <button
                        key={t.value} type="button"
                        className={`border-2 rounded-xl py-3 px-2 text-center transition-all cursor-pointer text-sm font-medium ${
                          field.value === t.value
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border hover:border-primary/40 text-muted-foreground"
                        }`}
                        onClick={() => field.onChange(t.value)}
                      >
                        <span className="block text-xl mb-1">{t.emoji}</span>
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Description <span className="text-muted-foreground text-xs">(optionnel)</span></FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Décrivez le contenu du document, l'année scolaire, le niveau de difficulté…"
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="price" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prix (FCFA) <span className="text-destructive">*</span></FormLabel>
                    <FormControl><Input type="number" min={100} step={100} placeholder="500" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="isFeatured" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mettre en avant ?</FormLabel>
                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${field.value ? "bg-primary" : "bg-muted"}`}
                        onClick={() => field.onChange(!field.value)}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${field.value ? "translate-x-6" : "translate-x-1"}`} />
                      </button>
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        {field.value && <Sparkles className="w-3.5 h-3.5 text-primary" />}
                        {field.value ? "Mis en avant" : "Normal"}
                      </span>
                    </div>
                  </FormItem>
                )} />
              </div>
            </div>

            {/* Section 3 — Fichiers PDF */}
            <div className="bg-card border border-card-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</div>
                <h2 className="font-semibold">Fichier(s) PDF</h2>
              </div>

              <div
                className="border-2 border-dashed border-border rounded-xl p-6 hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => multiFileRef.current?.click()}
              >
                {pendingFiles.length === 0 ? (
                  <div className="text-center py-2">
                    <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground/40" />
                    <p className="text-sm font-medium text-muted-foreground">Cliquez pour sélectionner un ou plusieurs PDF</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Plusieurs fichiers forment un seul lot vendu ensemble</p>
                  </div>
                ) : (
                  <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                    {pendingFiles.map((f, i) => (
                      <div key={i} className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-lg px-3 py-2.5">
                        <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                        <span className="text-sm font-medium text-primary truncate flex-1">{f.name}</span>
                        <span className="text-xs text-muted-foreground flex-shrink-0">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                        <button type="button" className="text-muted-foreground hover:text-destructive" onClick={() => setPendingFiles((prev) => prev.filter((_, j) => j !== i))}>
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <button type="button" className="w-full text-center text-xs text-primary hover:underline py-1" onClick={() => multiFileRef.current?.click()}>
                      + Ajouter d'autres fichiers
                    </button>
                  </div>
                )}
              </div>
              <input ref={multiFileRef} type="file" accept=".pdf,application/pdf" multiple className="hidden"
                onChange={(e) => { const files = Array.from(e.target.files ?? []); if (files.length > 0) setPendingFiles((prev) => [...prev, ...files]); e.target.value = ""; }} />

              {pendingFiles.length === 0 && (
                <div className="flex items-start gap-2 mt-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700">Aucun fichier sélectionné. Vous pourrez en ajouter plus tard depuis la liste des documents.</p>
                </div>
              )}

              {uploadProgress && <p className="text-xs text-primary mt-2 animate-pulse">{uploadProgress}</p>}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button type="submit" size="lg" className="flex-1 gap-2" disabled={uploading}>
                <Upload className="w-4 h-4" />
                {uploading ? (uploadProgress || "Publication en cours…") : "Publier le document"}
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={onClose} disabled={uploading}>Annuler</Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

/* ── Page principale Admin ───────────────────────────────────────── */
export default function Admin() {
  const [enteredEmail, setEnteredEmail] = useState("");
  const [enteredPassword, setEnteredPassword] = useState("");
  const [isAuth, setIsAuth] = useState(() => localStorage.getItem("teranga_admin_auth") === "1");
  const [tab, setTab] = useState<"dashboard" | "orders" | "documents" | "categories" | "levels">("dashboard");
  const [statusFilter, setStatusFilter] = useState("");
  const [showAddDocForm, setShowAddDocForm] = useState(false);
  const [showCatForm, setShowCatForm] = useState(false);
  const [showLevelForm, setShowLevelForm] = useState(false);
  const [expandedDocId, setExpandedDocId] = useState<number | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: stats, isLoading: loadingStats } = useGetAdminStats({ query: { enabled: isAuth, queryKey: getGetAdminStatsQueryKey() } });
  const { data: orders, isLoading: loadingOrders } = useListAdminOrders(
    { status: statusFilter || undefined, limit: 50 },
    { query: { enabled: isAuth, queryKey: getListAdminOrdersQueryKey({ status: statusFilter || undefined, limit: 50 }) } }
  );
  const { data: docs } = useListDocuments({ limit: 50 }, { query: { enabled: isAuth, queryKey: getListDocumentsQueryKey({ limit: 50 }) } });
  const { data: categories } = useListCategories({ query: { enabled: isAuth, queryKey: getListCategoriesQueryKey() } });
  const { data: levels } = useListLevels({ query: { enabled: isAuth, queryKey: getListLevelsQueryKey() } });

  const createDoc = useCreateDocument();
  const deleteDoc = useDeleteDocument();
  const createCat = useCreateCategory();
  const deleteCat = useDeleteCategory();
  const createLevel = useCreateLevel();
  const deleteLevel = useDeleteLevel();

  const catForm = useForm({ resolver: zodResolver(catSchema), defaultValues: { name: "", slug: "", description: "" } });
  const levelForm = useForm({ resolver: zodResolver(levelSchema), defaultValues: { name: "", slug: "", group: "", description: "", sortOrder: 0 } });

  const handleAuth = () => {
    if (enteredEmail.trim() === ADMIN_EMAIL && enteredPassword === ADMIN_PASSWORD) {
      localStorage.setItem("teranga_admin_auth", "1");
      setIsAuth(true);
    } else {
      toast({ title: "Email ou mot de passe incorrect", variant: "destructive" });
    }
  };

  const handleLogout = () => { localStorage.removeItem("teranga_admin_auth"); setIsAuth(false); };

  const [pendingUploadProgress, setPendingUploadProgress] = useState("");

  const uploadFilesToDocument = async (documentId: number, files: File[]): Promise<boolean> => {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setPendingUploadProgress(`Envoi ${i + 1}/${files.length} : ${file.name}…`);
      try {
        const form = new FormData();
        form.append("file", file);
        const uploadRes = await fetch("/api/storage/upload", { method: "POST", body: form });
        if (!uploadRes.ok) return false;
        const { objectPath, fileSize } = await uploadRes.json() as { objectPath: string; fileSize: number };
        const regRes = await fetch(`/api/documents/${documentId}/files`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ objectPath, fileName: file.name, fileSize: fileSize ?? file.size, sortOrder: i }),
        });
        if (!regRes.ok) return false;
      } catch { return false; }
    }
    return true;
  };

  const handleCreateDoc = async (data: z.infer<typeof docSchema>, files: File[]): Promise<void> => {
    return new Promise((resolve, reject) => {
      createDoc.mutate(
        {
          data: {
            title: data.title,
            description: data.description || "Document académique",
            subject: data.subject,
            level: data.level,
            semester: data.semester || null,
            docType: data.docType || null,
            categoryId: data.categoryId ? parseInt(data.categoryId, 10) : null,
            price: data.price,
            previewUrl: null,
            fileUrl: null,
            isFeatured: data.isFeatured ?? false,
            pageCount: null,
          },
        },
        {
          onSuccess: async (newDoc) => {
            if (files.length > 0) {
              const ok = await uploadFilesToDocument(newDoc.id, files);
              setPendingUploadProgress("");
              if (!ok) {
                toast({ title: "Document créé mais erreur lors de l'envoi des fichiers", variant: "destructive" });
              }
            }
            toast({ title: `✅ "${data.title}" publié${files.length > 0 ? ` avec ${files.length} fichier(s)` : ""} !` });
            queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey({ limit: 50 }) });
            queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
            resolve();
          },
          onError: (error: unknown) => { reject(error); },
        }
      );
    });
  };

  const handleDeleteDoc = (id: number) => {
    if (!confirm("Supprimer ce document ?")) return;
    deleteDoc.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Document supprimé" });
        queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey({ limit: 50 }) });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      },
    });
  };

  const handleCreateCat = (data: z.infer<typeof catSchema>) => {
    createCat.mutate(
      { data: { name: data.name, slug: data.slug, description: data.description || null } },
      {
        onSuccess: () => { toast({ title: "Catégorie créée !" }); queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() }); catForm.reset(); setShowCatForm(false); },
        onError: (err: unknown) => { const e = err as any; const msg = e?.data?.error ?? e?.message ?? "Erreur lors de la création"; toast({ title: msg.length < 120 ? msg : "Erreur lors de la création", variant: "destructive" }); },
      }
    );
  };

  const handleCreateLevel = (data: z.infer<typeof levelSchema>) => {
    createLevel.mutate(
      { data: { name: data.name, slug: data.slug, group: data.group || null, description: data.description || null, sortOrder: data.sortOrder ?? 0 } },
      {
        onSuccess: () => { toast({ title: "Niveau créé !" }); queryClient.invalidateQueries({ queryKey: getListLevelsQueryKey() }); levelForm.reset(); setShowLevelForm(false); },
        onError: (err: unknown) => { const e = err as any; const msg = e?.data?.error ?? e?.message ?? "Erreur lors de la création"; toast({ title: msg.length < 120 ? msg : "Erreur lors de la création", variant: "destructive" }); },
      }
    );
  };

  const handleDeleteCat = (id: number) => {
    if (!confirm("Supprimer cette catégorie ? Les documents associés ne seront pas supprimés.")) return;
    deleteCat.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Catégorie supprimée" });
        queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
      },
      onError: () => toast({ title: "Erreur lors de la suppression", variant: "destructive" }),
    });
  };

  const handleDeleteLevel = (id: number) => {
    if (!confirm("Supprimer ce niveau ?")) return;
    deleteLevel.mutate({ id }, {
      onSuccess: () => { toast({ title: "Niveau supprimé" }); queryClient.invalidateQueries({ queryKey: getListLevelsQueryKey() }); },
    });
  };

  const formatPrice = (p: number) => p.toLocaleString("fr-FR") + " FCFA";
  const formatDate = (d: string) => new Date(d).toLocaleDateString("fr-FR");

  /* ── Login screen ── */
  if (!isAuth) {
    return (
      <div className="min-h-screen bg-sidebar flex items-center justify-center px-4">
        <div className="max-w-sm w-full bg-card border border-card-border rounded-2xl p-8">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-6">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-center mb-1" style={{ fontFamily: "var(--app-font-serif)" }}>Teranga Admin</h1>
          <p className="text-center text-muted-foreground text-sm mb-6">Connectez-vous avec vos identifiants</p>
          <div className="space-y-3">
            <Input type="email" placeholder="Email administrateur" value={enteredEmail} onChange={(e) => setEnteredEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAuth()} data-testid="input-admin-email" />
            <Input type="password" placeholder="Mot de passe" value={enteredPassword} onChange={(e) => setEnteredPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAuth()} data-testid="input-admin-password" />
            <Button className="w-full" onClick={handleAuth} data-testid="button-admin-login">Se connecter</Button>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "dashboard", label: "Tableau de bord", icon: BarChart3 },
    { id: "orders", label: "Commandes", icon: ShoppingBag },
    { id: "documents", label: "Documents", icon: Package },
    { id: "categories", label: "Catégories", icon: Tag },
    { id: "levels", label: "Niveaux", icon: GraduationCap },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-60 bg-sidebar text-sidebar-foreground flex-shrink-0 hidden md:flex flex-col">
        <div className="p-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sidebar-primary" />
            <span className="font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Teranga Admin</span>
          </div>
        </div>
        <nav className="p-3 flex-1 space-y-1">
          {tabs.map((t) => (
            <button key={t.id}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                tab === t.id ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              }`}
              onClick={() => { setTab(t.id as any); setShowAddDocForm(false); }}
              data-testid={`nav-${t.id}`}
            >
              <t.icon className="w-4 h-4" />{t.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-sidebar-border space-y-1">
          <Link href="/"><button className="w-full text-xs text-sidebar-foreground/50 hover:text-sidebar-foreground text-left px-3 py-2">Retour au site</button></Link>
          <button className="w-full text-xs text-red-400 hover:text-red-300 text-left px-3 py-2" onClick={handleLogout}>Se déconnecter</button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 bg-background flex flex-col">
        {/* Mobile tabs */}
        <div className="md:hidden border-b border-border flex overflow-x-auto flex-shrink-0">
          {tabs.map((t) => (
            <button key={t.id}
              className={`flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
              onClick={() => { setTab(t.id as any); setShowAddDocForm(false); }}
            >{t.label}</button>
          ))}
        </div>

        {/* Documents — full form overlay */}
        {tab === "documents" && showAddDocForm ? (
          <AddDocumentForm
            onClose={() => setShowAddDocForm(false)}
            onCreate={handleCreateDoc}
            levels={levels ?? []}
            categories={categories ?? []}
          />
        ) : (
          <div className="p-6 overflow-y-auto flex-1">

            {/* Dashboard */}
            {tab === "dashboard" && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: "var(--app-font-serif)" }}>Tableau de bord</h1>
                {loadingStats ? (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                      <StatCard icon={Package} label="Documents" value={stats?.totalDocuments ?? 0} color="bg-primary/10 text-primary" />
                      <StatCard icon={ShoppingBag} label="Commandes" value={stats?.totalOrders ?? 0} color="bg-blue-100 text-blue-700" />
                      <StatCard icon={Clock} label="En attente" value={stats?.pendingPayments ?? 0} color="bg-yellow-100 text-yellow-700" />
                      <StatCard icon={CheckCircle} label="Approuvées" value={stats?.approvedOrders ?? 0} color="bg-green-100 text-green-700" />
                    </div>
                    <div className="bg-card border border-card-border rounded-xl p-4 mb-8">
                      <div className="text-sm text-muted-foreground mb-1">Revenus totaux approuvés</div>
                      <div className="text-3xl font-bold text-primary">{formatPrice(stats?.totalRevenueCfa ?? 0)}</div>
                    </div>
                    {(stats?.recentOrders?.length ?? 0) > 0 && (
                      <div>
                        <h2 className="font-bold mb-4">Commandes récentes</h2>
                        <div className="space-y-2">
                          {stats?.recentOrders.slice(0, 5).map((o) => (
                            <Link key={o.id} href={`/admin/orders/${o.id}`}>
                              <div className="flex items-center justify-between bg-card border border-card-border rounded-lg px-4 py-3 hover:border-primary/40 cursor-pointer transition-colors">
                                <div>
                                  <span className="font-medium text-sm">#{o.id} — {o.customerName}</span>
                                  <span className="text-xs text-muted-foreground ml-2">{formatDate(o.createdAt)}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="font-bold text-sm text-primary">{formatPrice(o.totalAmount)}</span>
                                  <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_BADGE[o.status]?.className ?? ""}`}>{STATUS_BADGE[o.status]?.label ?? o.status}</span>
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Orders */}
            {tab === "orders" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Commandes</h1>
                  <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
                    <SelectTrigger className="w-48"><SelectValue placeholder="Tous les statuts" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les statuts</SelectItem>
                      <SelectItem value="pending">En attente</SelectItem>
                      <SelectItem value="payment_uploaded">Preuve envoyée</SelectItem>
                      <SelectItem value="approved">Approuvé</SelectItem>
                      <SelectItem value="rejected">Rejeté</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {loadingOrders ? (
                  <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
                ) : (
                  <div className="space-y-2">
                    {(orders?.orders ?? []).map((o) => (
                      <Link key={o.id} href={`/admin/orders/${o.id}`}>
                        <div className="flex items-center justify-between bg-card border border-card-border rounded-xl px-4 py-3 hover:border-primary/40 cursor-pointer transition-colors" data-testid={`row-order-${o.id}`}>
                          <div>
                            <span className="font-medium text-sm">#{o.id} — {o.customerName}</span>
                            <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">{o.customerEmail}</span>
                            <span className="text-xs text-muted-foreground ml-2">{formatDate(o.createdAt)}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-sm text-primary">{formatPrice(o.totalAmount)}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_BADGE[o.status]?.className ?? ""}`}>{STATUS_BADGE[o.status]?.label ?? o.status}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                    {(orders?.orders ?? []).length === 0 && <div className="text-center py-10 text-muted-foreground">Aucune commande trouvée</div>}
                  </div>
                )}
              </div>
            )}

            {/* Documents */}
            {tab === "documents" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Documents</h1>
                  <Button onClick={() => setShowAddDocForm(true)} className="gap-2" data-testid="button-new-doc">
                    <Plus className="w-4 h-4" /> Ajouter un document
                  </Button>
                </div>

                {(docs?.documents ?? []).length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center bg-card border border-card-border rounded-xl">
                    <Package className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <h3 className="font-semibold mb-1">Aucun document</h3>
                    <p className="text-sm text-muted-foreground mb-5">Commencez par ajouter votre premier document académique.</p>
                    <Button onClick={() => setShowAddDocForm(true)} className="gap-2"><Plus className="w-4 h-4" /> Ajouter un document</Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(docs?.documents ?? []).map((d) => (
                      <div key={d.id} className="bg-card border border-card-border rounded-xl overflow-hidden" data-testid={`row-doc-${d.id}`}>
                        <div className="flex items-center justify-between px-4 py-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium text-sm truncate">{d.title}</p>
                              {(d as any).docType && (
                                <span className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary rounded font-medium flex-shrink-0">
                                  {DOC_TYPES.find((t) => t.value === (d as any).docType)?.label ?? (d as any).docType}
                                </span>
                              )}
                              {d.isFeatured && <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {d.subject} — {d.level}
                              {(d as any).semester ? ` — ${SEMESTERS.find((s) => s.value === (d as any).semester)?.label ?? (d as any).semester}` : ""}
                              {" "}<span className="font-medium text-primary">{formatPrice(d.price)}</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary gap-1.5 text-xs" onClick={() => setExpandedDocId(expandedDocId === d.id ? null : d.id)}>
                              <Files className="w-3.5 h-3.5" /> Fichiers
                            </Button>
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => handleDeleteDoc(d.id)} data-testid={`button-delete-doc-${d.id}`}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        {expandedDocId === d.id && <DocFileManager documentId={d.id} queryClient={queryClient} toast={toast} />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Categories */}
            {tab === "categories" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Catégories</h1>
                  <Button onClick={() => setShowCatForm(!showCatForm)} className="gap-2"><Plus className="w-4 h-4" /> Nouvelle catégorie</Button>
                </div>
                {showCatForm && (
                  <div className="bg-card border border-card-border rounded-xl p-5 mb-6">
                    <h2 className="font-bold mb-4">Ajouter une catégorie</h2>
                    <Form {...catForm}>
                      <form onSubmit={catForm.handleSubmit(handleCreateCat)} className="space-y-4">
                        <FormField control={catForm.control} name="name" render={({ field }) => (
                          <FormItem><FormLabel>Nom</FormLabel><FormControl><Input placeholder="Mathématiques" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={catForm.control} name="slug" render={({ field }) => (
                          <FormItem><FormLabel>Slug (URL)</FormLabel><FormControl><Input placeholder="mathematiques" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <div className="flex gap-3">
                          <Button type="submit" disabled={createCat.isPending}>Enregistrer</Button>
                          <Button type="button" variant="outline" onClick={() => setShowCatForm(false)}>Annuler</Button>
                        </div>
                      </form>
                    </Form>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {categories?.map((c) => (
                    <div key={c.id} className="flex items-center justify-between bg-card border border-card-border rounded-xl px-4 py-3" data-testid={`card-cat-admin-${c.id}`}>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm">{c.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{c.slug} — {c.documentCount} doc{c.documentCount !== 1 ? "s" : ""}</p>
                      </div>
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive flex-shrink-0" onClick={() => handleDeleteCat(c.id)} data-testid={`button-delete-cat-${c.id}`}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Levels */}
            {tab === "levels" && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--app-font-serif)" }}>Niveaux</h1>
                  <Button onClick={() => setShowLevelForm(!showLevelForm)} className="gap-2" data-testid="button-new-level"><Plus className="w-4 h-4" /> Nouveau niveau</Button>
                </div>
                <p className="text-sm text-muted-foreground mb-6">Les niveaux apparaissent dans les filtres du catalogue et lors de la création de documents. Exemples : CFEE, BFEM, BAC S1, L1, L2, Concours ENA…</p>

                {showLevelForm && (
                  <div className="bg-card border border-card-border rounded-xl p-5 mb-6">
                    <h2 className="font-bold mb-4">Ajouter un niveau</h2>
                    <Form {...levelForm}>
                      <form onSubmit={levelForm.handleSubmit(handleCreateLevel)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField control={levelForm.control} name="name" render={({ field }) => (
                          <FormItem><FormLabel>Nom du niveau</FormLabel><FormControl><Input placeholder="Ex: L1, BAC S, Concours ENA…" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={levelForm.control} name="slug" render={({ field }) => (
                          <FormItem><FormLabel>Slug (identifiant URL)</FormLabel><FormControl><Input placeholder="Ex: l1, bac-s, concours-ena…" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={levelForm.control} name="group" render={({ field }) => (
                          <FormItem><FormLabel>Cycle / Groupe</FormLabel><FormControl><Input placeholder="Ex: Supérieur, Lycée, Concours…" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={levelForm.control} name="sortOrder" render={({ field }) => (
                          <FormItem><FormLabel>Ordre d'affichage</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <div className="sm:col-span-2 flex gap-3">
                          <Button type="submit" disabled={createLevel.isPending} data-testid="button-save-level">{createLevel.isPending ? "Enregistrement…" : "Enregistrer"}</Button>
                          <Button type="button" variant="outline" onClick={() => setShowLevelForm(false)}>Annuler</Button>
                        </div>
                      </form>
                    </Form>
                  </div>
                )}

                {(levels ?? []).length === 0 ? (
                  <div className="text-center py-16 bg-card border border-card-border rounded-xl">
                    <GraduationCap className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <h3 className="font-semibold mb-1">Aucun niveau créé</h3>
                    <p className="text-sm text-muted-foreground">Créez vos premiers niveaux pour les associer aux documents.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {(levels ?? []).map((l) => (
                      <div key={l.id} className="flex items-center justify-between bg-card border border-card-border rounded-xl px-4 py-3" data-testid={`card-level-admin-${l.id}`}>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-sm">{l.name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">{l.group ? `${l.group} · ` : ""}{l.slug} — {l.documentCount} doc{l.documentCount !== 1 ? "s" : ""}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive flex-shrink-0" onClick={() => handleDeleteLevel(l.id)} data-testid={`button-delete-level-${l.id}`}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        )}
      </main>
    </div>
  );
}
