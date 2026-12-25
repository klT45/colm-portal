import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { RoutePath } from '../types';
import { useAuth } from '../contexts/AuthContext';

export const RequireAuth: React.FC<{
  children: React.ReactNode;
  requireInternal?: boolean;
}> = ({ children, requireInternal }) => {
  const { isAuthenticated, isLoading, isInternal } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to={RoutePath.LOGIN} replace state={{ from: location }} />;
  }

  if (requireInternal && !isInternal()) {
    return <Navigate to={RoutePath.DASHBOARD} replace />;
  }

  return <>{children}</>;
};
