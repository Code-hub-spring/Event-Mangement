// src/_nav.js

import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilNotes,
  cilStar,
  cilUser,
  cilApplications
} from '@coreui/icons'
import { CNavGroup, CNavItem } from '@coreui/react'

// CHANGE: Export a function that accepts the user object
const getNav = (user) => {
  const isAdmin = user?.role === 'ADMIN';
  const isUser = user?.role === 'USER';
  const isLoggedIn = !!user;

  return [
    {
      component: CNavItem,
      visible: isAdmin, // Now uses the dynamic user object
      name: 'Administration Hub',
      to: '/forms/form-control',
      icon: <CIcon icon={cilApplications} customClassName="nav-icon" />,
    },
     
    {
      component: CNavItem,
      visible: isUser, // Now uses the dynamic user object
      name: 'My Event Hub',
      to: '/forms/user-form',
      icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
    },
    {
      component: CNavGroup,
      name: 'Pages',
      icon: <CIcon icon={cilStar} customClassName="nav-icon" />,
      items: [
        {
          component: CNavItem,
          name: 'Login',
          to: '/login',
          visible: !isLoggedIn, // Show if user object is null
        },
      ],
    },
  ];
}

export default getNav