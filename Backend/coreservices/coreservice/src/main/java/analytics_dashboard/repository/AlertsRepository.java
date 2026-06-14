package analytics_dashboard.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import analytics_dashboard.models.Alerts;

@Repository
public interface AlertsRepository extends JpaRepository<Alerts, Long> {
}
