# Questions and Assumptions

## Questions for the council

1. **Data handling:** Which OCR/AI service is approved, and may invoice content leave council systems?
2. **Retention:** How long should uploaded files and extracted results be kept, and who may delete or export them?
3. **Formats:** Are text PDFs, scanned PDFs, JPG, PNG, and rotated or skewed images all required?
4. **Extracted fields:** Which fields are mandatory, and how should missing data be represented?
5. **Confidence:** What confidence threshold or combination of signals should block approval?
6. **Duplicates:** Should duplicate detection use supplier plus invoice number, plus amount, plus date, or another identifier?
7. **Totals:** Are UK VAT, zero-rated VAT, reversals, credits, and currency conversion in scope?
8. **Integration:** Should output go to an existing payment system or remain a review-and-export prototype?
9. **Access:** Is login, role separation, audit history, or two-person approval required?
10. **Accessibility:** Which WCAG level and assistive technologies must the interface support?

## Assumptions carried into the prototype

- The challenge is a time-boxed clerk-facing demonstration, not production accounting software.
- English-language GBP invoices are the initial scope.
- PDF, PNG, and JPG inputs are accepted up to 10 MB.
- Text extraction is mocked and reproducible rather than calling an external AI provider.
- “Approve” is a UI decision only and does not create a payment or write to an external system.
- A supplier and invoice-number pair indicates a duplicate risk.
- Uploaded files are held only for the request and are not written to disk.
- Human review is required where confidence is below 85%, dates are missing, or a validation warning exists.
