import React, { useState, useEffect } from 'react';
import UserRequest from './UserRequest';
import axios from 'axios';
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCardFooter, 
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CFormTextarea,
  CFormLabel,
  CRow,
  CTabContent,
  CTabPane,
  CNav,
  CNavItem,
  CNavLink,
  CBadge, 
  CAlert, 
} from '@coreui/react';
import CIcon from '@coreui/icons-react'; 
import * as icon from '@coreui/icons'; 

const API = 'http://localhost:8086/api';

function FormControl() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({
    name: '',
    date: '',
    time: '',
    location: '',
    description: '',
    id: null,
  });
  const [isAdmin, setIsAdmin] = useState(true);
  const [activeTab, setActiveTab] = useState(1); 
  const [loading, setLoading] = useState(false); 
  
  const currentDate = new Date();
  const today = currentDate.toISOString().split('T')[0];
 
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/events`);
      setEvents(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        id: form.id,
        name: form.name,
        date: form.date,
        time: form.time,
        location: form.location,
        description: form.description,
        status: 'ACTIVE',
      };

      if (form.id) {
        await axios.put(`${API}/events/${form.id}`, payload);
      } else {
        await axios.post(`${API}/events`, payload);
      }

      clearForm();
      fetchEvents();
      setActiveTab(1); 
    } catch (error) {
      console.error('Error saving event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event) => {
    setForm({
      id: event.id,
      name: event.name || '',
      date: event.date || '',
      time: event.time || '',
      location: event.location || '',
      description: event.description || '',
    });
    setActiveTab(2); 
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this event?')) return;
    setLoading(true);
    try {
      await axios.patch(`${API}/events/${id}/cancel`);
      fetchEvents();
    } catch (error) {
      console.error('Error cancelling event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API}/events/${id}`);
      fetchEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const clearForm = () => {
    setForm({
      name: '',
      date: '',
      time: '',
      location: '',
      description: '',
      id: null,
    });
  };

  // Helper to get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE':
        return 'success'; // Kept green for semantic meaning
      case 'CANCELLED':
        return 'danger'; // Kept red for semantic meaning
      case 'FULL':
        return 'warning'; // Kept yellow for semantic meaning
      default:
        return 'secondary'; // Default changed to gray
    }
  };

  return (
    <CContainer className="mt-4">
     <h1 className="mb-2 text-dark fs-3">Event Fusion Hub 🗓️</h1>

      {isAdmin && (
        // Changed border-primary to simple shadow-lg
        <CCard className="mb-4 shadow-lg border-0">
          <CCardHeader className="bg-dark text-white p-0">
            <CNav variant="pills" role="tablist" className="bg-black p-2">
              <CNavItem>
                <CNavLink
                  active={activeTab === 1}
                  onClick={() => setActiveTab(1)}
                  className="text-white"
                >
                  <CIcon icon={icon.cilList} className="me-2" /> Events Summary
                </CNavLink>
              </CNavItem>
              <CNavItem>
                <CNavLink
                  active={activeTab === 2}
                  onClick={() => setActiveTab(2)}
                  className="text-white"
                >
                  <CIcon icon={icon.cilPlus} className="me-2" /> Create / Modify Event
                </CNavLink>
              </CNavItem>
              <CNavItem>
                <CNavLink
                  active={activeTab === 3}
                  onClick={() => setActiveTab(3)}
                  className="text-white"
                >
                  <CIcon icon={icon.cilUser} className="me-2" /> Participation Requests
                </CNavLink>
              </CNavItem>
            </CNav>
          </CCardHeader>

          <CCardBody className="bg-white">
            <CTabContent>
              {/* Tab 1 - Upcoming Events List */}
              <CTabPane role="tabpanel" visible={activeTab === 1}>
               
                {loading ? (
                  <CAlert color="secondary">Loading events... 🔄</CAlert>
                ) : events.length === 0 ? (
                  <CAlert color="light">No upcoming events found.</CAlert>
                ) : (
                  <CRow xs={{ gutter: 4 }}>
                    {events.map((event) => (
                      <CCol sm="12" md="6" lg="4" key={event.id}>
                        <CCard className="mb-3 h-100 border shadow-sm">
                          <CCardHeader className="d-flex justify-content-between align-items-center bg-light">
                            <h5 className="mb-0 text-dark">{event.name}</h5>
                            <CBadge color={getStatusColor(event.status)} className="py-2 px-3 fs-6">
                              {event.status}
                            </CBadge>
                          </CCardHeader>
                          <CCardBody>
                            <div className="mb-2">
                              <CIcon icon={icon.cilCalendar} className="me-2 text-dark" />
                              <span className="fw-semibold text-secondary">Date:</span> {event.date}
                            </div>
                            <div className="mb-2">
                              <CIcon icon={icon.cilClock} className="me-2 text-dark" />
                              <span className="fw-semibold text-secondary">Time:</span> {event.time}
                            </div>
                            <div className="mb-3">
                              <CIcon icon={icon.cilLocationPin} className="me-2 text-dark" />
                              <span className="fw-semibold text-secondary">Location:</span> {event.location}
                            </div>
                            <p className="text-dark border-top pt-3 mt-3">
                              {event.description.substring(0, 100)}...
                            </p>
                          </CCardBody>
                          {isAdmin && (
                            <CCardFooter className="d-flex gap-2 justify-content-end bg-light">
                              {event.status !== 'CANCELLED' && (
                                <CButton size="sm" color="dark" variant="outline" onClick={() => handleEdit(event)}>
                                  <CIcon icon={icon.cilPencil} className="me-1" /> Edit
                                </CButton>
                              )}
                              {event.status !== 'CANCELLED' && (
                                <CButton size="sm" color="danger" variant="outline" onClick={() => handleCancel(event.id)}>
                                  <CIcon icon={icon.cilBan} className="me-1" /> Cancel
                                </CButton>
                              )}
                              <CButton size="sm" color="secondary" variant="outline" onClick={() => handleDelete(event.id)}>
                                <CIcon icon={icon.cilTrash} className="me-1" /> Delete
                              </CButton>
                            </CCardFooter>
                          )}
                        </CCard>
                      </CCol>
                    ))}
                  </CRow>
                )}
              </CTabPane>

                {/* Tab 2 - Create / Edit Event Form */}
                <CTabPane role="tabpanel" visible={activeTab === 2}>
                <h3 className="mb-4 text-dark">
                {form.id ? 'Edit Event' : 'Create New Event'}
                </h3>

                <CForm onSubmit={handleSubmit}>
                <CRow className="g-4">

                {/* LEFT COLUMN */}
                <CCol md={6}>
                {/* Title */}
                <div className="mb-3">
                <CFormLabel htmlFor="name" className="text-dark">Title</CFormLabel>
                <CFormInput
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g., Annual Tech Conference"
                required
                />
                </div>

                {/* Date */}
                <div className="mb-3">
                <CFormLabel htmlFor="date" className="text-dark">Date</CFormLabel>
                <CFormInput
                id="date"
                name="date"
                type="date"
                min={today}
                value={form.date}
                onChange={handleChange}
                required
                />
                </div>

                {/* Location */}
                <div className="mb-3">
                <CFormLabel htmlFor="location" className="text-dark">Location</CFormLabel>
                <CFormInput
                id="location"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g., Convention Center, Hall B"
                required
                />
                </div>
                </CCol>

                {/* RIGHT COLUMN */}
                <CCol md={6}>
                {/* Time */}
                <div className="mb-3">
                <CFormLabel htmlFor="time" className="text-dark">Time</CFormLabel>
                <CFormInput
                id="time"
                name="time"
                type="time"
                value={form.time}
                onChange={handleChange}
                required
                />
                </div>

                {/* Description */}
                <div className="mb-3">
                <CFormLabel htmlFor="description" className="text-dark">Description</CFormLabel>
                <CFormTextarea
                id="description"
                name="description"
                rows={8}
                value={form.description}
                onChange={handleChange}
                placeholder="Provide a detailed description of the event..."
                required
                />
                </div>
                </CCol>
                </CRow>

                {/* BUTTONS */}
                <div className="d-flex justify-content-end gap-2 mt-3">
                <CButton color="secondary" variant="outline" onClick={clearForm} disabled={loading}>
                <CIcon icon={icon.cilXCircle} className="me-1" /> Clear
                </CButton>

                <CButton color="dark" type="submit" disabled={loading}>
                {loading ? (
                <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Saving...
                </>
                ) : (
                <>
                <CIcon icon={form.id ? icon.cilSave : icon.cilSend} className="me-1" />
                {form.id ? 'Update Event' : 'Create Event'}
                </>
                )}
                </CButton>
                </div>

                </CForm>
                </CTabPane>


              {/* Tab 3 - User Applications */}
              <CTabPane role="tabpanel" visible={activeTab === 3}>
                {/* Note: UserRequest component styling will need to be updated separately */}
                <UserRequest />
              </CTabPane>
            </CTabContent>
          </CCardBody>
        </CCard>
      )}
      {!isAdmin && (
        <CRow>
          <CCol>
            <h3 className="mb-3 text-dark">Upcoming Events</h3>
            <p className='text-secondary'>Non-Admin view content...</p>
          </CCol>
        </CRow>
      )}
    </CContainer>
  );
}

export default FormControl;