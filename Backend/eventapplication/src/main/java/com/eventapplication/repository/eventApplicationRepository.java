package com.eventapplication.repository;

import com.eventapplication.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface eventApplicationRepository extends JpaRepository<eventApplication, Long> {
    List<eventApplication> findByEventId(Long eventId);
    List<eventApplication> findByStatus(String status);
    List<eventApplication> findByUserEmail(String email);
	List<Long> findEventIdsByUserEmail(String email);
	List<eventApplication> findAllByOrderByIdDesc();
   
//    @Query("SELECT e.eventId FROM eventApplication e WHERE e.userEmail = :email")
//    List<Long> findEventIdsByUserEmail(@Param("email") String email);


}
