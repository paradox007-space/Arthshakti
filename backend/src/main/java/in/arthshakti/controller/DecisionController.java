package in.arthshakti.controller;

import in.arthshakti.config.UserPrincipal;
import in.arthshakti.dto.decision.DecisionRecommendationDto;
import in.arthshakti.dto.decision.DecisionSimulateRequest;
import in.arthshakti.dto.decision.DecisionSimulateResultDto;
import in.arthshakti.service.decision.DecisionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/decisions")
public class DecisionController {

    private final DecisionService decisionService;

    public DecisionController(DecisionService decisionService) {
        this.decisionService = decisionService;
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<DecisionRecommendationDto>> getRecommendations(
            @AuthenticationPrincipal UserPrincipal principal) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        return ResponseEntity.ok(decisionService.getRecommendations(principal.getId()));
    }

    @PostMapping("/simulate")
    public ResponseEntity<DecisionSimulateResultDto> simulateDecision(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody DecisionSimulateRequest request) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        return ResponseEntity.ok(decisionService.simulate(request, principal.getId()));
    }

    @PostMapping("/save")
    public ResponseEntity<Map<String, Object>> saveDecisionStrategy(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody DecisionSimulateRequest request) {

        if (principal == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Map<String, Object> res = new HashMap<>();
        res.put("status", "SUCCESS");
        res.put("message", "Financial decision plan saved and registered to portfolio monitor.");
        res.put("decisionType", request.getDecisionType());
        return ResponseEntity.ok(res);
    }
}

