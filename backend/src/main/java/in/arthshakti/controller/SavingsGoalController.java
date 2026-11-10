package in.arthshakti.controller;

import in.arthshakti.config.UserPrincipal;
import in.arthshakti.dto.goal.ContributeGoalRequest;
import in.arthshakti.dto.goal.CreateGoalRequest;
import in.arthshakti.dto.goal.SavingsGoalDto;
import in.arthshakti.service.goal.SavingsGoalService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class SavingsGoalController {

    private final SavingsGoalService savingsGoalService;

    public SavingsGoalController(SavingsGoalService savingsGoalService) {
        this.savingsGoalService = savingsGoalService;
    }

    @GetMapping
    public ResponseEntity<List<SavingsGoalDto>> getGoals(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return ResponseEntity.ok(savingsGoalService.getGoals(principal.getId()));
    }

    @PostMapping
    public ResponseEntity<SavingsGoalDto> createGoal(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateGoalRequest request) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        SavingsGoalDto created = savingsGoalService.createGoal(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}/contribute")
    public ResponseEntity<SavingsGoalDto> contributeToGoal(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ContributeGoalRequest request) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        SavingsGoalDto updated = savingsGoalService.contributeToGoal(id, principal.getId(), request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        savingsGoalService.deleteGoal(id, principal.getId());
        return ResponseEntity.noContent().build();
    }
}

