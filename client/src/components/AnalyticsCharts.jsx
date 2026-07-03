import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import api from '../api/axiosInstance';
import LoadingSpinner from './LoadingSpinner';

export default function AnalyticsCharts() {
  const [dailyData, setDailyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/logs').then((r) => {
      const logs = r.data.data || [];
      const grouped = {};

      logs.forEach((log) => {
        const date = new Date(log.attempted_at).toLocaleDateString();
        if (!grouped[date]) grouped[date] = { date, total: 0, success: 0, failed: 0 };
        grouped[date].total++;
        if (log.match_status === 'success') grouped[date].success++;
        else grouped[date].failed++;
      });

      setDailyData(Object.values(grouped).slice(-14));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (dailyData.length === 0) return null;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-text-primary mb-4">Daily Verifications</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={dailyData}>
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <Bar dataKey="success" fill="#16A34A" name="Success" radius={[4, 4, 0, 0]} />
            <Bar dataKey="failed" fill="#DC2626" name="Failed" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-text-primary mb-4">Verification Trend</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={dailyData}>
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <Line type="monotone" dataKey="total" stroke="#4F46E5" strokeWidth={2} name="Total" />
            <Line type="monotone" dataKey="success" stroke="#16A34A" strokeWidth={2} name="Success" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
