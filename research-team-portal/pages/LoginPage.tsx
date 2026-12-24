import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Login } from './Login';
import { RoutePath } from '../types';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname as string | undefined;

  return (
    <Login
      onClose={() => navigate(RoutePath.HOME)}
      onSuccess={() => navigate(from || RoutePath.DASHBOARD)}
    />
  );
};
