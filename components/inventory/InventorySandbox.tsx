"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  INITIAL_SYNTHETIC_INVENTORY,
  SAMPLE_IMPORT_CSV,
  exportInventoryToSafeCsv,
  findCatalogDuplicates,
  getStockStatus,
  previewCsvImport,
  validateInventoryCandidate,
  type InventoryItem,
  type StockStatus,
} from "@/lib/inventory";

const STORAGE_KEY = "brad1_portfolio_inventory_sandbox_v1";
const DEFAULT_ITEMS: InventoryItem[] = [...INITIAL_SYNTHETIC_INVENTORY];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: InventoryItem[] = DEFAULT_ITEMS;

function subscribeInventory(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientInventorySnapshot(): InventoryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = DEFAULT_ITEMS;
      return DEFAULT_ITEMS;
    }
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as InventoryItem[];
    if (Array.isArray(parsed)) {
      cachedRaw = raw;
      cachedParsed = parsed;
      return cachedParsed;
    }
  } catch {
    // Ignore malformed localStorage entries
  }
  return DEFAULT_ITEMS;
}

function getServerInventorySnapshot(): InventoryItem[] {
  return DEFAULT_ITEMS;
}

function writeInventoryStore(nextItems: InventoryItem[] | null): void {
  try {
    if (nextItems === null) {
      window.localStorage.removeItem(STORAGE_KEY);
      cachedRaw = null;
      cachedParsed = DEFAULT_ITEMS;
    } else {
      const serialized = JSON.stringify(nextItems);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedParsed = nextItems;
    }
  } catch {
    cachedParsed = nextItems ?? DEFAULT_ITEMS;
  }
  for (const listener of listeners) {
    listener();
  }
}

interface FormState {
  sku: string;
  barcode: string;
  name: string;
  category: string;
  supplier: string;
  location: InventoryItem["location"];
  unitPrice: string;
  quantity: string;
  reorderPoint: string;
}

const EMPTY_FORM: FormState = {
  sku: "",
  barcode: "",
  name: "",
  category: "Cabinet Hardware",
  supplier: "Northstar Metals",
  location: "North Depot",
  unitPrice: "12.50",
  quantity: "25",
  reorderPoint: "10",
};

