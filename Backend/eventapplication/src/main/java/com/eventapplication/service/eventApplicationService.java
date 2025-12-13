package com.eventapplication.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.eventapplication.dto.ApplicationResponse;
import com.eventapplication.entity.Event;
import com.eventapplication.entity.eventApplication;
import com.eventapplication.repository.eventApplicationRepository;

import org.springframework.mail.SimpleMailMessage;//mail pacakages
import org.springframework.mail.javamail.JavaMailSender;

@Service
public class eventApplicationService {

	@Autowired
	private eventApplicationRepository repo;
	@Autowired
	private RestTemplate restTemplate;
	@Autowired
	private JavaMailSender mailSender;
	private String eventURL = "http://localhost:8086/api/events";

	public eventApplication createRequest(eventApplication request) {

		eventApplication saved = repo.save(request);
		// After saving, trigger email
		applicationNotification(saved.getUserEmail(), saved.getUserName(), saved.getEventId()

		);

		return saved;
		// return repo.save(request);
	}

	private void applicationNotification(String userEmail, String userName, Long eventId) {
	    try {

	        // Fetch all events from Event API
	        ResponseEntity<List<Event>> response = restTemplate.exchange(
	                eventURL,
	                HttpMethod.GET,
	                null,
	                new ParameterizedTypeReference<List<Event>>() {}
	        );

	        List<Event> listEvent = response.getBody();
	        if (listEvent == null) {
	            System.out.println("Unable to fetch event details.");
	            return;
	        }

	        // Find the event by ID
	        Event event = listEvent.stream()
	                .filter(e -> e.getId().equals(eventId))
	                .findFirst()
	                .orElse(null);

	        if (event == null) {
	            System.out.println("Event details not found for ID: " + eventId);
	            return;
	        }

	        // Build mail content
	        String mailMessage =
	                "A new event application has been submitted.\n\n" +
	                "Applicant Details:\n" +
	                "=========================\n" +
	                "Name: " + userName + "\n" +
	                "Email: " + userEmail + "\n\n" +

	                "Event Details:\n" +
	                "=========================\n" +
	                "Event ID: " + event.getId() + "\n" +
	                "Event Name: " + event.getName() + "\n" +
	                "Date: " + event.getDate() + "\n" +
	                "Time: " + event.getTime() + "\n" +
	                "Location: " + event.getLocation() + "\n" +
	                "Description: " + event.getDescription() + "\n\n" +

	                "Please review and take necessary action.";

	        SimpleMailMessage message = new SimpleMailMessage();
	        message.setTo("eventmanagement.a999@gmail.com");  // Admin email
	        message.setSubject("New Event Application Received - "+event.getName()+" (Event ID " + eventId+")");
	        message.setText("Dear Admin,\n\n" + mailMessage + "\n\nRegards,\nEvent Manager Team");
	        message.setFrom("eventmanagement.a999@gmail.com");

	        // Send email
	        mailSender.send(message);

	    } catch (Exception e) {
	        System.out.println("Error sending email: " + e.getMessage());
	    }
	}


	@Autowired
	public eventApplicationService(eventApplicationRepository repo, RestTemplate restTemplate) {
		this.repo = repo;
		this.restTemplate = restTemplate;
	}

	public eventApplicationService(eventApplicationRepository repo) {
		this.repo = repo;

	}

	public List<Long> getAppliedEventIdsByEmail1(String email) {
		return repo.findEventIdsByUserEmail(email);
	}

	public List<eventApplication> getAllRequests() {
		return repo.findAllByOrderByIdDesc();
	}

	public List<ApplicationResponse> getAppliedEventIdsByEmail(String userEmail) {
		List<eventApplication> applications = repo.findByUserEmail(userEmail); // Fetch applications for the specific
																				// email

		ResponseEntity<List<Event>> response = restTemplate.exchange(eventURL, HttpMethod.GET, null,
				new ParameterizedTypeReference<List<Event>>() {
				});
		List<Event> listEvent = response.getBody();

		if (listEvent == null) {
			return new ArrayList<>(); // Handle the case where fetching events fails
		}
		Map<Long, Event> eventMap = listEvent.stream().collect(Collectors.toMap(Event::getId, event -> event));

		List<ApplicationResponse> listApplicationResponse = new ArrayList<>();

		applications.forEach(application -> {
			Event event = eventMap.get(application.getEventId());
			if (event != null) {
				ApplicationResponse applicationResponse = new ApplicationResponse();
				applicationResponse.setEventName(event.getName());
				applicationResponse.setEventId(event.getId());
				applicationResponse.setApplicationDetails(application.getApplicationDetails());
				applicationResponse.setStatus(application.getStatus());
				listApplicationResponse.add(applicationResponse);
			}
		});

		return listApplicationResponse;
	}

