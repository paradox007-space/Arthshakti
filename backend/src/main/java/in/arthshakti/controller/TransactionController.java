package in.arthshakti.controller;

import in.arthshakti.config.UserPrincipal;
import in.arthshakti.dto.transaction.CreateTransactionRequest;
import in.arthshakti.dto.transaction.TransactionDto;
import in.arthshakti.service.transaction.TransactionService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @GetMapping
    public ResponseEntity<List<TransactionDto>> getTransactions(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer limit) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        List<TransactionDto> list = transactionService.getTransactions(
                principal.getId(), type, category, startDate, endDate, search, limit
        );
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionDto> getTransactionById(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        return ResponseEntity.ok(transactionService.getTransactionById(id, principal.getId()));
    }

    @PostMapping
    public ResponseEntity<TransactionDto> createTransaction(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateTransactionRequest request) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        TransactionDto created = transactionService.createTransaction(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransactionDto> updateTransaction(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateTransactionRequest request) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        TransactionDto updated = transactionService.updateTransaction(id, principal.getId(), request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        transactionService.deleteTransaction(id, principal.getId());
        return ResponseEntity.noContent().build();
    }
}

