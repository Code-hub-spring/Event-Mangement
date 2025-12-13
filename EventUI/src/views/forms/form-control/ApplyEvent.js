import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CContainer,
  CRow
} from '@coreui/react';

const API = "http://localhost:8086/api";

function EventList() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get(`${API}/events`);
      setEvents(res.data); // Assuming that the events data is in res.data
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const handleSubmitInterest = async (eventId) => {
    try {
      // Assuming you are submitting interest in the event
      const response = await axios.post(`${API}/submitInterest`, { eventId });
      alert('Interest submitted successfully!');
    } catch (error) {
      console.error('Error submitting interest:', error);
    }
  };

  return (
    <CContainer className="mt-4">
      <h1 className="mb-4">Available Events</h1>
      
      <CRow>
        {events.map((event) => (
          <CCol sm="12" md="6" lg="4" key={event.id}>
            <CCard className="mb-3 shadow-sm">
              <CCardHeader>
                {event.name}
                {event.status === 'CANCELLED' && (
                  <span className="text-danger ms-2">(Cancelled)</span>
                )}
              </CCardHeader>
              <CCardBody>
                <p><strong>Date:</strong> {event.date}</p>
                <p><strong>Location:</strong> {event.location}</p>
                <p><strong>Description:</strong> {event.description}</p>

                <div className="d-flex gap-2 flex-wrap mt-2">
                  {/* Show Submit Interest Button for Available events */}
                  {event.status !== 'CANCELLED' && (
                    <CButton color="primary" onClick={() => handleSubmitInterest(event.id)}>
                      Submit Interest
                    </CButton>
                  )}
                </div>
              </CCardBody>
            </CCard>
          </CCol>
        ))}
      </CRow>
    </CContainer>
  );
}

export default EventList;
