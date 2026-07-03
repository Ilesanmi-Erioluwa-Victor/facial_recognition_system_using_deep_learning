import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';

const statusBadge = (status) => {
  const map = {
    success: 'bg-success/10 text-success border-success/20',
    failed: 'bg-danger/10 text-danger border-danger/20',
    no_match: 'bg-warning/10 text-warning border-warning/20',
  };
  return map[status] || 'bg-gray-100 text-text-secondary border-gray-200';
};

export default function VerificationLogsTable() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/api/logs')
      .then((r) => setLogs(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (logs.length === 0) return <EmptyState title="No verification logs yet" />;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-4 py-3 font-medium text-text-secondary">Timestamp</th>
              <th className="text-left px-4 py-3 font-medium text-text-secondary">User</th>
              <th className="text-left px-4 py-3 font-medium text-text-secondary">Status</th>
              <th className="text-right px-4 py-3 font-medium text-text-secondary">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                <td className="px-4 py-3 text-text-secondary text-xs">
                  {new Date(log.attempted_at).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-text-primary font-medium">
                  {log.users?.full_name || log.user?.full_name || 'Unknown'}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${statusBadge(log.match_status)}`}>
                    {log.match_status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-text-secondary">
                  {log.match_confidence != null
                    ? `${(log.match_confidence * 100).toFixed(1)}%`
                    : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
