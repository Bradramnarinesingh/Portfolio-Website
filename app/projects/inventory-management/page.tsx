import type { Metadata } from "next";
import { featuredProjects } from "@/content/portfolio";
import { CaseStudyShell } from "@/components/CaseStudyShell";
import { InventorySandbox } from "@/components/inventory/InventorySandbox";

const project = featuredProjects.find((p) => p.slug === "inventory-management")!;

export const metadata: Metadata = {
  title: project.title,
  description:
    "Interactive client-side retail Inventory Management System with SKU/barcode validation, low-stock tracking, duplicate detection, and spreadsheet-safe CSV import/export.",
  alternates: { canonical: "/projects/inventory-management" },
};

export default function InventoryManagementPage() {
  return (
    <CaseStudyShell
      project={project}
      originNote="This case study pairs the data model and workflow design from my Inventory Management Web Application with a newly built, isolated client-side browser sandbox (localStorage) implemented during this portfolio redesign. All catalog records are synthetic and no live SQL backend or employer inventory data is connected."
    >
      <InventorySandbox />

      {/* Architecture & Relational Schema */}
      <section aria-labelledby="inv-arch-heading" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="panel p-6 space-y-4">
          <span className="section-kicker">Relational Schema Design</span>
          <h2 id="inv-arch-heading" className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            Production PostgreSQL Target Model
          </h2>
          <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
            While the public demo above executes strictly in browser storage for safety and zero
            shared state mutation, its validation rules map directly to a normalized relational
            schema with database-enforced uniqueness and stock constraints.
          </p>
          <pre className="code-block">
            <code>
              <span className="sql-kw">CREATE TABLE</span> products (
              {"\n  "}id <span className="sql-kw">UUID PRIMARY KEY</span>,
              {"\n  "}sku <span className="sql-kw">VARCHAR</span>(<span className="sql-num">24</span>) <span className="sql-kw">NOT NULL UNIQUE</span>,
              {"\n  "}barcode <span className="sql-kw">VARCHAR</span>(<span className="sql-num">13</span>) <span className="sql-kw">NOT NULL UNIQUE</span>,
              {"\n  "}name <span className="sql-kw">TEXT NOT NULL</span>,
              {"\n  "}category <span className="sql-kw">TEXT NOT NULL</span>,
              {"\n  "}supplier_id <span className="sql-kw">UUID REFERENCES</span> suppliers(id),
              {"\n  "}unit_price_cents <span className="sql-kw">INTEGER CHECK</span> (unit_price_cents &gt;= <span className="sql-num">0</span>)
              {"\n"});
              {"\n\n"}
              <span className="sql-kw">CREATE TABLE</span> location_stock (
              {"\n  "}product_id <span className="sql-kw">UUID REFERENCES</span> products(id),
              {"\n  "}location_id <span className="sql-kw">UUID REFERENCES</span> locations(id),
              {"\n  "}quantity <span className="sql-kw">INTEGER NOT NULL CHECK</span> (quantity &gt;= <span className="sql-num">0</span>),
              {"\n  "}reorder_point <span className="sql-kw">INTEGER NOT NULL CHECK</span> (reorder_point &gt;= <span className="sql-num">0</span>),
              {"\n  "}<span className="sql-kw">PRIMARY KEY</span> (product_id, location_id)
              {"\n"});
            </code>
          </pre>
        </div>

        <div className="panel p-6 space-y-4">
          <span className="section-kicker">Engineering Decisions &amp; Security</span>
          <h2 className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            Key Safeguards Built Into the Workflow
          </h2>
          <ul className="m-0 pl-5 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li>
              <strong className="text-[var(--text-primary)]">Dry-run CSV staging:</strong> Batch
              supplier spreadsheets are parsed and validated line-by-line against both existing
              catalog keys and intra-file duplicates before any record is committed.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Formula-injection defense:</strong>{" "}
              Exported CSV cells starting with <code className="text-xs">=</code>,{" "}
              <code className="text-xs">+</code>, <code className="text-xs">-</code>, or{" "}
              <code className="text-xs">@</code> are neutralized with a leading apostrophe so
              spreadsheet applications never execute untrusted formulas.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Isolated client sandbox:</strong>{" "}
              Visitors can freely create, edit, import, and delete rows without affecting other
              visitors or exposing a writable public backend.
            </li>
          </ul>
        </div>
      </section>
    </CaseStudyShell>
  );
}
