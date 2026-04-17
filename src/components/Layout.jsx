import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  Header,
  HeaderName,
  HeaderNavigation,
  HeaderMenuItem,
  HeaderGlobalBar,
  HeaderGlobalAction,
  SideNav,
  SideNavItems,
  SideNavLink
} from '@carbon/react';
import { Logout, User, Dashboard, Security, UserMultiple, Blockchain } from '@carbon/icons-react';
import { useAuthStore } from '../store/authStore';

function Layout() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login/student');
  };

  return (
    <div>
      <Header aria-label="EdTech Identity Security">
        <HeaderName prefix="EdTech">
          Identity Security Framework
        </HeaderName>
        <HeaderNavigation aria-label="Navigation">
          <HeaderMenuItem onClick={() => navigate('/dashboard')}>
            Dashboard
          </HeaderMenuItem>
          {user?.role === 'student' && (
            <HeaderMenuItem onClick={() => navigate('/courses')}>
              Courses
            </HeaderMenuItem>
          )}
          <HeaderMenuItem onClick={() => navigate('/profile')}>
            Profile
          </HeaderMenuItem>
          {user?.role === 'admin' && (
            <>
              <HeaderMenuItem onClick={() => navigate('/users')}>
                All Users
              </HeaderMenuItem>
              <HeaderMenuItem onClick={() => navigate('/admin/users')}>
                Manage Users
              </HeaderMenuItem>
            </>
          )}
          {user?.role === 'teacher' && (
            <>
              <HeaderMenuItem onClick={() => navigate('/courses')}>
                Browse Courses
              </HeaderMenuItem>
              <HeaderMenuItem onClick={() => navigate('/teacher/courses')}>
                My Courses
              </HeaderMenuItem>
              <HeaderMenuItem onClick={() => navigate('/teacher/students')}>
                Manage Students
              </HeaderMenuItem>
            </>
          )}
          <HeaderMenuItem onClick={() => navigate('/blockchain')}>
            Blockchain
          </HeaderMenuItem>
        </HeaderNavigation>
        <HeaderGlobalBar>
          <HeaderGlobalAction
            aria-label="User Profile"
            tooltipAlignment="end"
            onClick={() => navigate('/profile')}
          >
            <User size={20} />
          </HeaderGlobalAction>
          <HeaderGlobalAction
            aria-label="Logout"
            tooltipAlignment="end"
            onClick={handleLogout}
          >
            <Logout size={20} />
          </HeaderGlobalAction>
        </HeaderGlobalBar>
      </Header>

      <div style={{ marginTop: '3rem', padding: '2rem' }}>
        <Outlet />
      </div>
    </div>
  );
}

export default Layout;
