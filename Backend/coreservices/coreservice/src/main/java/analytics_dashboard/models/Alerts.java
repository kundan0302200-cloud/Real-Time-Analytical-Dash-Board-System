package analytics_dashboard.models;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "alerts")
public class Alerts {
	
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
     Long id;

     String title;

     String severity;

     String message;

     LocalDateTime createdAt;

	 public Long getId() {
		 return id;
	 }

	 public void setId(Long id) {
		 this.id = id;
	 }

	 public String getTitle() {
		 return title;
	 }

	 public void setTitle(String title) {
		 this.title = title;
	 }

	 public String getSeverity() {
		 return severity;
	 }

	 public void setSeverity(String severity) {
		 this.severity = severity;
	 }

	 public String getMessage() {
		 return message;
	 }

	 public void setMessage(String message) {
		 this.message = message;
	 }

	 public LocalDateTime getCreatedAt() {
		 return createdAt;
	 }

	 public void setCreatedAt(LocalDateTime createdAt) {
		 this.createdAt = createdAt;
	 }

	 @Override
	 public String toString() {
		return "Alerts [id=" + id + ", title=" + title + ", severity=" + severity + ", message=" + message
				+ ", createdAt=" + createdAt + "]";
	 }
	
}
