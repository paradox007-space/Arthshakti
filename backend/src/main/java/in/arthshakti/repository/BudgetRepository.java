package in.arthshakti.repository;

import in.arthshakti.domain.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, String> {
    List<Budget> findByUserIdOrderByCategoryNameAsc(String userId);
    Optional<Budget> findByIdAndUserId(String id, String userId);
    Optional<Budget> findByUserIdAndCategoryName(String userId, String categoryName);
}
