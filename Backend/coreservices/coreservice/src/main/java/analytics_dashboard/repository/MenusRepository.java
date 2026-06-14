package analytics_dashboard.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import analytics_dashboard.models.Menus;

@Repository
public interface MenusRepository extends JpaRepository<Menus, Long> {
	
}
