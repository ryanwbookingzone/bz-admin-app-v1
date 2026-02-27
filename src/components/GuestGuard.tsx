import type { FC, ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import useAuth from '../hooks/useAuth';
import { id_to_path } from './dashboard/UserAccess/constants';
import { Utils } from 'src/services/Utils';

interface GuestGuardProps {
  children: ReactNode;
}

const GuestGuard: FC<GuestGuardProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    const isMobileDev = Utils.checkIsMobile();
    if (isMobileDev) {
      return <Navigate to="/app/bookings" />;
    } else if(user.role === 'MGR') {
      let path = "/app/dashboard";
      if(user.permissions && user.permissions.length > 0) {
        path = id_to_path[user.permissions[0].id];
        sessionStorage.setItem("defaultPath", path);
      }
      return <Navigate to={path} />;
    }else {
      return <Navigate to="/app/dashboard" />;
    }
  }

  return <>{children}</>;
};

GuestGuard.propTypes = {
  children: PropTypes.node
};

export default GuestGuard;
