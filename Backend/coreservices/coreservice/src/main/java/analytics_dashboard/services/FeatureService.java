package analytics_dashboard.services;

import java.sql.Connection;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import analytics_dashboard.models.Alerts;
import analytics_dashboard.models.MetricsSummary;
import analytics_dashboard.models.SystemConfiguration;
import analytics_dashboard.models.SystemLogs;
import analytics_dashboard.repository.AlertsRepository;
import analytics_dashboard.repository.MetricsSummaryRepository;
import analytics_dashboard.repository.SystemConfigurationRepository;
import analytics_dashboard.repository.SystemLogsRepository;
import javax.sql.DataSource;

@Service
public class FeatureService {

    @Autowired
    JwtService JWT;

    @Autowired
    MetricsSummaryRepository metricsRepository;

    @Autowired
    AlertsRepository alertsRepository;

    @Autowired
    SystemLogsRepository logsRepository;

    @Autowired
    SystemConfigurationRepository configurationRepository;

    @Autowired
    DataSource dataSource;

    private int roleFromToken(String token) throws Exception {
        Map<String, Object> payload =
                JWT.validateJWT(token);

        return Integer.parseInt(
                payload.get("role").toString()
        );
    }

    private boolean isManagerOrAdmin(int role) {
        return role == 2 || role == 3;
    }

    private boolean isAdmin(int role) {
        return role == 3;
    }

    private Map<String, Object> forbidden(String message) {
        Map<String, Object> response =
                new HashMap<>();

        response.put("code", 403);
        response.put("message", message);

        return response;
    }

    private Pageable pageable(int page, int size) {
        return PageRequest.of(
                Math.max(page, 1) - 1,
                Math.max(size, 1)
        );
    }

    public Object getHealth() {
        Map<String, Object> response =
                new HashMap<>();

        Map<String, Object> services =
                new HashMap<>();

        try {
            boolean databaseUp;

            try (Connection connection = dataSource.getConnection()) {
                databaseUp = connection.isValid(2);
            }

            services.put("coreService", "UP");
            services.put("database", databaseUp ? "UP" : "DOWN");

            response.put("code", databaseUp ? 200 : 503);
            response.put("status", databaseUp ? "UP" : "DEGRADED");
            response.put("service", "Spring Boot Core Service");
            response.put("checkedAt", LocalDateTime.now().toString());
            response.put("services", services);
            response.put("metricsCount", metricsRepository.count());
            response.put("alertsCount", alertsRepository.count());
            response.put("logsCount", logsRepository.count());
        } catch (Exception e) {
            services.put("coreService", "UP");
            services.put("database", "DOWN");

            response.put("code", 503);
            response.put("status", "DOWN");
            response.put("service", "Spring Boot Core Service");
            response.put("checkedAt", LocalDateTime.now().toString());
            response.put("services", services);
            response.put("message", e.getMessage());
        }

        return response;
    }

    public Object getMetrics(int page, int size, String token) {
        Map<String, Object> response =
                new HashMap<>();

        try {
            if (!isManagerOrAdmin(roleFromToken(token))) {
                return forbidden("Only managers and admins can view analytics");
            }

            response.put("code", 200);
            response.put("metrics", metricsRepository.findAll(pageable(page, size)).getContent());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    public Object createMetric(MetricsSummary metric, String token) {
        Map<String, Object> response =
                new HashMap<>();

        try {
            if (!isManagerOrAdmin(roleFromToken(token))) {
                return forbidden("Only managers and admins can create analytics metrics");
            }

            if (metric.getTimestamp() == null) {
                metric.setTimestamp(LocalDateTime.now());
            }

            response.put("code", 200);
            response.put("metric", metricsRepository.save(metric));
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    public Object getAlerts(int page, int size, String token) {
        Map<String, Object> response =
                new HashMap<>();

        try {
            if (!isManagerOrAdmin(roleFromToken(token))) {
                return forbidden("Only managers and admins can view alerts");
            }

            response.put("code", 200);
            response.put("alerts", alertsRepository.findAll(pageable(page, size)).getContent());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    public Object createAlert(Alerts alert, String token) {
        Map<String, Object> response =
                new HashMap<>();

        try {
            if (!isManagerOrAdmin(roleFromToken(token))) {
                return forbidden("Only managers and admins can create alerts");
            }

            if (alert.getCreatedAt() == null) {
                alert.setCreatedAt(LocalDateTime.now());
            }

            response.put("code", 200);
            response.put("alert", alertsRepository.save(alert));
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    public Object getLogs(int page, int size, String token) {
        Map<String, Object> response =
                new HashMap<>();

        try {
            if (!isManagerOrAdmin(roleFromToken(token))) {
                return forbidden("Only managers and admins can monitor logs");
            }

            response.put("code", 200);
            response.put("logs", logsRepository.findAll(pageable(page, size)).getContent());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    public Object createLog(SystemLogs log, String token) {
        Map<String, Object> response =
                new HashMap<>();

        try {
            if (!isManagerOrAdmin(roleFromToken(token))) {
                return forbidden("Only managers and admins can create logs");
            }

            response.put("code", 200);
            response.put("log", logsRepository.save(log));
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    public Object getConfiguration(int page, int size, String token) {
        Map<String, Object> response =
                new HashMap<>();

        try {
            if (!isAdmin(roleFromToken(token))) {
                return forbidden("Only admins can view system configuration");
            }

            response.put("code", 200);
            response.put("configuration", configurationRepository.findAll(pageable(page, size)).getContent());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    public Object saveConfiguration(SystemConfiguration configuration, String token) {
        Map<String, Object> response =
                new HashMap<>();

        try {
            if (!isAdmin(roleFromToken(token))) {
                return forbidden("Only admins can update system configuration");
            }

            response.put("code", 200);
            response.put("configuration", configurationRepository.save(configuration));
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }
}
