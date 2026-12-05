import { boolean, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { ProductId, Status } from "./products";

// Zrcadlí migrations/*.sql – tabulky se zakládají migracemi, ne Drizzlem.

export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  product: text("product").$type<ProductId>().notNull(),
  status: text("status").$type<Status>().notNull().default("nova"),
  channel: text("channel").notNull().default("direct"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  spaceType: text("space_type").notNull(),
  problemDescription: text("problem_description").notNull(),
  locationArea: text("location_area").notNull(),
  preferredTimes: text("preferred_times").notNull(),
  // Klíče objektů v privátním bucketu; odkazy se podepisují až při zobrazení.
  photoUrls: text("photo_urls").array().notNull().default([]),
  notes: text("notes"),
  satisfaction: integer("satisfaction"),
  boughtMininavrh: boolean("bought_mininavrh"),
});

export type Lead = typeof leads.$inferSelect;
