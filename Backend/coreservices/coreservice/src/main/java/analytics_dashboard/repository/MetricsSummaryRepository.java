package analytics_dashboard.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import analytics_dashboard.models.MetricsSummary;

@Repository
public interface MetricsSummaryRepository extends JpaRepository<MetricsSummary, Long> {
}
