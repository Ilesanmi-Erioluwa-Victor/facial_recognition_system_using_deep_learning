import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/attendance')
      .then((r) => setRecords(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">Attendance Records</h1>

      {records.length === 0 ? (
        <EmptyState title="No attendance records yet" />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-text-secondary">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-text-secondary">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-text-secondary">Check In</th>
                  <th className="text-left px-4 py-3 font-medium text-text-secondary">Check Out</th>
                  <th className="text-left px-4 py-3 font-medium text-text-secondary">Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec) => (
                  <tr key={rec.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="px-4 py-3 text-text-primary font-medium">
                      {rec.users?.full_name || 'Unknown'}
                    </td>
                    <td className="px-4 py-3 text-text-secondary">{rec.attendance_date}</td>
                    <td className="px-4 py-3 text-text-secondary">
                      {new Date(rec.check_in_at).toLocaleTimeString()}
                    </td>
                    <td className="px-4 py-3 text-text-secondary">
                      {rec.check_out_at ? new Date(rec.check_out_at).toLocaleTimeString() : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                        rec.status === 'checked_in'
                          ? 'bg-success/10 text-success'
                          : 'bg-gray-100 text-text-secondary'
                      }`}>
                        {rec.status === 'checked_in' ? 'Active' : 'Completed'}
                      </span>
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
