package in.arthshakti.service.export;

import in.arthshakti.domain.Transaction;
import in.arthshakti.domain.User;
import in.arthshakti.domain.enums.PaymentMethod;
import in.arthshakti.domain.enums.Role;
import in.arthshakti.domain.enums.TransactionStatus;
import in.arthshakti.domain.enums.TransactionType;
import in.arthshakti.dto.report.ReportSummaryDto;
import in.arthshakti.repository.TransactionRepository;
import in.arthshakti.repository.UserRepository;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.ByteArrayInputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportExportServiceTest {

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ReportExportService reportExportService;

    private User testUser;
    private final String userId = "usr_001";

    @BeforeEach
    void setUp() {
        testUser = new User(userId, "vikram.sharma@arthshakti.in", "hash", "Vikram Sharma", Role.USER, "+919876543210");
    }

    @Test
    @DisplayName("Report Summary: Computes accurate income, expenses, net savings, and category summaries")
    void testGetReportSummary() {
        Transaction inc = new Transaction("tx_1", testUser, "acc_1", "HDFC", "Salary", "TCS", new BigDecimal("125000.00"), TransactionType.INCOME, "Salary", PaymentMethod.NET_BANKING, TransactionStatus.VERIFIED, false, null);
        Transaction exp1 = new Transaction("tx_2", testUser, "acc_1", "HDFC", "=cmd|'calc'!A0", "Merchant", new BigDecimal("25000.00"), TransactionType.EXPENSE, "Food & Dining", PaymentMethod.UPI, TransactionStatus.VERIFIED, false, null);
        Transaction exp2 = new Transaction("tx_3", testUser, "acc_1", "HDFC", "Shopping", "Amazon", new BigDecimal("15000.00"), TransactionType.EXPENSE, "Shopping", PaymentMethod.UPI, TransactionStatus.VERIFIED, false, null);

        when(userRepository.findById(userId)).thenReturn(Optional.of(testUser));
        when(transactionRepository.findFiltered(eq(userId), any(), any(), any(), any()))
                .thenReturn(Arrays.asList(inc, exp1, exp2));

        ReportSummaryDto summary = reportExportService.getReportSummary(userId, LocalDate.of(2026, 10, 1), LocalDate.of(2026, 10, 31), null, null);

        assertNotNull(summary);
        assertEquals(new BigDecimal("125000.00"), summary.getTotalIncome());
        assertEquals(new BigDecimal("40000.00"), summary.getTotalExpense());
        assertEquals(new BigDecimal("85000.00"), summary.getNetSavings());
        assertEquals(68.0, summary.getSavingsRate());
        assertEquals(3, summary.getTotalTransactions());
        assertEquals(2, summary.getCategorySummaries().size());
        assertEquals("Food & Dining", summary.getCategorySummaries().get(0).getCategory());
        assertEquals(62.5, summary.getCategorySummaries().get(0).getPercentage());
    }

    @Test
    @DisplayName("Excel Export: Produces valid POI workbook with sheets and formula injection sanitization")
    void testGenerateExcelReport() throws Exception {
        Transaction t = new Transaction("tx_1", testUser, "acc_1", "HDFC", "=SUM(A1:A10)", "Merchant", new BigDecimal("500.00"), TransactionType.EXPENSE, "Dining", PaymentMethod.UPI, TransactionStatus.VERIFIED, false, null);

        when(userRepository.findById(userId)).thenReturn(Optional.of(testUser));
        when(transactionRepository.findFiltered(eq(userId), any(), any(), any(), any()))
                .thenReturn(Collections.singletonList(t));

        byte[] excelBytes = reportExportService.generateExcelReport(userId, LocalDate.now().minusDays(7), LocalDate.now(), null, null);

        assertNotNull(excelBytes);
        assertTrue(excelBytes.length > 0);

        // Verify valid POI workbook from bytes
        try (Workbook wb = new XSSFWorkbook(new ByteArrayInputStream(excelBytes))) {
            assertNotNull(wb.getSheet("Executive Summary"));
            assertNotNull(wb.getSheet("Transaction Ledger"));

            // Verify anti-formula injection prepend apostrophe
            String description = wb.getSheet("Transaction Ledger").getRow(1).getCell(2).getStringCellValue();
            assertTrue(description.startsWith("'="), "Formula injection must be sanitized with leading apostrophe");
        }
    }

    @Test
    @DisplayName("PDF Export: Produces valid PDF document beginning with %PDF- header")
    void testGeneratePdfReport() {
        Transaction t = new Transaction("tx_1", testUser, "acc_1", "HDFC", "Swiggy Dinner", "Swiggy", new BigDecimal("1200.00"), TransactionType.EXPENSE, "Food", PaymentMethod.UPI, TransactionStatus.VERIFIED, false, null);

        when(userRepository.findById(userId)).thenReturn(Optional.of(testUser));
        when(transactionRepository.findFiltered(eq(userId), any(), any(), any(), any()))
                .thenReturn(Collections.singletonList(t));

        byte[] pdfBytes = reportExportService.generatePdfReport(userId, LocalDate.now().minusDays(15), LocalDate.now(), null, null);

        assertNotNull(pdfBytes);
        assertTrue(pdfBytes.length > 500, "PDF byte array should be non-empty");

        String header = new String(Arrays.copyOfRange(pdfBytes, 0, 5));
        assertEquals("%PDF-", header, "Generated output must be a valid PDF document");
    }
}
