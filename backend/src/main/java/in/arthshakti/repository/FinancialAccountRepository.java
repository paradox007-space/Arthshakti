package in.arthshakti.repository;

import in.arthshakti.domain.FinancialAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FinancialAccountRepository extends JpaRepository<FinancialAccount, String> {
    List<FinancialAccount> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<FinancialAccount> findByIdAndUserId(String id, String userId);
}
