package com.eventapplication.dto;

import jakarta.persistence.*;


public class ApplicationResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long eventId;
    private String userName;
    private String userEmail;
    private String applicationDetails;
    private String eventName; 
    
    
    public String getEventName() {
		return eventName;
	}

	public void setEventName(String eventName) {
		this.eventName = eventName;
	}

	private String status = "PENDING";  // Change to String and default to "PENDING"

    // No-arg constructor
    public ApplicationResponse() {
    }

    // All-args constructor
    public ApplicationResponse(Long id, Long eventId, String userName, String userEmail, String applicationDetails, String status) {
        this.id = id;
        this.eventId = eventId;
        this.userName = userName;
        this.userEmail = userEmail;
        this.applicationDetails = applicationDetails;
        this.status = status;
    }

    // Getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getApplicationDetails() {
        return applicationDetails;
    }

    public void setApplicationDetails(String applicationDetails) {
        this.applicationDetails = applicationDetails;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    // Optional: toString() for logging/debugging
    @Override
    public String toString() {
        return "EventApplication{" +
                "id=" + id +
                ", eventId=" + eventId +
                ", userName='" + userName + '\'' +
                ", userEmail='" + userEmail + '\'' +
                ", applicationDetails='" + applicationDetails + '\'' +
                ", status='" + status + '\'' +
                '}';
    }
}
