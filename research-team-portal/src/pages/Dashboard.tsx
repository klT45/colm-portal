import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { RoutePath } from '../types';

export const Dashboard: React.FC = () => {
  const { user, isInternal } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white border border-slate-200 rounded-none p-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-2 text-slate-600">
          当前用户：<span className="font-medium">{user?.username}</span>
          {user?.email ? <span className="text-slate-400">（{user.email}）</span> : null}
        </p>
        <p className="mt-1 text-slate-600">
          角色：<span className="font-medium">{user?.role}</span>
        </p>

        {isInternal() && (
          <button
            className="mt-6 px-4 py-2 rounded-none bg-slate-900 text-white hover:bg-slate-800"
            onClick={() => navigate(RoutePath.INTERNAL)}
          >
            前往内部页面
          </button>
        )}
      </div>
    </div>
  );
};
