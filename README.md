# SmartDocs Challenge – The Invoice That Almost Got Paid

**Developed by:** Tummala Reddy Vinod  
**Role:** Associate Developer — Early Careers  
**Project:** Smart Invoice Verification System

## 1. The Problem, in My Words

Council accounts teams receive hundreds of supplier invoices every week in PDF and scanned image formats. Currently, clerks manually enter invoice information into payment systems, which increases processing time and introduces risks such as transcription errors, incorrect invoice amounts and duplicate payments.

The objective of this project is to develop a clerk-friendly invoice verification application that reduces manual effort and helps identify potentially incorrect or suspicious invoices before they proceed to payment approval.

The application provides a structured interface for reviewing invoice information, line items, confidence scores and validation warnings. It distinguishes invoices that are ready for approval from those requiring human intervention.

The application supports human decision-making rather than replacing it. Approval confirms the invoice data for the next workflow stage and does not initiate an actual payment.

## 2. Questions and Clarifications

Before designing the application, I identified several areas where clarification from the council would influence the technical implementation and business rules.

No customer responses were available during development, so I proceeded with documented assumptions.

The following questions would help refine the solution:

1. Which OCR or AI service is approved for processing council invoices?
2. Are supplier invoices permitted to be processed using external AI services?
3. Which invoice formats, currencies and languages must the application support?
4. Which invoice fields are mandatory before an invoice can be approved?
5. What confidence threshold should trigger manual verification?
6. Should duplicate detection use vendor name and invoice number, or include additional fields such as amount and invoice date?
7. Should missing information, incorrect totals and duplicate invoices automatically prevent approval?
8. Does the application need to integrate with an existing council payment system?
9. What authentication, audit logging, data retention and security requirements must be followed?
10. How should credit notes, different VAT rates and international invoices be handled?

The answers to these questions would influence the extraction mechanism, validation rules, database design, security controls and overall application architecture.

## 3. Assumptions I Made

- The prototype primarily supports English-language invoices.
- GBP (£) is the default currency.
- Supported file formats are PDF, PNG and JPG.
- The maximum upload size is 10 MB.
- Vendor name and invoice number are used to identify potential duplicate invoices.
- A confidence score below 85% requires human verification.
- Missing mandatory information or validation warnings prevent automatic approval.
- Uploaded documents are processed in memory and are not permanently stored by the backend.
- The current prototype uses deterministic mock extraction to demonstrate the invoice-review workflow.
- Mock extraction scenarios are selected using uploaded filenames rather than actual document contents.
- Confidence scores in the mock implementation are illustrative and do not represent measured OCR accuracy.
- Approval confirms reviewed invoice information and does not execute a financial transaction.
- Production deployment would require an approved document AI service, persistent storage, authentication and audit controls.

## 4. Proposed Solution

The Smart Invoice Verification System provides a centralized interface for uploading, reviewing and validating supplier invoices.

The application workflow consists of the following stages:

1. The clerk uploads a supplier invoice.
2. The Java backend receives and validates the uploaded file.
3. The extraction component returns structured invoice information.
4. The application displays invoice fields, line items and confidence indicators.
5. Validation checks identify missing information and potential duplicate invoices.
6. The clerk reviews the extracted information and corrects errors where necessary.
7. The application distinguishes invoices ready for approval from invoices requiring further review.
8. The clerk approves the reviewed data or marks the invoice for additional verification.

The extraction component currently uses mock data and is designed to be replaced with a real OCR or document AI service.

## 5. Technology Stack

| Technology | Purpose |
|---|---|
| Java 21 | Backend development and business logic |
| Java HTTP Server | HTTP requests and REST-style endpoints |
| HTML5 | Frontend structure |
| CSS3 | Responsive user interface |
| JavaScript | Frontend interactions and API communication |
| JSON | Data exchange between frontend and backend |
| In-memory storage | Prototype duplicate detection |
| Docker | Containerized application execution |
| Git and GitHub | Version control and source code management |

### Why I Chose These Technologies

I selected Core Java because it provides the functionality required to implement the backend without introducing unnecessary framework complexity.

HTML, CSS and vanilla JavaScript were selected to create a lightweight and responsive interface.

The built-in Java HTTP Server allows the application to run without Spring Boot, an external application server or third-party Java dependencies.

This approach prioritizes simplicity, maintainability and ease of execution within the challenge's time constraints.

## 6. Application Architecture

The application follows a simple client-server architecture.

