import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';
import AnalyticsCharts from './AnalyticsCharts';
import { Users, Activity, CheckCircle, Search, Download } from 'lucide-react';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalVerifications: 0, successRate: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/users').then((r) => {
        const data = r.data.data || [];
        setUsers(data);
        return data.length;
      }),
      api.get('/api/logs').then((r) => {
        const data = r.data.data || [];
        const total = data.length;
        const success = data.filter((l) => l.match_status === 'success').length;
        return { total, success };
      }),
    ])
      .then(([userCount, { total, success }]) => {
        setStats({
          totalUsers: userCount,
          totalVerifications: total,
          successRate: total ? ((success / total) * 100).toFixed(1) : 0,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(
    (u) =>
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-text-primary">Admin Dashboard</h1>
        <div className="flex gap-2">
          <a
            href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api/attendance/export/attendance`}
            className="inline-flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-lg border border-gray-300 text-sm font-medium text-text-primary hover:bg-gray-50 transition-colors"
          >
            <Download size={16} />
            Attendance CSV
          </a>
          <a
            href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api/attendance/export/logs`}
            className="inline-flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-lg border border-gray-300 text-sm font-medium text-text-primary hover:bg-gray-50 transition-colors"
          >
            <Download size={16} />
            Logs CSV
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-primary/10 text-primary">
            <Users size={22} />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Total Users</p>
            <p className="text-2xl font-bold text-text-primary">{stats.totalUsers}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-secondary/10 text-secondary">
            <Activity size={22} />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Verifications</p>
            <p className="text-2xl font-bold text-text-primary">{stats.totalVerifications}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-success/10 text-success">
            <CheckCircle size={22} />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Success Rate</p>
            <p className="text-2xl font-bold text-text-primary">{stats.successRate}%</p>
          </div>
        </div>
      </div>

      <AnalyticsCharts />

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 min-h-[44px] rounded-lg border border-gray-300 bg-white text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No users found" description="Register a new user to get started." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-text-secondary">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-text-secondary">Email</th>
                  <th className="text-left px-4 py-3 font-medium text-text-secondary">Role</th>
                  <th className="text-left px-4 py-3 font-medium text-text-secondary">Registered</th>
                  <th className="text-right px-4 py-3 font-medium text-text-secondary">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="px-4 py-3 text-text-primary font-medium">{user.full_name}</td>
                    <td className="px-4 py-3 text-text-secondary">{user.email}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                        user.role === 'admin'
                          ? 'bg-primary/10 text-primary'
                          : 'bg-gray-100 text-text-secondary'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-text-secondary text-xs">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/dashboard/users/${user.id}`}
                        className="text-primary hover:text-primary-dark text-sm font-medium"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
