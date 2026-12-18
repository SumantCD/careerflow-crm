import React from 'react';
import { JobApplication, UserCareerProfile } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Award, AlertOctagon } from 'lucide-react';

interface AnalyticsDashboardProps {
  applications: JobApplication[];
  profile: UserCareerProfile;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ applications, profile }) => {
  const closed = applications.filter(a => a.stage === 'closed');
  const data = [
    { name: 'Enterprise SaaS', win: 2, loss: 1 },
    { name: 'Fintech', win: 1, loss: 2 }
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 space-y-6">
      <div className="bg-white p-6 rounded-2xl border">
        <h2 className="text-xl font-bold flex items-center gap-2"><Award className="w-5 h-5 text-indigo-600" /> Continuous Learning & Post-Mortem Analytics</h2>
        <p className="text-xs text-slate-500 mt-1">Closed Applications: {closed.length}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-5 border rounded-2xl">
          <h3 className="text-xs font-bold uppercase mb-2">Industry Conversion Rates</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="win" fill="#10b981" />
                <Bar dataKey="loss" fill="#94a3b8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 border rounded-2xl">
          <h3 className="text-xs font-bold uppercase mb-2">CareerFlow Memory Bank</h3>
          <div className="space-y-2">
            {profile.cumulativeLearnings.map((l, i) => (
              <div key={i} className="p-2.5 bg-slate-50 border rounded-xl text-xs">{l}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};