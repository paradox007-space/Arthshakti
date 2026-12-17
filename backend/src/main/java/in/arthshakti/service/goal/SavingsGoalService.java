package in.arthshakti.service.goal;

import in.arthshakti.domain.SavingsGoal;
import in.arthshakti.domain.User;
import in.arthshakti.dto.goal.ContributeGoalRequest;
import in.arthshakti.dto.goal.CreateGoalRequest;
import in.arthshakti.dto.goal.SavingsGoalDto;
import in.arthshakti.exception.ResourceNotFoundException;
import in.arthshakti.repository.SavingsGoalRepository;
import in.arthshakti.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
@SuppressWarnings("null")
public class SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;
    private final UserRepository userRepository;

    public SavingsGoalService(SavingsGoalRepository savingsGoalRepository, UserRepository userRepository) {
        this.savingsGoalRepository = savingsGoalRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<SavingsGoalDto> getGoals(String userId) {
        List<SavingsGoal> list = savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return list.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public SavingsGoalDto createGoal(String userId, CreateGoalRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        String gId = "g_" + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        SavingsGoal goal = new SavingsGoal(
                gId,
                user,
                request.getTitle(),
                request.getTargetAmount(),
                request.getCurrentAmount() != null ? request.getCurrentAmount() : BigDecimal.ZERO,
                request.getDeadline(),
                request.getCategory()
        );

        SavingsGoal saved = savingsGoalRepository.save(goal);
        return mapToDto(saved);
    }

    public SavingsGoalDto contributeToGoal(String id, String userId, ContributeGoalRequest request) {
        SavingsGoal goal = savingsGoalRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Savings goal not found: " + id));

        goal.setCurrentAmount(goal.getCurrentAmount().add(request.getAmount()));
        SavingsGoal saved = savingsGoalRepository.save(goal);
        return mapToDto(saved);
    }

    public void deleteGoal(String id, String userId) {
        SavingsGoal goal = savingsGoalRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Savings goal not found: " + id));
        savingsGoalRepository.delete(goal);
    }

    private SavingsGoalDto mapToDto(SavingsGoal g) {
        double progress = g.getTargetAmount().compareTo(BigDecimal.ZERO) > 0
                ? g.getCurrentAmount().divide(g.getTargetAmount(), 4, RoundingMode.HALF_UP).doubleValue() * 100
                : 0.0;
        progress = Math.round(progress * 10.0) / 10.0;

        return new SavingsGoalDto(
                g.getId(),
                g.getTitle(),
                g.getTargetAmount(),
                g.getCurrentAmount(),
                progress,
                g.getDeadline(),
                g.getCategory()
        );
    }
}

