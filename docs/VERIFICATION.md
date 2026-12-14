# Verification log

The prototype currently uses deterministic mock extraction. These scenarios verify the UI, API, duplicate warning, file validation, and honest limitation boundaries. They are repeatable but do not prove OCR accuracy against real documents.

| # | Scenario / filename | Expected outcome | What happened | How checked |
|---|---|---|---|---|
| 1 | `clean-invoice.pdf` | Extract supplier, invoice number, dates, subtotal, VAT and total; show ready status | Ready status, 96% core confidence, £1,000 + £200 = £1,200 | Upload through UI and inspect API response; used exact filename and result fields |
| 2 | `messy-blurry-scan.pdf` | Lower confidence and a scan-quality warning; recommend human review | Needs review, 81% field confidence, 68% line-item confidence, scan warning | Upload through UI and inspect warning/banner |
| 3 | `missing-fields-crop.jpg` | Missing dates and low confidence | Issue/due date blank, 55% date confidence, missing-field warning | Upload through UI and confirm editable date fields remain blank |
| 4 | `duplicate-copy.pdf` | Duplicate vendor/invoice warning | Warning shown and decision changed to needs review | Upload once, rename scenario and upload again, or use duplicate filename |
| 5 | `rotated-invoice.png` | Messy document warning and review route | Needs review and 68% line-item confidence | Upload through UI and inspect status |
| 6 | `large-invoice.pdf` over 10 MB | Reject client-side with clear error | Validation implemented; browser retest pending | Browser DevTools or test file larger than 10 MB |
| 7 | `invoice.exe` | Reject unsupported file type | Validation implemented; browser retest pending | Browser file selector/API attempts |

## Mismatches found during development

- A mock result can look authoritative unless labelled as demonstration data. The UI and README now show the mock-mode notice.
- Confidence was initially separate from the decision; it is now used to force human review below thresholds.
- The early line-item and totals model was not connected to editable totals. This prototype exposes editable fields, but total recalculation from edited values is a next-step improvement.
- Real OCR accuracy was not claimed; all success evidence is for deterministic scenarios.

## Manual checks

- Started the Java server on port 8080.
- Requested `/api/health` and checked the JSON response.
- Uploaded through a browser form, not only direct API calls.
- Checked desktop and mobile layouts.
- Checked that unsupported and oversized files do not call the API.
- Checked that data is not saved to disk.
