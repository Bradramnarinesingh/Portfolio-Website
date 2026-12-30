export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface InventoryItem {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  supplier: string;
  location: "North Depot" | "South Showroom";
  unitPrice: number;
  quantity: number;
  reorderPoint: number;
}

export interface InventoryValidationResult {
  valid: boolean;
  errors: string[];
}

export interface CsvImportRowResult {
  lineNumber: number;
  rawSku: string;
  item?: Omit<InventoryItem, "id">;
  errors: string[];
}

export const INITIAL_SYNTHETIC_INVENTORY: readonly InventoryItem[] = [
  {
    id: "inv-1",
    sku: "HDW-1042-BLK",
    barcode: "061234500101",
    name: "Matte Black Cabinet Pull 128mm",
    category: "Cabinet Hardware",
    supplier: "Northstar Metals",
    location: "North Depot",
    unitPrice: 8.5,
    quantity: 64,
    reorderPoint: 20,
  },
  {
    id: "inv-2",
    sku: "HDW-1043-BRZ",
    barcode: "061234500102",
    name: "Brushed Bronze Cabinet Pull 128mm",
    category: "Cabinet Hardware",
    supplier: "Northstar Metals",
    location: "South Showroom",
    unitPrice: 9.25,
    quantity: 12,
    reorderPoint: 15,
  },
  {
    id: "inv-3",
    sku: "HNG-2108-SS",
    barcode: "061234500201",
    name: "Soft-Close Concealed Hinge Pair",
    category: "Hinges & Slides",
    supplier: "Ontario Joinery Co.",
    location: "North Depot",
    unitPrice: 14.0,
    quantity: 38,
    reorderPoint: 15,
  },
  {
    id: "inv-4",
    sku: "HNG-2114-HD",
    barcode: "061234500202",
    name: "Full-Extension Drawer Slide 450mm",
    category: "Hinges & Slides",
    supplier: "Ontario Joinery Co.",
    location: "South Showroom",
    unitPrice: 26.75,
    quantity: 6,
    reorderPoint: 10,
  },
  {
    id: "inv-5",
    sku: "FST-3301-ZN",
    barcode: "061234500301",
    name: "Zinc Wood Screw Assortment (200pc)",
    category: "Fasteners",
    supplier: "Great Lakes Fasteners",
    location: "North Depot",
    unitPrice: 16.5,
    quantity: 51,
    reorderPoint: 20,
  },
  {
    id: "inv-6",
    sku: "FST-3319-SS",
    barcode: "061234500302",
    name: "Stainless Deck Screws #8 x 2.5in (100pc)",
    category: "Fasteners",
    supplier: "Great Lakes Fasteners",
    location: "North Depot",
    unitPrice: 21.0,
    quantity: 0,
    reorderPoint: 12,
  },
  {
    id: "inv-7",
    sku: "ADH-4020-CLR",
    barcode: "061234500401",
    name: "Neutral-Cure Silicone Sealant 300ml",
    category: "Adhesives & Sealants",
    supplier: "Maple Bond Supply",
    location: "South Showroom",
    unitPrice: 11.4,
    quantity: 9,
    reorderPoint: 12,
  },
  {
    id: "inv-8",
    sku: "ADH-4025-WHT",
    barcode: "061234500402",
    name: "Acrylic Paintable Caulk 300ml",
    category: "Adhesives & Sealants",
    supplier: "Maple Bond Supply",
    location: "North Depot",
    unitPrice: 6.95,
    quantity: 44,
    reorderPoint: 15,
  },
  {
    id: "inv-9",
    sku: "TLX-5100-MTR",
    barcode: "061234500501",
    name: "Digital Laser Distance Meter 40m",
    category: "Measuring & Tools",
    supplier: "Precision Craft Direct",
    location: "South Showroom",
    unitPrice: 68.0,
    quantity: 7,
    reorderPoint: 5,
  },
  {
    id: "inv-10",
    sku: "TLX-5112-LVL",
    barcode: "061234500502",
    name: "Box Beam Magnetic Level 600mm",
    category: "Measuring & Tools",
    supplier: "Precision Craft Direct",
    location: "North Depot",
    unitPrice: 39.5,
    quantity: 19,
    reorderPoint: 8,
  },
];

export const SAMPLE_IMPORT_CSV = `sku,barcode,name,category,supplier,location,unitPrice,quantity,reorderPoint
HDW-1099-STL,061234500991,Satin Steel Edge Pull 96mm,Cabinet Hardware,Northstar Metals,North Depot,7.75,30,10
HDW-1042-BLK,061234500992,Duplicate SKU Example,Cabinet Hardware,Northstar Metals,North Depot,8.50,15,10
BAD SKU!,12345,Invalid SKU & Barcode Row,Fasteners,Great Lakes Fasteners,South Showroom,-5,10,5
ADH-4090-GRY,061234500993,Polyurethane Construction Adhesive,Adhesives & Sealants,Maple Bond Supply,South Showroom,12.25,22,8`;

export const SKU_REGEX = /^[A-Z0-9][A-Z0-9-]{2,23}$/;
export const BARCODE_REGEX = /^\d{8}$|^\d{12}$|^\d{13}$/;

export function getStockStatus(item: Pick<InventoryItem, "quantity" | "reorderPoint">): StockStatus {
  if (item.quantity <= 0) return "out_of_stock";
  if (item.quantity <= item.reorderPoint) return "low_stock";
  return "in_stock";
}

