package in.arthshakti.controller;

import in.arthshakti.config.UserPrincipal;
import in.arthshakti.dto.budget.BudgetDto;
import in.arthshakti.dto.budget.CreateBudgetRequest;
import in.arthshakti.service.budget.BudgetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @GetMapping
    public ResponseEntity<List<BudgetDto>> getBudgets(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String monthYear) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        return ResponseEntity.ok(budgetService.getBudgets(principal.getId(), monthYear));
    }

    @PostMapping
    public ResponseEntity<BudgetDto> createOrUpdateBudget(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateBudgetRequest request) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        BudgetDto result = budgetService.createOrUpdateBudget(principal.getId(), request);
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        budgetService.deleteBudget(id, principal.getId());
        return ResponseEntity.noContent().build();
    }
}

