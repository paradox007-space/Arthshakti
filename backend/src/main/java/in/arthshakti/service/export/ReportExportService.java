package in.arthshakti.service.export;

import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import in.arthshakti.domain.Transaction;
import in.arthshakti.domain.User;
import in.arthshakti.domain.enums.TransactionType;
import in.arthshakti.dto.report.CategorySummaryDto;
import in.arthshakti.dto.report.ReportSummaryDto;
import in.arthshakti.repository.TransactionRepository;
import in.arthshakti.repository.UserRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.DecimalFormat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@SuppressWarnings("null")
public class ReportExportService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private static final DecimalFormat CURRENCY_FMT = new DecimalFormat("#,##,##0.00");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    public ReportExportService(TransactionRepository transactionRepository, UserRepository userRepository) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    public ReportSummaryDto getReportSummary(String userId, LocalDate startDate, LocalDate endDate, String category, String typeStr) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        LocalDateTime startDt = startDate != null ? startDate.atStartOfDay() : null;
        LocalDateTime endDt = endDate != null ? endDate.atTime(LocalTime.MAX) : null;
        TransactionType type = parseType(typeStr);

        List<Transaction> transactions = transactionRepository.findFiltered(userId, startDt, endDt, category, type);

        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;
        Map<String, BigDecimal> categorySums = new HashMap<>();
        Map<String, Integer> categoryCounts = new HashMap<>();

        for (Transaction t : transactions) {
            if (t.getType() == TransactionType.INCOME) {
                totalIncome = totalIncome.add(t.getAmount());
            } else if (t.getType() == TransactionType.EXPENSE) {
                totalExpense = totalExpense.add(t.getAmount());
                categorySums.merge(t.getCategory(), t.getAmount(), BigDecimal::add);
                categoryCounts.merge(t.getCategory(), 1, Integer::sum);
            }
        }

        BigDecimal netSavings = totalIncome.subtract(totalExpense);
        double savingsRate = totalIncome.compareTo(BigDecimal.ZERO) > 0
                ? netSavings.divide(totalIncome, 4, RoundingMode.HALF_UP).doubleValue() * 100.0
                : 0.0;

        final BigDecimal finalTotalExpense = totalExpense;
        List<CategorySummaryDto> catSummaries = categorySums.entrySet().stream().map(e -> {
            double pct = finalTotalExpense.compareTo(BigDecimal.ZERO) > 0
                    ? e.getValue().divide(finalTotalExpense, 4, RoundingMode.HALF_UP).doubleValue() * 100
                    : 0.0;
            return new CategorySummaryDto(
                    e.getKey(),
                    e.getValue(),
                    Math.round(pct * 10.0) / 10.0,
                    categoryCounts.getOrDefault(e.getKey(), 0)
            );
        }).sorted((a, b) -> b.getTotalAmount().compareTo(a.getTotalAmount()))
          .collect(Collectors.toList());

        ReportSummaryDto summary = new ReportSummaryDto();
        summary.setUserId(userId);
        summary.setUserName(user.getFullName());
        summary.setStartDate(startDate);
        summary.setEndDate(endDate);
        summary.setTotalIncome(totalIncome);
        summary.setTotalExpense(totalExpense);
        summary.setNetSavings(netSavings);
        summary.setSavingsRate(Math.round(savingsRate * 10.0) / 10.0);
        summary.setTotalTransactions(transactions.size());
        summary.setCategorySummaries(catSummaries);
        return summary;
    }

    /**
     * Generate an Excel (.xlsx) statement using Apache POI with anti-formula injection safeguards.
     */
    public byte[] generateExcelReport(String userId, LocalDate startDate, LocalDate endDate, String category, String typeStr) {
        ReportSummaryDto summary = getReportSummary(userId, startDate, endDate, category, typeStr);
        User user = userRepository.findById(userId).orElseThrow();

        LocalDateTime startDt = startDate != null ? startDate.atStartOfDay() : null;
        LocalDateTime endDt = endDate != null ? endDate.atTime(LocalTime.MAX) : null;
        TransactionType type = parseType(typeStr);
        List<Transaction> transactions = transactionRepository.findFiltered(userId, startDt, endDt, category, type);

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            CreationHelper createHelper = workbook.getCreationHelper();

            // Styling setup
            org.apache.poi.ss.usermodel.Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerFont.setFontHeightInPoints((short) 11);

            CellStyle titleStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font titleFont = workbook.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 16);
            titleFont.setColor(IndexedColors.DARK_BLUE.getIndex());
            titleStyle.setFont(titleFont);

            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setAlignment(HorizontalAlignment.LEFT);

            CellStyle currencyStyle = workbook.createCellStyle();
            currencyStyle.setDataFormat(createHelper.createDataFormat().getFormat("₹#,##0.00"));

            // Sheet 1: Executive Summary
            Sheet summarySheet = workbook.createSheet("Executive Summary");

            Row r0 = summarySheet.createRow(0);
            Cell c0 = r0.createCell(0);
            c0.setCellValue("ArthShakti Enterprise - Financial Statement");
            c0.setCellStyle(titleStyle);

            Row r1 = summarySheet.createRow(1);
            r1.createCell(0).setCellValue("User: " + sanitizeText(user.getFullName()) + " (" + maskEmail(user.getEmail()) + ")");

            Row r2 = summarySheet.createRow(2);
            String dateRangeText = (startDate != null ? startDate.toString() : "All time") + " to " + (endDate != null ? endDate.toString() : "Present");
            r2.createCell(0).setCellValue("Reporting Period: " + dateRangeText + " | Generated: " + LocalDateTime.now().format(DATE_FMT));

            // Metric Rollups
            Row r4 = summarySheet.createRow(4);
            r4.createCell(0).setCellValue("Metric");
            r4.createCell(1).setCellValue("Amount / Value");
            r4.getCell(0).setCellStyle(headerStyle);
            r4.getCell(1).setCellStyle(headerStyle);

            int sRow = 5;
            sRow = addSummaryRow(summarySheet, sRow, "Total Inflows (Income)", summary.getTotalIncome().doubleValue(), currencyStyle);
            sRow = addSummaryRow(summarySheet, sRow, "Total Outflows (Expenses)", summary.getTotalExpense().doubleValue(), currencyStyle);
            sRow = addSummaryRow(summarySheet, sRow, "Net Retained Savings", summary.getNetSavings().doubleValue(), currencyStyle);

            Row rateRow = summarySheet.createRow(sRow++);
            rateRow.createCell(0).setCellValue("Net Savings Rate (%)");
            rateRow.createCell(1).setCellValue(summary.getSavingsRate() + "%");

            Row countRow = summarySheet.createRow(sRow++);
            countRow.createCell(0).setCellValue("Total Transactions Included");
            countRow.createCell(1).setCellValue(summary.getTotalTransactions());

            // Category Breakdown Table
            sRow++;
            Row catHeader = summarySheet.createRow(sRow++);
            catHeader.createCell(0).setCellValue("Category Name");
            catHeader.createCell(1).setCellValue("Total Outflow");
            catHeader.createCell(2).setCellValue("% of Expenses");
            catHeader.createCell(3).setCellValue("Tx Count");
            for (int i = 0; i < 4; i++) catHeader.getCell(i).setCellStyle(headerStyle);

            for (CategorySummaryDto cat : summary.getCategorySummaries()) {
                Row cr = summarySheet.createRow(sRow++);
                cr.createCell(0).setCellValue(sanitizeText(cat.getCategory()));
                Cell valCell = cr.createCell(1);
                valCell.setCellValue(cat.getTotalAmount().doubleValue());
                valCell.setCellStyle(currencyStyle);
                cr.createCell(2).setCellValue(cat.getPercentage() + "%");
                cr.createCell(3).setCellValue(cat.getTransactionCount());
            }

            for (int i = 0; i < 4; i++) summarySheet.autoSizeColumn(i);

            // Sheet 2: Transaction Ledger
            Sheet txSheet = workbook.createSheet("Transaction Ledger");
            Row th = txSheet.createRow(0);
            String[] cols = {"ID", "Date", "Description", "Merchant", "Category", "Account", "Payment Method", "Type", "Amount", "Status"};
            for (int i = 0; i < cols.length; i++) {
                Cell cell = th.createCell(i);
                cell.setCellValue(cols[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowIdx = 1;
            for (Transaction t : transactions) {
                Row row = txSheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(sanitizeText(t.getId()));
                row.createCell(1).setCellValue(t.getCreatedAt() != null ? t.getCreatedAt().format(DATE_FMT) : "");
                row.createCell(2).setCellValue(sanitizeText(t.getDescription()));
                row.createCell(3).setCellValue(sanitizeText(t.getMerchant() != null ? t.getMerchant() : ""));
                row.createCell(4).setCellValue(sanitizeText(t.getCategory()));
                row.createCell(5).setCellValue(sanitizeText(t.getAccountName()));
                row.createCell(6).setCellValue(t.getPaymentMethod().name());
                row.createCell(7).setCellValue(t.getType().name());

                Cell amtCell = row.createCell(8);
                amtCell.setCellValue(t.getAmount().doubleValue());
                amtCell.setCellStyle(currencyStyle);

                row.createCell(9).setCellValue(t.getStatus().name());
            }

            for (int i = 0; i < cols.length; i++) txSheet.autoSizeColumn(i);

            workbook.write(out);
            return out.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate Excel report: " + e.getMessage(), e);
        }
    }

    /**
     * Generate an official, branded PDF statement using OpenPDF.
     */
    public byte[] generatePdfReport(String userId, LocalDate startDate, LocalDate endDate, String category, String typeStr) {
        ReportSummaryDto summary = getReportSummary(userId, startDate, endDate, category, typeStr);
        User user = userRepository.findById(userId).orElseThrow();

        LocalDateTime startDt = startDate != null ? startDate.atStartOfDay() : null;
        LocalDateTime endDt = endDate != null ? endDate.atTime(LocalTime.MAX) : null;
        TransactionType type = parseType(typeStr);
        List<Transaction> transactions = transactionRepository.findFiltered(userId, startDt, endDt, category, type);

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 40, 40);
            PdfWriter.getInstance(document, out);
            document.open();

            Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, new Color(15, 23, 42));
            Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA, 10, new Color(100, 116, 139));
            Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, new Color(30, 41, 59));
            Font tableHeadFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);
            Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 8, new Color(30, 41, 59));
            Font boldCellFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, new Color(30, 41, 59));

            // Header Banner
            Paragraph brand = new Paragraph("ARTHSHAKTI | Enterprise Smart Finance", brandFont);
            Paragraph sub = new Paragraph("Official Confidential Personal Financial Statement & Ledger", subtitleFont);
            sub.setSpacingAfter(12);
            document.add(brand);
            document.add(sub);

            // User & Period Metadata
            PdfPTable metaTable = new PdfPTable(2);
            metaTable.setWidthPercentage(100);
            metaTable.setSpacingAfter(14);

            String period = (startDate != null ? startDate.toString() : "All-Time") + " to " + (endDate != null ? endDate.toString() : "Present");
            metaTable.addCell(createCleanCell("Account Holder: " + user.getFullName(), boldCellFont));
            metaTable.addCell(createCleanCell("Generated: " + LocalDateTime.now().format(DATE_FMT), cellFont));
            metaTable.addCell(createCleanCell("Masked Email: " + maskEmail(user.getEmail()), cellFont));
            metaTable.addCell(createCleanCell("Statement Period: " + period, cellFont));
            document.add(metaTable);

            // 1. Executive Rollup Table
            Paragraph sec1 = new Paragraph("1. Consolidated Cash Flow Summary", sectionFont);
            sec1.setSpacingAfter(6);
            document.add(sec1);

            PdfPTable summaryTable = new PdfPTable(4);
            summaryTable.setWidthPercentage(100);
            summaryTable.setSpacingAfter(16);

            addHeaderCell(summaryTable, "Total Inflows", tableHeadFont, new Color(16, 185, 129));
            addHeaderCell(summaryTable, "Total Outflows", tableHeadFont, new Color(239, 68, 68));
            addHeaderCell(summaryTable, "Net Retained", tableHeadFont, new Color(14, 165, 233));
            addHeaderCell(summaryTable, "Savings Rate", tableHeadFont, new Color(100, 116, 139));

            summaryTable.addCell(createAmountCell("₹" + CURRENCY_FMT.format(summary.getTotalIncome()), boldCellFont, new Color(16, 185, 129)));
            summaryTable.addCell(createAmountCell("₹" + CURRENCY_FMT.format(summary.getTotalExpense()), boldCellFont, new Color(239, 68, 68)));
            summaryTable.addCell(createAmountCell("₹" + CURRENCY_FMT.format(summary.getNetSavings()), boldCellFont, new Color(14, 165, 233)));
            summaryTable.addCell(createAmountCell(summary.getSavingsRate() + "%", boldCellFont, new Color(71, 85, 105)));
            document.add(summaryTable);

            // 2. Category Outflow Rollup
            if (!summary.getCategorySummaries().isEmpty()) {
                Paragraph sec2 = new Paragraph("2. Category Outflow Breakdown", sectionFont);
                sec2.setSpacingAfter(6);
                document.add(sec2);

                PdfPTable catTable = new PdfPTable(4);
                catTable.setWidthPercentage(100);
                catTable.setWidths(new float[]{40, 25, 20, 15});
                catTable.setSpacingAfter(16);

                addHeaderCell(catTable, "Category Name", tableHeadFont, new Color(30, 41, 59));
                addHeaderCell(catTable, "Outflow Amount", tableHeadFont, new Color(30, 41, 59));
                addHeaderCell(catTable, "Share (%)", tableHeadFont, new Color(30, 41, 59));
                addHeaderCell(catTable, "Tx Count", tableHeadFont, new Color(30, 41, 59));

                boolean alt = false;
                for (CategorySummaryDto cat : summary.getCategorySummaries()) {
                    Color bg = alt ? new Color(248, 250, 252) : Color.WHITE;
                    alt = !alt;
                    catTable.addCell(createTableCell(cat.getCategory(), cellFont, bg, Element.ALIGN_LEFT));
                    catTable.addCell(createTableCell("₹" + CURRENCY_FMT.format(cat.getTotalAmount()), boldCellFont, bg, Element.ALIGN_RIGHT));
                    catTable.addCell(createTableCell(cat.getPercentage() + "%", cellFont, bg, Element.ALIGN_RIGHT));
                    catTable.addCell(createTableCell(String.valueOf(cat.getTransactionCount()), cellFont, bg, Element.ALIGN_CENTER));
                }
                document.add(catTable);
            }

            // 3. Transactions Ledger
            Paragraph sec3 = new Paragraph("3. Detailed Transaction Ledger (" + transactions.size() + " records)", sectionFont);
            sec3.setSpacingAfter(6);
            document.add(sec3);

            PdfPTable txTable = new PdfPTable(5);
            txTable.setWidthPercentage(100);
            txTable.setWidths(new float[]{22, 35, 18, 13, 12});
            txTable.setSpacingAfter(14);

            addHeaderCell(txTable, "Date", tableHeadFont, new Color(30, 41, 59));
            addHeaderCell(txTable, "Description", tableHeadFont, new Color(30, 41, 59));
            addHeaderCell(txTable, "Category", tableHeadFont, new Color(30, 41, 59));
            addHeaderCell(txTable, "Amount", tableHeadFont, new Color(30, 41, 59));
            addHeaderCell(txTable, "Status", tableHeadFont, new Color(30, 41, 59));

            boolean altTx = false;
            for (Transaction t : transactions) {
                Color bg = altTx ? new Color(248, 250, 252) : Color.WHITE;
                altTx = !altTx;

                String dateStr = t.getCreatedAt() != null ? t.getCreatedAt().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")) : "-";
                txTable.addCell(createTableCell(dateStr, cellFont, bg, Element.ALIGN_LEFT));
                txTable.addCell(createTableCell(t.getDescription(), cellFont, bg, Element.ALIGN_LEFT));
                txTable.addCell(createTableCell(t.getCategory(), cellFont, bg, Element.ALIGN_LEFT));

                String sign = t.getType() == TransactionType.INCOME ? "+" : "-";
                Color amtColor = t.getType() == TransactionType.INCOME ? new Color(16, 185, 129) : new Color(239, 68, 68);
                Font f = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, amtColor);
                txTable.addCell(createTableCell(sign + "₹" + CURRENCY_FMT.format(t.getAmount()), f, bg, Element.ALIGN_RIGHT));

                txTable.addCell(createTableCell(t.getStatus().name(), cellFont, bg, Element.ALIGN_CENTER));
            }
            document.add(txTable);

            // Footer Notice
            Paragraph footer = new Paragraph(
                    "Security Notice: This document contains authorized personal financial data protected under end-to-end TLS encryption and enterprise zero-trust access controls. Generated by ArthShakti Core Financial Engine.",
                    FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 7, new Color(148, 163, 184))
            );
            document.add(footer);

            document.close();
            return out.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF report: " + e.getMessage(), e);
        }
    }

    private void addHeaderCell(PdfPTable table, String text, Font font, Color bgColor) {
        PdfPCell c = new PdfPCell(new Phrase(text, font));
        c.setBackgroundColor(bgColor);
        c.setPadding(6);
        c.setHorizontalAlignment(Element.ALIGN_CENTER);
        table.addCell(c);
    }

    private PdfPCell createCleanCell(String text, Font font) {
        PdfPCell c = new PdfPCell(new Phrase(text, font));
        c.setBorder(Rectangle.NO_BORDER);
        c.setPadding(3);
        return c;
    }

    private PdfPCell createTableCell(String text, Font font, Color bg, int align) {
        PdfPCell c = new PdfPCell(new Phrase(text, font));
        c.setBackgroundColor(bg);
        c.setPadding(5);
        c.setHorizontalAlignment(align);
        c.setBorderColor(new Color(226, 232, 240));
        return c;
    }

    private PdfPCell createAmountCell(String text, Font font, Color textColor) {
        Font styled = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, textColor);
        PdfPCell c = new PdfPCell(new Phrase(text, styled));
        c.setPadding(10);
        c.setHorizontalAlignment(Element.ALIGN_CENTER);
        c.setBackgroundColor(new Color(248, 250, 252));
        c.setBorderColor(new Color(226, 232, 240));
        return c;
    }

    private int addSummaryRow(Sheet sheet, int rowIdx, String label, double amount, CellStyle style) {
        Row row = sheet.createRow(rowIdx);
        row.createCell(0).setCellValue(label);
        Cell cell = row.createCell(1);
        cell.setCellValue(amount);
        cell.setCellStyle(style);
        return rowIdx + 1;
    }

    private String sanitizeText(String text) {
        if (text == null) return "";
        // Anti-formula injection protection for spreadsheet exports
        if (text.startsWith("=") || text.startsWith("+") || text.startsWith("-") || text.startsWith("@")) {
            return "'" + text;
        }
        return text;
    }

    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) return email;
        String[] parts = email.split("@");
        String name = parts[0];
        String masked = name.length() > 2 ? name.charAt(0) + "***" + name.charAt(name.length() - 1) : name + "***";
        return masked + "@" + parts[1];
    }

    private TransactionType parseType(String typeStr) {
        if (typeStr == null || typeStr.isBlank() || "ALL".equalsIgnoreCase(typeStr)) return null;
        try {
            return TransactionType.valueOf(typeStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
