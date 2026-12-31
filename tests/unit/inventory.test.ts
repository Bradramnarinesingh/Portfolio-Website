import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  INITIAL_SYNTHETIC_INVENTORY,
  SAMPLE_IMPORT_CSV,
  exportInventoryToSafeCsv,
  findCatalogDuplicates,
  getStockStatus,
  previewCsvImport,
  sanitizeCsvCell,
  validateInventoryCandidate,
} from "../../lib/inventory.ts";

describe("Inventory Management validation, CSV preview, and security", () => {
  it("classifies stock status accurately across out, low, and healthy quantities", () => {
    assert.equal(getStockStatus({ quantity: 0, reorderPoint: 10 }), "out_of_stock");
    assert.equal(getStockStatus({ quantity: 10, reorderPoint: 10 }), "low_stock");
    assert.equal(getStockStatus({ quantity: 11, reorderPoint: 10 }), "in_stock");
  });

  it("rejects malformed SKU, invalid barcode, negative price, and duplicate SKU", () => {
    const res = validateInventoryCandidate(
      {
        sku: "bad sku!",
        barcode: "1234",
        name: "Test Item",
        category: "Fasteners",
        supplier: "Great Lakes Fasteners",
        location: "North Depot",
        unitPrice: -2,
        quantity: 5,
        reorderPoint: 2,
      },
      INITIAL_SYNTHETIC_INVENTORY
    );
    assert.equal(res.valid, false);
    assert.ok(res.errors.length >= 3);

    const dup = validateInventoryCandidate(
      {
        sku: "HDW-1042-BLK",
        barcode: "061234500999",
        name: "Duplicate SKU Item",
        category: "Cabinet Hardware",
        supplier: "Northstar Metals",
        location: "North Depot",
        unitPrice: 9.99,
        quantity: 5,
        reorderPoint: 2,
      },
      INITIAL_SYNTHETIC_INVENTORY
    );
    assert.equal(dup.valid, false);
    assert.ok(dup.errors.some((e) => e.includes("Duplicate SKU")));
  });

  it("validates sample CSV import with 2 valid rows and 2 rejected rows", () => {
    const rows = previewCsvImport(SAMPLE_IMPORT_CSV, INITIAL_SYNTHETIC_INVENTORY);
    assert.equal(rows.length, 4);
    assert.equal(rows.filter((r) => r.errors.length === 0).length, 2);
    assert.equal(rows.filter((r) => r.errors.length > 0).length, 2);
  });

  it("neutralizes spreadsheet formula injection characters in CSV exports", () => {
    assert.equal(sanitizeCsvCell("=SUM(A1:A5)"), "'=SUM(A1:A5)");
    assert.equal(sanitizeCsvCell("+cmd|' /C calc'!A0"), "'+cmd|' /C calc'!A0");
    assert.equal(sanitizeCsvCell("-10+20"), "'-10+20");
    assert.equal(sanitizeCsvCell("@HYPERLINK"), "'@HYPERLINK");
    const csv = exportInventoryToSafeCsv([
      {
        ...INITIAL_SYNTHETIC_INVENTORY[0],
        name: "=CMD()",
      },
    ]);
    assert.ok(csv.includes("'=CMD()"));
  });

  it("confirms synthetic seed dataset has zero duplicate SKUs or barcodes", () => {
    const dups = findCatalogDuplicates(INITIAL_SYNTHETIC_INVENTORY);
    assert.deepEqual(dups.duplicateSkus, []);
    assert.deepEqual(dups.duplicateBarcodes, []);
  });
});