```text
Supplier Invoice
       |
       v
HTML / CSS / JavaScript Frontend
       |
       v
Java HTTP Server
       |
       v
Invoice Upload Validation
       |
       v
Mock Extraction Component
       |
       v
Invoice Validation and Duplicate Detection
       |
       v
Structured JSON Response
       |
       v
Invoice Review Dashboard
       |
       v
Approve Data / Human Review
```

The frontend handles user interaction and communicates with the Java backend through HTTP requests.

The backend handles file uploads, mock extraction, validation, duplicate detection and response generation.

## 7. Features Implemented

### Invoice Upload

- Supports PDF, PNG and JPG files.
- Validates supported file types.
- Rejects files exceeding the configured upload limit.
- Displays processing and loading feedback.

### Invoice Information Extraction

The prototype demonstrates structured extraction of invoice information, including:

- Supplier name
- Invoice number
- Invoice date
- Due date
- Line-item descriptions
- Quantities
- Invoice amounts
- Subtotal
- VAT
- Total amount

The current extraction mechanism uses predefined mock scenarios rather than interpreting actual document contents.

### Confidence Indicators

Confidence indicators help demonstrate how uncertain extracted information could be presented to a clerk.

Low-confidence information is highlighted for human verification.

The displayed confidence values are simulated and are not calibrated AI confidence measurements.

### Duplicate Invoice Detection

The application uses vendor name and invoice number to identify potential duplicate invoices.

Duplicate records are maintained in memory during the application session.

Potential duplicates are flagged for human review rather than automatically proceeding to approval.

### Validation and Human Review

The application demonstrates validation and review scenarios involving:

- Missing invoice information
- Low-confidence extraction
- Potential duplicate invoices
- Messy or cropped documents
- Blurry or rotated invoices

Invoices containing unresolved warnings are directed to human review.

### Invoice Review Dashboard

The responsive dashboard provides:

- Document preview interface
- Editable invoice information
- Editable line items
- Confidence indicators
- Validation warnings
- Search and filtering
- Sorting
- Loading indicators
- Approval and review controls
- Toast notifications

The current document preview is a demonstration preview rather than a complete rendering of the uploaded document.

## 8. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/analyze` | Accepts an uploaded invoice and returns structured mock extraction and validation results |
| GET | `/api/health` | Checks whether the backend server is running |

The frontend communicates with the backend using HTTP requests and JSON responses.

## 9. How to Run the Application

### Prerequisites

- Java JDK 21
- A modern web browser
- Git, if cloning the repository

### Step 1: Download the Project

Download or clone the GitHub repository.

Open a terminal in the project root directory.

### Step 2: Start the Application

For Windows, execute:

```bat
run.bat
```

Alternatively, compile and run the application manually:

```bat
javac -encoding UTF-8 -d out src/InvoiceApp.java
java -cp out InvoiceApp
```

### Step 3: Open the Application

Open the following URL in a browser:

http://localhost:8080

### Step 4: Use the Application

1. Upload a supported invoice file.
2. Wait for the analysis to complete.
3. Review the displayed invoice information.
4. Examine confidence indicators and validation warnings.
5. Correct information where necessary.
6. Approve the data or mark the invoice for human review.

No external API key is required to run the current mock implementation.

## 10. Demonstration Scenarios

The current prototype uses filename-based scenarios to demonstrate different invoice-processing outcomes.

| Filename example | Demonstrated behaviour |
|---|---|
| `invoice.pdf` | Normal invoice scenario |
| `messy_invoice.pdf` | Low-confidence extraction |
| `blurry_invoice.png` | Human review warning |
| `rotated_invoice.jpg` | Scan-quality warning |
| `missing_invoice.pdf` | Missing information |
| `cropped_invoice.png` | Incomplete invoice information |
| `duplicate_invoice.pdf` | Potential duplicate warning |
| `copy_invoice.pdf` | Potential duplicate warning |

These scenarios demonstrate application behaviour and do not represent real OCR or AI extraction accuracy.

## 11. How I Checked It Works

The verification approach focuses on application functionality, file validation, API communication, review decisions and user experience.

Detailed verification evidence is maintained in:

`docs/VERIFICATION.md`

The verification scenarios include:

