import React, { useEffect, useState } from 'react'
import axios from 'axios'
import {
  CButton,
  CCard,
  CCardBody,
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
  CAlert,
  CBadge,
  CTooltip,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { 
  cilCheck, 
  cilX, 
  cilUser, 
  cilEnvelopeOpen, 
  cilDescription,
  cilInbox
} from '@coreui/icons'

const API = 'http://localhost:8088/api'

const UserRequest = () => {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchRequests = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${API}/requests`)
      setRequests(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      setError('Failed to fetch requests. Please try again later.')
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchRequests()
  }, [])

  const handleAction = async (id, eventId,action) => {
  
    try {
      await axios.patch(`${API}/${id}/${eventId}/${action}`)
      fetchRequests()
    } catch (error) {
      setError(`Failed to ${action} request. Please try again later.`)
    }
  }

  // Helper for status badge styling
  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED': return 'success';
      case 'REJECTED': return 'danger';
      case 'PENDING': return 'warning';
      default: return 'secondary';
    }
  }

  return (
    <CContainer fluid className="p-0"> {/* Fluid to fit inside parent tabs */}
      <CCard className="border-0 shadow-sm">
        <CCardBody className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className="card-title mb-0 fw-bold text-dark">
              <CIcon icon={cilInbox} className="me-2 text-primary" />
              Participation Requests
            </h4>
            <CButton color="light" size="sm" onClick={fetchRequests}>
              Refresh
            </CButton>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <CSpinner color="primary" variant="grow"/>
              <p className="text-muted mt-2">Loading requests...</p>
            </div>
          ) : error ? (
            <CAlert color="danger" className="d-flex align-items-center">
              <CIcon icon={cilX} className="flex-shrink-0 me-2" width={24} height={24} />
              <div>{error}</div>
            </CAlert>
          ) : requests.length === 0 ? (
            <div className="text-center py-5 bg-light rounded-3">
              <CIcon icon={cilEnvelopeOpen} size="4xl" className="text-secondary mb-3" />
              <h5 className="text-muted">No Pending Requests</h5>
              <p className="text-secondary small">When users apply for events, they will appear here.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <CTable hover align="middle" className="mb-0">
                <CTableHead color="light">
                  <CTableRow>
                    <CTableHeaderCell className="text-secondary small text-uppercase">Applicant</CTableHeaderCell>
                    <CTableHeaderCell className="text-secondary small text-uppercase">Event</CTableHeaderCell>
                    <CTableHeaderCell className="text-secondary small text-uppercase" style={{width: '35%'}}>Message</CTableHeaderCell>
                    <CTableHeaderCell className="text-secondary small text-uppercase text-center">Status</CTableHeaderCell>
                    <CTableHeaderCell className="text-secondary small text-uppercase text-end">Actions</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {requests.map((req) => (
                    <CTableRow key={req.id}>
                      {/* Applicant Column (Name + Email) */}
                      <CTableDataCell>
                        <div className="d-flex align-items-center">
                          <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '38px', height: '38px'}}>
                            <CIcon icon={cilUser} />
                          </div>
                          <div>
                            <div className="fw-bold text-dark">{req.userName}</div>
                            <div className="small text-muted">{req.userEmail}</div>
                          </div>
                        </div>
                      </CTableDataCell>

                      {/* Event Name */}
                      <CTableDataCell>
                        <span className="fw-semibold text-primary">{req.eventName}</span>
                      </CTableDataCell>

                      {/* Details / Message */}
                      <CTableDataCell>
                        <div className="text-wrap text-secondary" style={{ fontSize: '0.9rem' }}>
                           <CIcon icon={cilDescription} size="sm" className="me-1 text-muted" />
                           {req.applicationDetails || <span className="fst-italic text-muted">No details provided</span>}
                        </div>
                      </CTableDataCell>

                      {/* Status Badge */}
                      <CTableDataCell className="text-center">
                        <CBadge color={getStatusBadge(req.status)} shape="rounded-pill" className="px-3">
                          {req.status}
                        </CBadge>
                      </CTableDataCell>

                      {/* Actions */}
                      <CTableDataCell className="text-end">
                        {req.status === 'PENDING' ? (
                          <div className="d-flex justify-content-end gap-2">
                            <CTooltip content="Approve Request">
                              <CButton 
                                color="success" 
                                variant="outline" 
                                size="sm" 
                                className="d-flex align-items-center"
                                onClick={() => handleAction(req.id, req.eventId,'approve')}
                              >
                                <CIcon icon={cilCheck} />
                              </CButton>
                            </CTooltip>
                            <CTooltip content="Reject Request">
                              <CButton 
                                color="danger" 
                                variant="outline" 
                                size="sm"
                                className="d-flex align-items-center"
                                onClick={() => handleAction(req.id, req.eventId,'reject')}
                              >
                                <CIcon icon={cilX} />
                              </CButton>
                            </CTooltip>
                          </div>
                        ) : (
                          <span className="text-muted small fst-italic">Completed</span>
                        )}
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </div>
          )}
        </CCardBody>
      </CCard>
    </CContainer>
  )
}

export default UserRequest