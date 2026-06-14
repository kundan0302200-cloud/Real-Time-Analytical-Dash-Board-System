package analytics_dashboard.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import analytics_dashboard.models.SystemLogs;

@Repository
public interface SystemLogsRepository extends JpaRepository<SystemLogs, Long> {
}