| Test scenario | Expected behaviour |
|---|---|
| Clean invoice | Displays normal invoice information |
| Messy invoice | Displays low-confidence warning |
| Blurry invoice | Requires human review |
| Missing invoice fields | Prevents approval |
| Duplicate invoice | Displays duplicate warning |
| Rotated invoice | Displays scan-quality warning |
| Oversized file | Rejects the upload |
| Unsupported file format | Rejects the upload |
| Backend health check | Returns server availability |
| Mobile layout | Displays a responsive interface |

Actual observations, failures and limitations are documented separately in the verification log.

### Verification Limitations

The current verification process evaluates the frontend, backend, mock extraction, file validation and review workflow.

It does not establish real OCR accuracy because the current implementation does not interpret the uploaded document contents.

A production-ready solution would require testing against representative anonymized invoices using an approved document extraction service.

## 12. Design Decisions and Trade-offs

### Core Java Instead of a Framework

I chose Core Java to reduce setup complexity and focus on implementing the core requirements within the available development time.

For a larger production application, Spring Boot could provide additional benefits such as dependency injection, security, persistence and automated testing support.

### In-Memory Storage

In-memory storage simplifies the prototype and avoids external database configuration.

However, invoice history is lost when the application restarts. A persistent database would be required for production duplicate detection and audit history.

### Mock Extraction

Mock extraction allows the review workflow and user interface to be demonstrated without sending supplier information to an unapproved external AI provider.

The limitation is that the application cannot currently extract information from arbitrary invoice documents.

Replacing this component with real document AI extraction is the highest-priority technical improvement.

### Human-in-the-Loop Verification

Invoice processing involves financial risk. Therefore, uncertain information and potential duplicates should be reviewed by a clerk rather than automatically approved.

The application is intended to support human judgement, not independently authorize payments.

## 13. How I Used AI Tools

I used AI coding assistance during the development process to support:

- Understanding and breaking down the challenge requirements.
- Planning the application architecture.
- Developing the Java backend.
- Developing HTML, CSS and JavaScript components.
- Improving the interface and responsiveness.
- Identifying potential validation scenarios.
- Debugging implementation issues.
- Preparing verification scenarios.
- Improving project documentation.

AI assistance was used as a development tool rather than a replacement for technical judgement.

The current extraction mechanism uses deterministic mock logic. No real council invoices were uploaded to an external AI service.

AI-generated suggestions and code require review and testing before being considered suitable for production use.

**AI conversation transcript:** [Add conversation share link]

## 14. Known Limitations

- Real OCR and document AI extraction are not currently implemented.
- Extraction scenarios depend on filenames rather than invoice contents.
- Confidence scores are simulated.
- Duplicate records are not persisted across application restarts.
- The document preview is currently a demonstration interface.
- Authentication and role-based authorization are not implemented.
- Persistent audit logging is not implemented.
- Integration with an external payment system is not implemented.
- Automatic recalculation and revalidation after every manual edit require further improvement.
- Production-grade security and accessibility testing remain outstanding.

These limitations are documented to clearly distinguish the prototype's current capabilities from future production requirements.

## 15. What I Would Do Next With More Time

### Real AI-Powered Invoice Extraction

Integrate a council-approved OCR or document AI service to extract information directly from PDF and scanned invoices.

### Improved Validation

Implement additional business rules, including:

- Subtotal verification
- VAT calculation verification
- Total amount verification
- Invoice date validation
- Mandatory-field validation
- Revalidation after manual corrections

### Persistent Database

Introduce PostgreSQL or another approved database to maintain invoice records, duplicate history and approval decisions.

### Security and Authentication

Implement authentication, role-based access, secure file handling, encryption, retention policies and audit logging.

### Automated Testing

Add automated backend tests, API integration tests and browser-based frontend tests.

### Document Preview

Display the actual uploaded PDF or image alongside the extracted information.

### Payment System Integration

Integrate with the council's existing payment system after security approval, business-rule clarification and sandbox testing.

## 16. Project Summary

The Smart Invoice Verification System demonstrates a human-centered approach to invoice processing.

It provides a structured interface for invoice review, confidence visualization, duplicate detection and approval decisions using a lightweight Java backend and responsive web frontend.

The current prototype demonstrates the intended workflow using mock extraction. Real document extraction and persistent financial validation remain necessary before it could be used with actual council invoices.

The primary goal is to reduce manual processing effort while ensuring that uncertain or potentially incorrect invoices receive appropriate human attention.

## 17. Demo and Submission Links

Live application:[http://localhost:8080 ]






---

Developed by Tummala Reddy Vinod for the SmartDocs Associate Developer — Early Careers Challenge.