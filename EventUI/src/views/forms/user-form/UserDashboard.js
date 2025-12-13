import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  CButton,
  CCard,
  CCardBody,
  CCardTitle,
  CCardText,
  CCol,
  CContainer,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CSpinner,
  CBadge,
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { 
  cilCalendar, 
  cilLocationPin, 
  cilCheckCircle, 
  cilBriefcase, 
  cilList,
  cilBan,
  cilGrid
} from '@coreui/icons';

const API = 'http://localhost:8086/api';
const eventAPI = 'http://localhost:8088/api';

function UserDashboard() {
  const [events, setEvents] = useState([]);
  const [appliedEventIds, setAppliedEventIds] = useState([]);
  const [userRequests, setUserRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [activeTab, setActiveTab] = useState(1); // State for Tab switching

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchEvents();
    if (user?.email) {
      fetchAppliedEventIds(user.email);
      fetchUserRequests(user.email);
    }
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get(`${API}/events`);
      setEvents(res.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const fetchAppliedEventIds = async (email) => {
    try {
      const res = await axios.get(`${eventAPI}/user-applications/${email}`);
      setAppliedEventIds((res.data.map(application => application.eventId) || []));
    } catch (error) {
      console.error('Error fetching applied event IDs:', error);
    }
  };

  const fetchUserRequests = async (email) => {
    setLoadingRequests(true);
    try {
      const res = await axios.get(`${eventAPI}/user-applications/${email}`);
      setUserRequests(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Error fetching user requests:', error);
    }
    setLoadingRequests(false);
  };

  const handleSubmitInterest = async (eventId) => {
    try {
      const requestBody = {
        eventId,
        userName: user.name,
        userEmail: user.email,
        applicationDetails: 'Interested to participate in the event.',
      };

      await axios.post(`${eventAPI}/submitInterest`, requestBody);
      alert('Interest submitted successfully!');
      setAppliedEventIds([...appliedEventIds, eventId]);
      fetchUserRequests(user.email); // Refresh requests to update the other tab
    } catch (error) {
      console.error('Error submitting interest:', error);
      alert('Failed to submit interest.');
    }
  };

  // Helper to get status color for the table
  const getStatusBadgeColor = (status) => {
    // Keeping semantic colors but they can be customized further if needed
    switch (status) {
      case 'APPROVED': return 'success';
      case 'REJECTED': return 'danger';
      case 'PENDING': return 'warning';
      default: return 'secondary';
    }
  };

  return (
    <CContainer className="py-5 bg-light min-vh-100" fluid>
      <CContainer>
      
        {/* --- Navigation Tabs --- */}
        {/* Tabs background changed to white with subtle shadow */}
        <CNav variant="pills" className="mb-4 bg-white p-2 rounded shadow-sm d-inline-flex">
          <CNavItem>
            <CNavLink
              href="#"
              active={activeTab === 1}
              onClick={(e) => { e.preventDefault(); setActiveTab(1); }}
              className="d-flex align-items-center px-4 text-dark"
            >
              <CIcon icon={cilGrid} className="me-2" />
              Explore Events
            </CNavLink>
          </CNavItem>
          <CNavItem>
            <CNavLink
              href="#"
              active={activeTab === 2}
              onClick={(e) => { e.preventDefault(); setActiveTab(2); }}
              className="d-flex align-items-center px-4 text-dark"
            >
              <CIcon icon={cilList} className="me-2" />
              My Event Requests
              {userRequests.length > 0 && (
                <CBadge color="dark" shape="rounded-pill" className="ms-2"> {/* Badge color changed to dark */}
                  {userRequests.length}
                </CBadge>
              )}
            </CNavLink>
          </CNavItem>
        </CNav>

        {/* --- Tab Content --- */}
        <CTabContent>
          {/* TAB 1: Available Events Grid */}
          <CTabPane role="tabpanel" visible={activeTab === 1} className="fade show">
            <CRow className="g-4">
              {events.map((event) => {
                const isCancelled = event.status === 'CANCELLED';
                const isApplied = appliedEventIds.includes(event.id);

                return (
                  <CCol sm="12" md="6" lg="4" key={event.id}>
                    <CCard 
                      className={`h-100 shadow-sm border-0 border-top border-top-3 ${isCancelled ? 'border-top-danger' : 'border-top-dark'}`} 
                      // Accent border changed from primary to dark 
                    >
                      <CCardBody className="d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <CCardTitle as="h5" className="fw-bold text-dark mb-0">
                            {event.name}
                          </CCardTitle>
                          {isCancelled && (
                            <CBadge color="danger" shape="rounded-pill" className="d-flex align-items-center">
                              <CIcon icon={cilBan} size="sm" className="me-1"/> Cancelled
                            </CBadge>
                          )}
                        </div>

                        <div className="mb-3 text-secondary small">
                          <div className="d-flex align-items-center mb-1">
                            <CIcon icon={cilCalendar} className="me-2 text-dark" /> {/* Icon color changed */}
                            {event.date}
                          </div>
                          <div className="d-flex align-items-center">
                            <CIcon icon={cilLocationPin} className="me-2 text-dark" /> {/* Icon color changed */}
                            {event.location}
                          </div>
                        </div>

                        <CCardText className="text-muted flex-grow-1 border-top pt-3 mt-2">
                          {event.description || "No description provided."}
                        </CCardText>

                        <div className="mt-4">
                          {!isCancelled && !isApplied && (
                            <CButton
                              color="dark" // Button color changed to dark
                              variant="outline"
                              className="w-100 fw-semibold"
                              onClick={() => handleSubmitInterest(event.id)}
                            >
                              Submit Interest
                            </CButton>
                          )}
                          
                          {!isCancelled && isApplied && (
                            <CButton color="success" className="w-100 text-white" disabled>
                              <CIcon icon={cilCheckCircle} className="me-2" />
                               Submitted
                            </CButton>
                          )}

                          {isCancelled && (
                            <CButton color="secondary" className="w-100" disabled>
                              Unavailable
                            </CButton>
                          )}
                        </div>
                      </CCardBody>
                    </CCard>
                  </CCol>
                );
              })}
            </CRow>
          </CTabPane>

          {/* TAB 2: Application History Table */}
          <CTabPane role="tabpanel" visible={activeTab === 2} className="fade show">
            <CCard className="shadow-sm border-0">
              <CCardBody className="p-0">
                {loadingRequests ? (
                  <div className="text-center py-5">
                    <CSpinner color="dark" /> {/* Spinner color changed to dark */}
                  </div>
                ) : userRequests.length === 0 ? (
                  <div className="text-center py-5 text-muted">
                    <CIcon icon={cilList} size="4xl" className="mb-3 text-secondary"/>
                    <p className="mb-0 fs-5">You haven't applied to any events yet.</p>
                    <CButton color="link" onClick={() => setActiveTab(1)} className="text-dark">Browse Events</CButton>
                  </div>
                ) : (
                  <CTable hover responsive align="middle" className="mb-0">
                    <CTableHead color="light">
                      <CTableRow>
                        <CTableHeaderCell className="ps-4 py-3">#</CTableHeaderCell>
                        <CTableHeaderCell className="py-3">Event Name</CTableHeaderCell>
                        <CTableHeaderCell className="py-3">Message Sent</CTableHeaderCell>
                        <CTableHeaderCell className="text-center py-3">Current Status</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {userRequests.map((req, index) => (
                        <CTableRow key={req.id}>
                          <CTableDataCell className="ps-4 text-muted fw-semibold">
                            {index + 1}
                          </CTableDataCell>
                          <CTableDataCell className="fw-bold text-dark"> {/* Text color changed to dark */}
                            {req.eventName}
                          </CTableDataCell>
                          <CTableDataCell className="text-secondary">
                            <small>{req.applicationDetails}</small>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <CBadge 
                              color={getStatusBadgeColor(req.status)} 
                              shape="rounded-pill"
                              className="px-3 py-2"
                            >
                              {req.status}
                            </CBadge>
                          </CTableDataCell>
                        </CTableRow>
                      ))}
                    </CTableBody>
                  </CTable>
                )}
              </CCardBody>
            </CCard>
          </CTabPane>
        </CTabContent>

      </CContainer>
    </CContainer>
  );
}

export default UserDashboard;