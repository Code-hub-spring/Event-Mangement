package com.eventapplication.controller;

import com.eventapplication.dto.ApplicationResponse;
import com.eventapplication.entity.*;
import com.eventapplication.service.*;

import ch.qos.logback.core.status.Status;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
@RequestMapping("/api")
public class eventApplicationController {

    @Autowired
    private eventApplicationService service;

    
 // Inside your @RestController class
    @PostMapping("/submitInterest")
    
    public ResponseEntity<eventApplication> submitInterest(@RequestBody eventApplication request) {
        return ResponseEntity.ok(service.createRequest(request));
    }


    // Admin: View all requests
    @GetMapping("/requests")
    public List<ApplicationResponse> getAllRequests() {
        return service.getAllAppliedEventsWithUserData();
    }
    
    //
    @GetMapping("/user-applications/{email}")
    public List<ApplicationResponse> getApplicationsByUser(@PathVariable String email) {
        return service.getAppliedEventIdsByEmail(email);
    }

  
    
    
    @GetMapping("/interests")
    public ResponseEntity<List<Long>> getSubmittedEventIds(@RequestParam String email) {
        List<Long> submittedEventIds = service.getAppliedEventIdsByEmail1(email);
        return ResponseEntity.ok(submittedEventIds);
    }

    // Admin: Approve or Reject
    @PatchMapping("/{id}/{eventId}/{action}")
    public ResponseEntity<String> updateStatus(@PathVariable Long id,@PathVariable Long eventId, @PathVariable String action) {
        try {
            String newStatus;
            switch (action.toLowerCase()) {
                case "approve":
                    newStatus = "APPROVED";
                    break;
                case "reject":
                    newStatus = "REJECTED";
                    break;
                default:
                    return ResponseEntity.badRequest().body("Invalid action: " + action);
            }

            // Call the service method to update the status
            service.updateStatus(id, eventId,newStatus);
            return ResponseEntity.ok("Status updated to " + newStatus);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to update status");
        }
    }


}