export function validateInventoryCandidate(
  candidate: Omit<InventoryItem, "id">,
  existingItems: readonly InventoryItem[],
  editingId?: string
): InventoryValidationResult {
  const errors: string[] = [];
  const normalizedSku = candidate.sku.trim().toUpperCase();
  const normalizedBarcode = candidate.barcode.trim();

  if (!SKU_REGEX.test(normalizedSku)) {
    errors.push("SKU must be 3–24 uppercase letters, numbers, or hyphens (e.g. HDW-1099-STL).");
  }
  if (!BARCODE_REGEX.test(normalizedBarcode)) {
    errors.push("Barcode must be an 8, 12, or 13 digit numeric EAN/UPC code.");
  }
  if (!candidate.name.trim() || candidate.name.trim().length < 2) {
    errors.push("Product name is required (at least 2 characters).");
  }
  if (!candidate.category.trim()) {
    errors.push("Category is required.");
  }
  if (!candidate.supplier.trim()) {
    errors.push("Supplier is required.");
  }
  if (!Number.isFinite(candidate.unitPrice) || candidate.unitPrice < 0) {
    errors.push("Unit price must be a non-negative number.");
  }
  if (!Number.isInteger(candidate.quantity) || candidate.quantity < 0) {
    errors.push("Quantity must be a non-negative whole number.");
  }
  if (!Number.isInteger(candidate.reorderPoint) || candidate.reorderPoint < 0) {
    errors.push("Reorder point must be a non-negative whole number.");
  }

  const skuConflict = existingItems.find(
    (item) => item.id !== editingId && item.sku.toUpperCase() === normalizedSku
  );
  if (skuConflict) {
    errors.push(`Duplicate SKU "${normalizedSku}" already exists in the catalog.`);
  }

  const barcodeConflict = existingItems.find(
    (item) => item.id !== editingId && item.barcode === normalizedBarcode
  );
  if (barcodeConflict) {
    errors.push(
      `Duplicate barcode "${normalizedBarcode}" is already assigned to ${barcodeConflict.sku}.`
    );
  }

  return { valid: errors.length === 0, errors };
}

export function findCatalogDuplicates(items: readonly InventoryItem[]): {
  duplicateSkus: string[];
  duplicateBarcodes: string[];
} {
  const skuCounts = new Map<string, number>();
  const barcodeCounts = new Map<string, number>();

  for (const item of items) {
    const skuKey = item.sku.trim().toUpperCase();
    skuCounts.set(skuKey, (skuCounts.get(skuKey) ?? 0) + 1);
    const bcKey = item.barcode.trim();
    barcodeCounts.set(bcKey, (barcodeCounts.get(bcKey) ?? 0) + 1);
  }

  return {
    duplicateSkus: [...skuCounts.entries()].filter(([, c]) => c > 1).map(([k]) => k),
    duplicateBarcodes: [...barcodeCounts.entries()].filter(([, c]) => c > 1).map(([k]) => k),
  };
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function previewCsvImport(
  csvText: string,
  existingItems: readonly InventoryItem[]
): CsvImportRowResult[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    return [
      {
        lineNumber: 1,
        rawSku: "",
        errors: ["CSV must include a header row and at least one product row."],
      },
    ];
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const requiredHeaders = [
    "sku",
    "barcode",
    "name",
    "category",
    "supplier",
    "location",
    "unitprice",
    "quantity",
    "reorderpoint",
  ];
  const missing = requiredHeaders.filter((req) => !headers.includes(req));
  if (missing.length > 0) {
    return [
      {
        lineNumber: 1,
        rawSku: "",
        errors: [`Missing required CSV columns: ${missing.join(", ")}.`],
      },
    ];
  }

  const idx = Object.fromEntries(headers.map((h, i) => [h, i])) as Record<string, number>;
  const results: CsvImportRowResult[] = [];
  const simulatedCatalog: InventoryItem[] = [...existingItems];

  for (let lineIdx = 1; lineIdx < lines.length; lineIdx += 1) {
    const cols = splitCsvLine(lines[lineIdx]);
    const rawSku = (cols[idx.sku] ?? "").toUpperCase();
    const rawLoc = cols[idx.location] ?? "North Depot";
    const location: InventoryItem["location"] =
      rawLoc === "South Showroom" ? "South Showroom" : "North Depot";

    const candidate: Omit<InventoryItem, "id"> = {
      sku: rawSku,
      barcode: cols[idx.barcode] ?? "",
      name: cols[idx.name] ?? "",
      category: cols[idx.category] ?? "",
      supplier: cols[idx.supplier] ?? "",
      location,
      unitPrice: Number(cols[idx.unitprice]),
      quantity: Number(cols[idx.quantity]),
      reorderPoint: Number(cols[idx.reorderpoint]),
    };

    const check = validateInventoryCandidate(candidate, simulatedCatalog);
    if (check.valid) {
      simulatedCatalog.push({ ...candidate, id: `preview-${lineIdx}` });
      results.push({ lineNumber: lineIdx + 1, rawSku, item: candidate, errors: [] });
    } else {
      results.push({ lineNumber: lineIdx + 1, rawSku, errors: check.errors });
    }
  }

  return results;
}

/**
 * Prevents spreadsheet formula injection (CSV/DDE injection) when opening exported
 * CSVs in Excel, LibreOffice Calc, or Google Sheets.
 */
export function sanitizeCsvCell(value: string | number): string {
  const str = String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function exportInventoryToSafeCsv(items: readonly InventoryItem[]): string {
  const header = [
    "sku",
    "barcode",
    "name",
    "category",
    "supplier",
    "location",
    "unitPrice",
    "quantity",
    "reorderPoint",
    "status",
  ].join(",");

  const rows = items.map((item) =>
    [
      item.sku,
      item.barcode,
      item.name,
      item.category,
      item.supplier,
      item.location,
      item.unitPrice.toFixed(2),
      item.quantity,
      item.reorderPoint,
      getStockStatus(item),
    ]
      .map(sanitizeCsvCell)
      .join(",")
  );

  return [header, ...rows].join("\n");
}