export function InventorySandbox() {
  const items = useSyncExternalStore(
    subscribeInventory,
    getClientInventorySnapshot,
    getServerInventorySnapshot
  );

  const updateItems = (updater: (prev: InventoryItem[]) => InventoryItem[]) => {
    writeInventoryStore(updater(items));
  };

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | StockStatus>("all");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string>("");

  const [csvInput, setCsvInput] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const csvPreview = useMemo(() => reviewing ? previewCsvImport(csvInput, items) : null,
    [reviewing, csvInput, items]);
  const incoming = csvPreview?.flatMap(row => row.item && !row.errors.length ? [row.item] : []) ?? [];
  const units = incoming.reduce((sum, item) => sum + item.quantity, 0);
  const cents = incoming.reduce((sum, item) => sum + item.quantity * Math.round(100 * item.unitPrice), 0);


  const categories = useMemo(
    () => Array.from(new Set(items.map((item) => item.category))).sort(),
    [items]
  );
  const suppliers = useMemo(
    () => Array.from(new Set(items.map((item) => item.supplier))).sort(),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (supplierFilter !== "all" && item.supplier !== supplierFilter) return false;
      if (statusFilter !== "all" && getStockStatus(item) !== statusFilter) return false;
      if (!q) return true;
      return (
        item.sku.toLowerCase().includes(q) ||
        item.barcode.includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.supplier.toLowerCase().includes(q)
      );
    });
  }, [items, search, categoryFilter, supplierFilter, statusFilter]);

  const summary = useMemo(() => {
    const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);
    const totalValue = items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    const lowStockCount = items.filter((item) => getStockStatus(item) === "low_stock").length;
    const outOfStockCount = items.filter((item) => getStockStatus(item) === "out_of_stock").length;
    return { totalUnits, totalValue, lowStockCount, outOfStockCount };
  }, [items]);

  const duplicates = useMemo(() => findCatalogDuplicates(items), [items]);

  function openCreateForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormErrors([]);
    setFormOpen(true);
  }

  function openEditForm(item: InventoryItem) {
    setEditingId(item.id);
    setForm({
      sku: item.sku,
      barcode: item.barcode,
      name: item.name,
      category: item.category,
      supplier: item.supplier,
      location: item.location,
      unitPrice: String(item.unitPrice),
      quantity: String(item.quantity),
      reorderPoint: String(item.reorderPoint),
    });
    setFormErrors([]);
    setFormOpen(true);
  }

  function handleSaveProduct(event: React.FormEvent) {
    event.preventDefault();
    const candidate: Omit<InventoryItem, "id"> = {
      sku: form.sku.trim().toUpperCase(),
      barcode: form.barcode.trim(),
      name: form.name.trim(),
      category: form.category.trim(),
      supplier: form.supplier.trim(),
      location: form.location,
      unitPrice: Number(form.unitPrice),
      quantity: Number(form.quantity),
      reorderPoint: Number(form.reorderPoint),
    };

    const result = validateInventoryCandidate(candidate, items, editingId ?? undefined);
    if (!result.valid) {
      setFormErrors(result.errors);
      return;
    }

    if (editingId) {
      updateItems((prev) =>
        prev.map((item) => (item.id === editingId ? { ...candidate, id: editingId } : item))
      );
      setFeedback(`Updated ${candidate.sku}.`);
    } else {
      const nextId = `inv-${Date.now()}`;
      updateItems((prev) => [{ ...candidate, id: nextId }, ...prev]);
      setFeedback(`Added ${candidate.sku} to local sandbox catalogue.`);
    }

    setFormOpen(false);
    setEditingId(null);
    setFormErrors([]);
  }

  function adjustQuantity(id: string, delta: number) {
    updateItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
      )
    );
  }

  function deleteProduct(id: string, sku: string) {
    updateItems((prev) => prev.filter((item) => item.id !== id));
    setFeedback(`Removed ${sku} from local sandbox.`);
  }

  function handlePreviewCsv() {
    setReviewing(true);
  }

  function handleCommitValidCsv() {
    if (!csvPreview) return;
    if (!incoming.length) return;

    const newItems: InventoryItem[] = incoming.map((item, idx) => ({
      ...item,
      id: `csv-${Date.now()}-${idx}`,
    }));
    updateItems((prev) => [...newItems, ...prev]);
    setCsvInput("");
    setReviewing(false);
    setFeedback(`Imported ${newItems.length} validated product record(s) from CSV.`);
  }

  function handleDownloadCsv() {
    const csv = exportInventoryToSafeCsv(items);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "synthetic-inventory-export.csv";
    link.click();
    URL.revokeObjectURL(url);
    setFeedback("Exported formula-safe CSV.");
  }

  function handleResetDemo() {
    writeInventoryStore(null);
    setSearch("");
    setCategoryFilter("all");
    setSupplierFilter("all");
    setStatusFilter("all");
    setFormOpen(false);
    setCsvInput("");
    setReviewing(false);
    setFeedback("Reset sandbox catalogue to synthetic defaults.");
  }

  return (
    <section id="sandbox" aria-label="Interactive inventory sandbox" className="space-y-8">
      {/* Typographic KPI strip + actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[var(--border)]">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-8 gap-y-5 flex-1">
          <div>
            <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Active SKUs
            </p>
            <p className="m-0 mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)]">
              {items.length}
            </p>
          </div>
          <div>
            <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Units On Hand
            </p>
            <p className="m-0 mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)]">
              {summary.totalUnits.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Catalogue Value
            </p>
            <p className="m-0 mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)]">
              $
              {summary.totalValue.toLocaleString("en-CA", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <div>
            <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Stock Alerts
            </p>
            <p className="m-0 mt-1 font-mono text-2xl font-semibold text-[var(--status-warn)]">
              {summary.lowStockCount + summary.outOfStockCount}
              <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">
                ({summary.outOfStockCount} out · {summary.lowStockCount} low)
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button type="button" onClick={openCreateForm} className="btn btn--primary btn--sm">
            + Add product
          </button>
          <a className="btn btn--ghost btn--sm" href="#import">Check a CSV ↓</a>
          <button type="button" onClick={handleDownloadCsv} className="btn btn--ghost btn--sm">
            Export CSV
          </button>
          <button type="button" onClick={handleResetDemo} className="btn btn--ghost btn--sm">
            Reset demo data
          </button>
        </div>
      </div>

      {/* Status feedback */}
      {feedback && (
        <div role="status" aria-live="polite" className="font-mono text-xs text-[var(--status-ok)]">
          {feedback}
        </div>
      )}

      {/* Duplicate Scanner Notice */}
      {(duplicates.duplicateSkus.length > 0 || duplicates.duplicateBarcodes.length > 0) && (
        <div className="rounded-lg border border-[var(--status-danger)]/50 bg-[var(--status-danger-soft)] p-4 text-xs text-[var(--text-primary)]">
          <strong className="font-mono uppercase text-[var(--status-danger)] mr-2">
            Duplicate Conflict:
          </strong>
          SKUs: {duplicates.duplicateSkus.join(", ") || "none"} · Barcodes:{" "}
          {duplicates.duplicateBarcodes.join(", ") || "none"}
        </div>
      )}

      {/* Create / Edit Product Form */}
      {formOpen && (
        <form onSubmit={handleSaveProduct} className="panel p-6 space-y-4" aria-label="Product editor form">
          <div className="flex items-center justify-between">
            <h2 className="m-0 text-base font-semibold text-[var(--text-primary)]">
              {editingId ? "Edit Product Record" : "Add Synthetic Product"}
            </h2>
            <button type="button" onClick={() => setFormOpen(false)} className="btn btn--ghost btn--sm">
              Cancel
            </button>
          </div>

          {formErrors.length > 0 && (
            <div
              role="alert"
              className="rounded-md border border-[var(--status-danger)]/50 bg-[var(--status-danger-soft)] p-3 text-xs space-y-1"
            >
              {formErrors.map((err) => (
                <p key={err} className="m-0 text-[var(--text-primary)]">
                  • {err}
                </p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="inv-sku" className="block text-xs text-[var(--text-secondary)] mb-1">
                SKU (e.g. HDW-1099-STL)
              </label>
              <input
                id="inv-sku"
                className="field-input font-mono"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="inv-barcode" className="block text-xs text-[var(--text-secondary)] mb-1">
                Barcode (8, 12, or 13 digits)
              </label>
              <input
                id="inv-barcode"
                className="field-input font-mono"
                value={form.barcode}
                onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="inv-name" className="block text-xs text-[var(--text-secondary)] mb-1">
                Product Name
              </label>
              <input
                id="inv-name"
                className="field-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="inv-category" className="block text-xs text-[var(--text-secondary)] mb-1">
                Category
              </label>
              <input
                id="inv-category"
                className="field-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="inv-supplier" className="block text-xs text-[var(--text-secondary)] mb-1">
                Supplier
              </label>
              <input
                id="inv-supplier"
                className="field-input"
                value={form.supplier}
                onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="inv-location" className="block text-xs text-[var(--text-secondary)] mb-1">
                Location
              </label>
              <select
                id="inv-location"
                className="field-select"
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value as InventoryItem["location"] })
                }
              >
                <option value="North Depot">North Depot</option>
                <option value="South Showroom">South Showroom</option>
              </select>
            </div>

            <div>
              <label htmlFor="inv-price" className="block text-xs text-[var(--text-secondary)] mb-1">
                Unit Price (CAD)
              </label>
              <input
                id="inv-price"
                type="number"
                step="0.01"
                min="0"
                className="field-input font-mono"
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="inv-qty" className="block text-xs text-[var(--text-secondary)] mb-1">
                Quantity On Hand
              </label>
              <input
                id="inv-qty"
                type="number"
                step="1"
                min="0"
                className="field-input font-mono"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="inv-reorder" className="block text-xs text-[var(--text-secondary)] mb-1">
                Reorder Threshold
              </label>
              <input
                id="inv-reorder"
                type="number"
                step="1"
                min="0"
                className="field-input font-mono"
                value={form.reorderPoint}
                onChange={(e) => setForm({ ...form, reorderPoint: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="submit" className="btn btn--primary btn--sm">
              {editingId ? "Save changes" : "Create product"}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="inv-search" className="sr-only">
            Search products by SKU, barcode, name, or supplier
          </label>
          <input
            id="inv-search"
            type="search"
            className="field-input"
            placeholder="Search SKU, barcode, product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="inv-cat-filter" className="sr-only">
            Filter by category
          </label>
          <select
            id="inv-cat-filter"
            className="field-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="inv-sup-filter" className="sr-only">
            Filter by supplier
          </label>
          <select
            id="inv-sup-filter"
            className="field-select"
            value={supplierFilter}
            onChange={(e) => setSupplierFilter(e.target.value)}
          >
            <option value="all">All suppliers</option>
            {suppliers.map((sup) => (
              <option key={sup} value={sup}>
                {sup}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="inv-status-filter" className="sr-only">
            Filter by stock status
          </label>
          <select
            id="inv-status-filter"
            className="field-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | StockStatus)}
          >
            <option value="all">All stock states</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Product Catalogue Table */}
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">SKU &amp; Barcode</th>
              <th scope="col">Product</th>
              <th scope="col">Supplier &amp; Location</th>
              <th scope="col">Price</th>
              <th scope="col">Stock</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-xs text-[var(--text-muted)]">
                  No products match the current filters.
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => {
                const status = getStockStatus(item);
                const statusLabel =
                  status === "out_of_stock"
                    ? "Out of Stock"
                    : status === "low_stock"
                      ? "Low Stock"
                      : "In Stock";
                const statusColor =
                  status === "out_of_stock"
                    ? "var(--status-danger)"
                    : status === "low_stock"
                      ? "var(--status-warn)"
                      : "var(--status-ok)";

                return (
                  <tr key={item.id}>
                    <td>
                      <div className="font-mono text-xs text-[var(--accent-strong)]">{item.sku}</div>
                      <div className="font-mono text-[11px] text-[var(--text-muted)]">
                        {item.barcode}
                      </div>
                    </td>
                    <td>
                      <div className="font-medium text-[var(--text-primary)]">{item.name}</div>
                      <div className="text-xs text-[var(--text-muted)]">{item.category}</div>
                    </td>
                    <td>
                      <div className="text-xs text-[var(--text-secondary)]">{item.supplier}</div>
                      <div className="font-mono text-[11px] text-[var(--text-muted)]">
                        {item.location}
                      </div>
                    </td>
                    <td className="font-mono text-xs text-[var(--text-primary)]">
                      ${item.unitPrice.toFixed(2)}
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 font-mono text-xs">
                        <button
                          type="button"
                          onClick={() => adjustQuantity(item.id, -1)}
                          aria-label={`Decrease quantity for ${item.sku}`}
                          className="h-6 w-6 rounded border border-[var(--border)] bg-transparent text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="min-w-[2rem] text-center text-[var(--text-primary)]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustQuantity(item.id, 1)}
                          aria-label={`Increase quantity for ${item.sku}`}
                          className="h-6 w-6 rounded border border-[var(--border)] bg-transparent text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <div className="mt-1 font-mono text-[11px]" style={{ color: statusColor }}>
                        ● {statusLabel} (min {item.reorderPoint})
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(item)}
                          className="btn btn--ghost btn--sm"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(item.id, item.sku)}
                          className="btn btn--ghost btn--sm text-[var(--status-danger)]"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* CSV Batch Import Dry-Run Validator */}
      <div id="import" className="panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="section-label">Batch Ingestion</span>
            <h2 className="m-0 mt-1 text-base font-semibold text-[var(--text-primary)]">
              CSV Dry-Run Import Validator
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setCsvInput(SAMPLE_IMPORT_CSV);
              setReviewing(false);
            }}
            className="btn btn--ghost btn--sm"
          >
            Load sample CSV
          </button>
        </div>

        <div>
          <label htmlFor="csv-import-textarea" className="sr-only">
            Paste CSV rows for import validation
          </label>
          <textarea
            id="csv-import-textarea"
            rows={4}
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            placeholder="sku,barcode,name,category,supplier,location,unitPrice,quantity,reorderPoint"
            className="field-input font-mono text-xs leading-relaxed"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handlePreviewCsv}
            disabled={!csvInput.trim()}
            className="btn btn--accent btn--sm disabled:opacity-45"
          >
            Validate CSV rows
          </button>
          {incoming.length > 0 && (
            <button type="button" onClick={handleCommitValidCsv} className="btn btn--primary btn--sm">
              Import {incoming.length} valid row(s)
            </button>
          )}
        </div>

        {csvPreview && (
          <div className="trace-in text-sm" role="status">
            <p className="text-[var(--text-secondary)]">
              {incoming.length} ready · {csvPreview.length - incoming.length} blocked
            </p>
            <div className="my-3 h-1 rounded-full bg-[var(--status-danger)] overflow-hidden">
              <div className="h-full bg-[var(--status-ok)] transition-transform origin-left"
                style={{ transform: `scaleX(${incoming.length / Math.max(csvPreview.length, 1)})` }} />
            </div>
            <p>After import · {summary.totalUnits + units} units (+{units}) ·{" "}
              <span className="text-[var(--accent-strong)]">
                +{(cents / 100).toLocaleString("en-CA", { style: "currency", currency: "CAD" })} in stock
              </span>
            </p>
          </div>
        )}
        {csvPreview && (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Line</th>
                  <th scope="col">SKU</th>
                  <th scope="col">Validation Status</th>
                </tr>
              </thead>
              <tbody>
                {csvPreview.map((row) => (
                  <tr key={`${row.lineNumber}-${row.rawSku}`}>
                    <td className="font-mono text-xs">#{row.lineNumber}</td>
                    <td className="font-mono text-xs text-[var(--text-primary)]">
                      {row.rawSku || "—"}
                    </td>
                    <td className="text-xs">
                      {row.errors.length === 0 ? (
                        <span className="font-mono text-[var(--status-ok)]">
                          Valid — ready to import
                        </span>
                      ) : (
                        <span className="text-[var(--status-danger)]">
                          {row.errors.join("; ")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
