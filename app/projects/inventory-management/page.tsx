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
    <CaseStudyShell project={project}>
      <InventorySandbox />

      <section aria-label="Schema and technical details" className="space-y-6 pt-4">
        <details id="schema" className="disclosure" open>
          <summary>
            <div>
              <span className="section-label">Relational Schema</span>
              <h2 className="m-0 mt-1 text-lg font-semibold text-[var(--text-primary)]">
                PostgreSQL Target Model &amp; Safeguards
              </h2>
            </div>
            <span className="disclosure__chevron" aria-hidden="true">
              +
            </span>
          </summary>

          <div className="pt-5 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-3">
              <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
                The browser sandbox above mirrors a normalised PostgreSQL schema with database-level
                uniqueness and non-negative quantity constraints while remaining completely isolated
                in <code className="text-xs">localStorage</code> with synthetic records.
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

            <div className="space-y-4">
              <h3 className="m-0 text-sm font-semibold text-[var(--text-primary)]">
                Key Validation &amp; Security Rules
              </h3>
              <ul className="m-0 pl-4 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                <li>
                  <strong className="text-[var(--text-primary)]">Dry-run CSV staging:</strong>{" "}
                  Supplier spreadsheets are parsed and validated row-by-row against both existing
                  catalogue keys and intra-file duplicates before any record enters state.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">Formula-injection defence:</strong>{" "}
                  Exported cells beginning with <code className="text-xs">=</code>,{" "}
                  <code className="text-xs">+</code>, <code className="text-xs">-</code>, or{" "}
                  <code className="text-xs">@</code> are prefixed with a neutralising apostrophe so
                  spreadsheet tools never execute untrusted formulas.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">Isolated client state:</strong>{" "}
                  No live SQL backend or employer inventory data is connected; visitors can create,
                  edit, import, and reset freely in their own browser.
                </li>
              </ul>
            </div>
          </div>
        </details>
      </section>
    </CaseStudyShell>
  );
}
