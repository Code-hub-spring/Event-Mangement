import React, { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  CContainer,
  CHeader,
  CHeaderNav,
  CHeaderToggler,
  CNavItem,
  CButton, // Import CButton for the logout button
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilMenu,cilPowerStandby, cilAccountLogout } from '@coreui/icons'; // Import logout icon
import { useNavigate } from 'react-router-dom'; // Import useNavigate for navigation

import { AppBreadcrumb } from './index';
import { color } from 'chart.js/helpers';

const AppHeader = () => {
  const headerRef = useRef();
  const dispatch = useDispatch();
  const sidebarShow = useSelector((state) => state.sidebarShow);
  const navigate = useNavigate(); // Initialize useNavigate

  useEffect(() => {
    document.addEventListener('scroll', () => {
      headerRef.current &&
        headerRef.current.classList.toggle('shadow-sm', document.documentElement.scrollTop > 0);
    });
  }, []);

  // Get logged-in user name from localStorage
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    // Clear user data from localStorage
    localStorage.removeItem('user');
    // Dispatch a logout action to your Redux store (if you have one)
    dispatch({ type: 'LOGOUT' }); // Replace 'LOGOUT' with your actual action type
    // Redirect the user to the login page
    navigate('/login'); // Replace '/login' with your actual login route
  };

  return (
    <CHeader position="sticky" className="mb-4 p-0" ref={headerRef}>
      <CContainer className="border-bottom px-4" fluid>
        <CHeaderToggler
          onClick={() => dispatch({ type: 'set', sidebarShow: !sidebarShow })}
          style={{ marginInlineStart: '-14px' }}
        >
          <CIcon icon={cilMenu} size="lg" />
        </CHeaderToggler>
        <CHeaderNav className="d-none d-md-flex">
          <CNavItem>
            <h1 style={{ fontSize: '1.8rem',font:'black', fontWeight: 'bold', margin: 0 }}>
            Event Fusion Hub
            </h1>
          </CNavItem>
        </CHeaderNav>
        <CHeaderNav className="align-items-center"> {/* Align items to center vertically */}
          <CNavItem style={{ fontWeight: 'bold', marginRight: '10px' }}>
            {user ? `Welcome, ${user.name}` : ''}
          </CNavItem>
          {user && (
            <CNavItem>
              <CButton color="secondary" onClick={handleLogout} className="ms-2">
                <CIcon icon={cilPowerStandby} size="lg" className="me-2" />
                Logout
              </CButton>
            </CNavItem>
          )}
        </CHeaderNav>
      </CContainer>
      {/* <CContainer className="px-4" fluid>
        <AppBreadcrumb />
      </CContainer> */}
    </CHeader>
  );
};

export default AppHeader;