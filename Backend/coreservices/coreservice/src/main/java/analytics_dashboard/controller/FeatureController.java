package analytics_dashboard.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import analytics_dashboard.models.Alerts;
import analytics_dashboard.models.MetricsSummary;
import analytics_dashboard.models.SystemConfiguration;
import analytics_dashboard.models.SystemLogs;
import analytics_dashboard.services.FeatureService;

@RestController
@RequestMapping("/features")
@CrossOrigin("*")
public class FeatureController {

    @Autowired
    FeatureService featureService;

    @GetMapping("/health")
    public Object getHealth() {
        return featureService.getHealth();
    }

    @GetMapping("/analytics/{PAGE}/{SIZE}")
    public Object getMetrics(
            @PathVariable("PAGE") int page,
            @PathVariable("SIZE") int size,
            @RequestHeader("Token") String token
    ) {
        return featureService.getMetrics(page, size, token);
    }

    @PostMapping("/analytics")
    public Object createMetric(
            @RequestBody MetricsSummary metric,
            @RequestHeader("Token") String token
    ) {
        return featureService.createMetric(metric, token);
    }

    @GetMapping("/alerts/{PAGE}/{SIZE}")
    public Object getAlerts(
            @PathVariable("PAGE") int page,
            @PathVariable("SIZE") int size,
            @RequestHeader("Token") String token
    ) {
        return featureService.getAlerts(page, size, token);
    }

    @PostMapping("/alerts")
    public Object createAlert(
            @RequestBody Alerts alert,
            @RequestHeader("Token") String token
    ) {
        return featureService.createAlert(alert, token);
    }

    @GetMapping("/logs/{PAGE}/{SIZE}")
    public Object getLogs(
            @PathVariable("PAGE") int page,
            @PathVariable("SIZE") int size,
            @RequestHeader("Token") String token
    ) {
        return featureService.getLogs(page, size, token);
    }

    @PostMapping("/logs")
    public Object createLog(
            @RequestBody SystemLogs log,
            @RequestHeader("Token") String token
    ) {
        return featureService.createLog(log, token);
    }

    @GetMapping("/configuration/{PAGE}/{SIZE}")
    public Object getConfiguration(
            @PathVariable("PAGE") int page,
            @PathVariable("SIZE") int size,
            @RequestHeader("Token") String token
    ) {
        return featureService.getConfiguration(page, size, token);
    }

    @PostMapping("/configuration")
    public Object saveConfiguration(
            @RequestBody SystemConfiguration configuration,
            @RequestHeader("Token") String token
    ) {
        return featureService.saveConfiguration(configuration, token);
    }
}
