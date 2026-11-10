package in.arthshakti.controller;

import in.arthshakti.config.UserPrincipal;
import in.arthshakti.dto.ai.AiChatRequest;
import in.arthshakti.dto.ai.AiChatResponse;
import in.arthshakti.service.ai.AiServiceOrchestrator;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiServiceOrchestrator orchestrator;

    public AiController(AiServiceOrchestrator orchestrator) {
        this.orchestrator = orchestrator;
    }

    @PostMapping("/chat")
    public ResponseEntity<AiChatResponse> chat(
            @Valid @RequestBody AiChatRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {

        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        AiChatResponse response = orchestrator.processChat(
                principal.getId(),
                request.getMessage(),
                request.getHistory()
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getStatus(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(orchestrator.getProviderStatus());
    }

    @GetMapping("/tools")
    public ResponseEntity<List<Map<String, String>>> listTools(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<Map<String, String>> tools = new ArrayList<>();
        tools.add(toolInfo("getAccountBalances", "Fetches verified accounts, masked numbers, and liquid capital balances.", "READ_ONLY"));
        tools.add(toolInfo("getSpendingByCategory", "Aggregates expense outflow distribution and top spending drivers.", "READ_ONLY"));
        tools.add(toolInfo("getCashFlowStatement", "Calculates net inflows, outflows, retained savings, and savings rate.", "READ_ONLY"));
        tools.add(toolInfo("getBudgetRunway", "Tracks category budget threshold consumption and alerts on overruns.", "READ_ONLY"));
        tools.add(toolInfo("getSavingsGoals", "Monitors active savings goals, deadlines, and milestone completion percentages.", "READ_ONLY"));
        tools.add(toolInfo("getRecentTransactions", "Inspects latest reconciled ledger entries with payment metadata.", "READ_ONLY"));

        return ResponseEntity.ok(tools);
    }

    private Map<String, String> toolInfo(String name, String description, String accessLevel) {
        Map<String, String> map = new LinkedHashMap<>();
        map.put("name", name);
        map.put("description", description);
        map.put("accessLevel", accessLevel);
        return map;
    }
}
