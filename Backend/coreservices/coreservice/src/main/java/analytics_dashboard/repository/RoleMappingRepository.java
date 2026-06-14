package analytics_dashboard.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import analytics_dashboard.models.RoleMapping;

@Repository
public interface RoleMappingRepository extends JpaRepository<RoleMapping, Long> {

    List<RoleMapping> findByRoleId(Long roleId);
}
