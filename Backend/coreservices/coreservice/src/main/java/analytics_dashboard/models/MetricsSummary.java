package analytics_dashboard.models;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "metrics_summary")

public class MetricsSummary {
	 @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	     Long id;

	     double cpuUsage;

	     double memoryUsage;

	     int activeUsers;

	     int requestCount;

	     int errorCount;

	     LocalDateTime timestamp;

		 public Long getId() {
			 return id;
		 }

		 public void setId(Long id) {
			 this.id = id;
		 }

		 public double getCpuUsage() {
			 return cpuUsage;
		 }

		 public void setCpuUsage(double cpuUsage) {
			 this.cpuUsage = cpuUsage;
		 }

		 public double getMemoryUsage() {
			 return memoryUsage;
		 }

		 public void setMemoryUsage(double memoryUsage) {
			 this.memoryUsage = memoryUsage;
		 }

		 public int getActiveUsers() {
			 return activeUsers;
		 }

		 public void setActiveUsers(int activeUsers) {
			 this.activeUsers = activeUsers;
		 }

		 public int getRequestCount() {
			 return requestCount;
		 }

		 public void setRequestCount(int requestCount) {
			 this.requestCount = requestCount;
		 }

		 public int getErrorCount() {
			 return errorCount;
		 }

		 public void setErrorCount(int errorCount) {
			 this.errorCount = errorCount;
		 }

		 public LocalDateTime getTimestamp() {
			 return timestamp;
		 }

		 public void setTimestamp(LocalDateTime timestamp) {
			 this.timestamp = timestamp;
		 }

		 @Override
		 public String toString() {
			return "MetricsSummary [id=" + id + ", cpuUsage=" + cpuUsage + ", memoryUsage=" + memoryUsage
					+ ", activeUsers=" + activeUsers + ", requestCount=" + requestCount + ", errorCount=" + errorCount
					+ ", timestamp=" + timestamp + "]";
		 }
	     
	
}
