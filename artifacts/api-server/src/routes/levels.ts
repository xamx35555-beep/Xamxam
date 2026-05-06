import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, levelsTable, documentsTable } from "@workspace/db";
import { CreateLevelBody, DeleteLevelParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/levels", async (req, res): Promise<void> => {
  const levels = await db
    .select({
      id: levelsTable.id,
      name: levelsTable.name,
      slug: levelsTable.slug,
      group: levelsTable.group,
      description: levelsTable.description,
      sortOrder: levelsTable.sortOrder,
      documentCount: sql<number>`count(${documentsTable.id})::int`,
    })
    .from(levelsTable)
    .leftJoin(documentsTable, eq(documentsTable.level, levelsTable.slug))
    .groupBy(levelsTable.id)
    .orderBy(levelsTable.sortOrder, levelsTable.name);

  res.json(levels.map((l) => ({ ...l, group: l.group ?? null, description: l.description ?? null })));
});

router.post("/levels", async (req, res): Promise<void> => {
  const parsed = CreateLevelBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [level] = await db
    .insert(levelsTable)
    .values({
      name: parsed.data.name,
      slug: parsed.data.slug,
      group: parsed.data.group ?? null,
      description: parsed.data.description ?? null,
      sortOrder: parsed.data.sortOrder ?? 0,
    })
    .returning();

  res.status(201).json({ ...level, documentCount: 0, group: level.group ?? null, description: level.description ?? null });
});

router.delete("/levels/:id", async (req, res): Promise<void> => {
  const parsed = DeleteLevelParams.safeParse({ id: parseInt(req.params.id, 10) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(levelsTable).where(eq(levelsTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
