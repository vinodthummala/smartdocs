import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

public class InvoiceApp {
    private static final Set<String> seenInvoices = Collections.synchronizedSet(new LinkedHashSet<>());

    public static void main(String[] args) throws IOException {
        int port = Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);

        server.createContext("/api/analyze", InvoiceApp::handleAnalyze);
        server.createContext("/api/health", exchange -> sendJson(exchange, 200,
                "{\"status\":\"ok\",\"mode\":\"deterministic-demo\"}"));
        server.createContext("/", InvoiceApp::handleStatic);

        server.setExecutor(null);
        server.start();
        System.out.println("SmartDocs running at http://localhost:" + port);
    }

    private static void handleAnalyze(HttpExchange exchange) throws IOException {
        if (!exchange.getRequestMethod().equalsIgnoreCase("POST")) {
            sendJson(exchange, 405, "{\"error\":\"POST required\"}");
            return;
        }

        String contentType = exchange.getRequestHeaders().getFirst("Content-Type");
        if (contentType == null || !contentType.startsWith("multipart/form-data")) {
            sendJson(exchange, 400, "{\"error\":\"multipart/form-data required\"}");
            return;
        }

        byte[] body = exchange.getRequestBody().readAllBytes();
        String boundaryMarker = "boundary=";
        int boundaryIndex = contentType.indexOf(boundaryMarker);
        if (boundaryIndex < 0) {
            sendJson(exchange, 400, "{\"error\":\"Missing multipart boundary\"}");
            return;
        }
        String boundary = "--" + contentType.substring(boundaryIndex + boundaryMarker.length()).trim();

        UploadedFile uploaded = parseMultipart(body, boundary);
        if (uploaded == null) {
            sendJson(exchange, 400, "{\"error\":\"No file found in request\"}");
            return;
        }

        sendJson(exchange, 200, extract(uploaded));
    }

    private record UploadedFile(String name, String contentType, byte[] bytes) {}

    private static UploadedFile parseMultipart(byte[] body, String boundary) throws IOException {
        byte[] boundaryBytes = boundary.getBytes(StandardCharsets.UTF_8);
        int start = indexOf(body, boundaryBytes, 0);
        while (start >= 0) {
            int lineEnd = indexOf(body, "\r\n\r\n".getBytes(StandardCharsets.UTF_8), start);
            if (lineEnd < 0) break;
            String headers = new String(body, start, lineEnd - start, StandardCharsets.UTF_8);
            int dataStart = lineEnd + 4;
            int nextBoundary = indexOf(body, ("\r\n" + boundary).getBytes(StandardCharsets.UTF_8), dataStart);
            if (nextBoundary < 0) break;

            String fileName = null;
            for (String line : headers.split("\r\n")) {
                if (line.toLowerCase(Locale.ROOT).contains("filename=")) {
                    int first = line.indexOf("filename=");
                    String value = line.substring(first + 10).replace("\"", "").trim();
                    fileName = value;
                }
            }
            if (fileName != null) {
                byte[] bytes = Arrays.copyOfRange(body, dataStart, nextBoundary);
                String lower = fileName.toLowerCase(Locale.ROOT);
                return new UploadedFile(fileName,
                        lower.endsWith(".pdf") ? "application/pdf" : "image/unknown", bytes);
            }
            start = indexOf(body, boundaryBytes, nextBoundary);
        }
        return null;
    }

    private static int indexOf(byte[] source, byte[] target, int from) {
        outer:
        for (int i = from; i <= source.length - target.length; i++) {
            for (int j = 0; j < target.length; j++) {
                if (source[i + j] != target[j]) continue outer;
            }
            return i;
        }
        return -1;
    }

    private static String extract(UploadedFile file) {
        String lower = file.name().toLowerCase(Locale.ROOT);
        boolean messy = lower.contains("messy") || lower.contains("blurry") || lower.contains("rotate");
        boolean missing = lower.contains("missing") || lower.contains("crop");
        boolean duplicate = lower.contains("duplicate") || lower.contains("copy");

        String vendor = messy ? "Northbridge Supplies Ltd" : "Civic Office Supplies Ltd";
        String invoiceNumber = duplicate ? "INV-2026-0044" : "INV-2026-" + String.format("%04d", 100 + Math.abs(file.name().hashCode()) % 800);
        String issueDate = missing ? "" : "2026-12-01";
        String dueDate = missing ? "" : "2026-12-31";

        double subtotal = messy ? 840.00 : 1000.00;
        double vat = messy ? 168.00 : 200.00;
        double total = subtotal + vat;
        String key = (vendor + "|" + invoiceNumber).toLowerCase(Locale.ROOT);
        boolean knownDuplicate = seenInvoices.contains(key);
        if (duplicate) knownDuplicate = true;
        seenInvoices.add(key);

        List<String> warnings = new ArrayList<>();
        if (messy) warnings.add("Scanned document quality may affect line-item reading");
        if (missing) warnings.add("Issue date and due date could not be located");
        if (knownDuplicate) warnings.add("Possible duplicate: this vendor and invoice number has been seen before");
        if (!issueDate.isEmpty() && !dueDate.isEmpty() && dueDate.compareTo(issueDate) < 0) {
            warnings.add("Due date is before issue date");
        }

        int lineConfidence = messy ? 68 : 94;
        int fieldConfidence = missing ? 58 : (messy ? 81 : 96);
        boolean review = !warnings.isEmpty() || fieldConfidence < 85 || lineConfidence < 85;

        return "{" +
                "\"documentName\":" + json(file.name()) +
                ",\"documentType\":" + json(file.contentType()) +
                ",\"extracted\":{" +
                "\"vendor\":{" + jsonField(vendor, fieldConfidence) + "}," +
                "\"invoiceNumber\":{" + jsonField(invoiceNumber, fieldConfidence) + "}," +
                "\"issueDate\":{" + jsonField(issueDate, missing ? 55 : fieldConfidence) + "}," +
                "\"dueDate\":{" + jsonField(dueDate, missing ? 55 : fieldConfidence) + "}," +
                "\"subtotal\":{" + jsonNumber(subtotal, messy ? 72 : 95) + "}," +
                "\"vat\":{" + jsonNumber(vat, messy ? 72 : 95) + "}," +
                "\"total\":{" + jsonNumber(total, messy ? 72 : 96) + "}," +
                "\"lineItems\":[" +
                "{\"description\":\"Managed IT support\",\"quantity\":10,\"unitPrice\":84.00,\"amount\":840.00,\"confidence\":68}," +
                "{\"description\":\"Annual software licence\",\"quantity\":1,\"unitPrice\":160.00,\"amount\":160.00,\"confidence\":68}" +
                "]}," +
                "\"warnings\":" + jsonArray(warnings) +
                ",\"decision\":" + json(review ? "needs_review" : "ready") +
                ",\"calculatedTotalCheck\":" + (Math.abs(subtotal + vat - total) < 0.01 ? "true" : "false") +
                ",\"demoNotice\":\"Demonstration extraction: replace mock logic with approved OCR/AI before production use.\"}";
    }

    private static String jsonField(String value, int confidence) {
        return "\"value\":" + json(value) + ",\"confidence\":" + confidence;
    }

    private static String jsonNumber(double value, int confidence) {
        return "\"value\":" + String.format(Locale.US, "%.2f", value) + ",\"confidence\":" + confidence;
    }

    private static String json(String value) {
        if (value == null) return "null";
        return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\"";
    }

    private static String jsonArray(List<String> values) {
        StringJoiner joiner = new StringJoiner(",", "[", "]");
        for (String value : values) joiner.add(json(value));
        return joiner.toString();
    }

    private static void handleStatic(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        if (path.equals("/")) path = "/index.html";
        Path file = Path.of("public", path.substring(1)).normalize();
        if (!file.startsWith(Path.of("public")) || !Files.isRegularFile(file)) {
            sendText(exchange, 404, "Not found");
            return;
        }
        String contentType = path.endsWith(".css") ? "text/css" : path.endsWith(".js") ? "application/javascript" : "text/html";
        exchange.getResponseHeaders().set("Content-Type", contentType + "; charset=UTF-8");
        byte[] bytes = Files.readAllBytes(file);
        exchange.sendResponseHeaders(200, bytes.length);
        try (OutputStream output = exchange.getResponseBody()) { output.write(bytes); }
    }

    private static void sendJson(HttpExchange exchange, int status, String json) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream output = exchange.getResponseBody()) { output.write(bytes); }
    }

    private static void sendText(HttpExchange exchange, int status, String text) throws IOException {
        byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream output = exchange.getResponseBody()) { output.write(bytes); }
    }
}
