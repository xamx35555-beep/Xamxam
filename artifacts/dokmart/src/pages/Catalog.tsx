import { useState } from "react";
import { useSearch } from "wouter";
import { Search, SlidersHorizontal } from "lucide-react";
import { useListDocuments, useListCategories, useListLevels } from "@workspace/api-client-react";
import { DocumentCard } from "@/components/DocumentCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Catalog() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);

  const [search, setSearch] = useState("");
  const [level, setLevel] = useState(params.get("level") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [page, setPage] = useState(1);

  const queryParams = {
    search: search || undefined,
    level: level || undefined,
    category: category || undefined,
    page,
    limit: 12,
  };

  const { data, isLoading } = useListDocuments(queryParams);
  const { data: categories } = useListCategories();
  const { data: levels } = useListLevels();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  // Group levels by their `group` field. Ungrouped levels go in a fallback group.
  const levelGroups = (levels ?? []).reduce<Record<string, typeof levels>>((acc, lv) => {
    const g = lv.group ?? "Autres";
    if (!acc[g]) acc[g] = [];
    acc[g]!.push(lv);
    return acc;
  }, {});
  const hasGroups = Object.keys(levelGroups).length > 0;
  const allInOneGroup = Object.keys(levelGroups).length === 1 && Object.keys(levelGroups)[0] === "Autres";

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <div className="bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: "var(--app-font-serif)" }}>
            Catalogue de documents
          </h1>
          <p className="text-muted-foreground">
            {data?.total ?? 0} document{(data?.total ?? 0) !== 1 ? "s" : ""} disponibles
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Filters */}
        <div className="bg-white border border-border rounded-xl p-4 mb-6 flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-48 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher un document..."
              value={search}
              onChange={handleSearch}
              className="pl-9"
              data-testid="input-search"
            />
          </div>

          <Select value={category || "all"} onValueChange={(v) => { setCategory(v === "all" ? "" : v); setPage(1); }}>
            <SelectTrigger className="w-48" data-testid="select-category">
              <SlidersHorizontal className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Categorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les categories</SelectItem>
              {categories?.map((c) => (
                <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={level || "all"} onValueChange={(v) => { setLevel(v === "all" ? "" : v); setPage(1); }}>
            <SelectTrigger className="w-44" data-testid="select-level">
              <SelectValue placeholder="Niveau" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les niveaux</SelectItem>
              {hasGroups && !allInOneGroup
                ? Object.entries(levelGroups).map(([groupName, groupLevels]) => (
                    <SelectGroup key={groupName}>
                      <SelectLabel>{groupName}</SelectLabel>
                      {groupLevels!.map((l) => (
                        <SelectItem key={l.id} value={l.slug}>{l.name}</SelectItem>
                      ))}
                    </SelectGroup>
                  ))
                : (levels ?? []).map((l) => (
                    <SelectItem key={l.id} value={l.slug}>{l.name}</SelectItem>
                  ))}
            </SelectContent>
          </Select>

          {(search || level || category) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setSearch(""); setLevel(""); setCategory(""); setPage(1); }}
            >
              Effacer les filtres
            </Button>
          )}
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-xl" />
            ))}
          </div>
        ) : data?.documents.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📭</div>
            <h3 className="font-semibold text-lg mb-1">Aucun document trouve</h3>
            <p className="text-muted-foreground text-sm">Essayez de modifier vos filtres de recherche</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {data?.documents.map((doc) => (
                <DocumentCard key={doc.id} doc={doc} />
              ))}
            </div>

            {/* Pagination */}
            {(data?.totalPages ?? 1) > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  data-testid="button-prev-page"
                >
                  Precedent
                </Button>
                <span className="flex items-center px-4 text-sm text-muted-foreground">
                  Page {page} sur {data?.totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={page === (data?.totalPages ?? 1)}
                  onClick={() => setPage((p) => p + 1)}
                  data-testid="button-next-page"
                >
                  Suivant
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
