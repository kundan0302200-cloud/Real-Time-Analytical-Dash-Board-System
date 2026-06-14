package analytics_dashboard.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import analytics_dashboard.models.Role;

@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {
}
