package com.event.repository;

import com.event.entity.*;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Long> {
	List<Event> findAllByOrderByIdDesc();
}