	public List<ApplicationResponse> getAllAppliedEventsWithUserData() {
		List<eventApplication> applications = repo.findAllByOrderByIdDesc(); // Fetch all applications

		ResponseEntity<List<Event>> eventResponse = restTemplate.exchange(eventURL, HttpMethod.GET, null,
				new ParameterizedTypeReference<List<Event>>() {
				});
		List<Event> listEvent = eventResponse.getBody();

		ResponseEntity<List<Event>> userResponse = restTemplate.exchange(eventURL, // Assuming you have a URL to fetch
																					// all user data
				HttpMethod.GET, null, new ParameterizedTypeReference<List<Event>>() {
				});

		if (listEvent == null) {
			return new ArrayList<>(); // Handle the case where fetching events or users fails
		}

		Map<Long, Event> eventMap = listEvent.stream().collect(Collectors.toMap(Event::getId, event -> event));
		List<ApplicationResponse> listApplicationResponse = new ArrayList<>();

		applications.forEach(application -> {
			Event event = eventMap.get(application.getEventId());

			if (event != null) {
				ApplicationResponse applicationResponse = new ApplicationResponse();
				applicationResponse.setEventName(event.getName());
				applicationResponse.setId(application.getId());
				applicationResponse.setEventId(application.getEventId());
				applicationResponse.setUserEmail(application.getUserEmail());
				applicationResponse.setUserName(application.getUserName());
				applicationResponse.setApplicationDetails(application.getApplicationDetails());
				applicationResponse.setStatus(application.getStatus());

				listApplicationResponse.add(applicationResponse);
			}
		});

		return listApplicationResponse;
	}

	public Optional<eventApplication> getRequestById(Long id) {
		return repo.findById(id);
	}

	public void updateStatus(Long id,Long eventId, String newStatus) {
		eventApplication application = repo.findById(id)
				.orElseThrow(() -> new RuntimeException("Event application not found"));
		application.setStatus(newStatus); // Update status directly as a String
		String mail = application.getUserEmail();
		String userName = application.getUserName();

		sendApprovalStatusEmail(mail, userName, newStatus, eventId);
		repo.save(application);
	}

	private void sendApprovalStatusEmail(String toEmail, String empName, String status, Long eventId) {
	    try {

	        // Fetch events from Event API
	        ResponseEntity<List<Event>> response = restTemplate.exchange(
	                eventURL,
	                HttpMethod.GET,
	                null,
	                new ParameterizedTypeReference<List<Event>>() {}
	        );

	        List<Event> listEvent = response.getBody();
	        if (listEvent == null) {
	            System.out.println("Unable to fetch event details.");
	            return;
	        }

	        // Find the specific event by ID
	        Event event = listEvent.stream()
	                .filter(e -> e.getId().equals(eventId))
	                .findFirst()
	                .orElse(null);

	        if (event == null) {
	            System.out.println("Event details not found for ID: " + eventId);
	            return;
	        }

	        // Main status message
	        String statusMessage;
	        if (status.equalsIgnoreCase("APPROVED")) {
	            statusMessage = "Your event request has been approved.";
	        } else if (status.equalsIgnoreCase("REJECTED")) {
	            statusMessage = "Your event request has been rejected.";
	        } else {
	            statusMessage = "Your event request status has been updated.";
	        }

	        // Build detailed email content
	        String mailContent =
	                "Dear " + empName + ",\n\n" +
	                statusMessage + "\n\n" +

	                "Event Details:\n" +
	                "========================\n" +
	                "Event Name: " + event.getName() + "\n" +
	                "Event ID: " + event.getId() + "\n" +
	                "Date: " + event.getDate() + "\n" +
	                "Time: " + event.getTime() + "\n" +
	                "Location: " + event.getLocation() + "\n" +
	                "Description: " + event.getDescription() + "\n\n" +

	                "Thank you for showing interest.\n\n" +
	                "Regards,\nEvent Manager Team";

	        // Prepare email
	        SimpleMailMessage message = new SimpleMailMessage();
	        message.setTo(toEmail);
	        message.setSubject("Event Request " + status + " - " + event.getName());
	        message.setText(mailContent);
	        message.setFrom("eventmanagement.a999@gmail.com");
	        // Send email
	        mailSender.send(message);

	    } catch (Exception e) {
	        System.out.println("Error sending email: " + e.getMessage());
	    }
	}


}
