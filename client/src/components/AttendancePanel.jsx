import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import LoadingSpinner from './LoadingSpinner';
import { Clock, CheckCircle, LogOut } from 'lucide-react';

export default function AttendancePanel({ user }) {
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const today = new Date().toISOString().split('T')[0];
    api.get(`/api/attendance?date=${today}`)
      .then((r) => {
        const records = r.data.data || [];
        setTodayRecord(records.find((rec) => rec.user_id === user.id) || null);
      })
      .finally(() => setLoading(false));
  }, [user]);

  async function handleCheckIn() {
    setLoading(true);
    try {
      const r = await api.post('/api/attendance/check-in', { user_id: user.id });
      setTodayRecord(r.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckOut() {
    setLoading(true);
    try {
      const r = await api.post('/api/attendance/check-out', { user_id: user.id });
      setTodayRecord(r.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingSpinner size="sm" />;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 text-center space-y-3">
      <Clock size={28} className="mx-auto text-primary" />
      <h3 className="font-semibold text-text-primary">Attendance</h3>

      {todayRecord ? (
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-center gap-2 text-success">
            <CheckCircle size={16} />
            <span className="font-medium">Checked In</span>
          </div>
          <p className="text-text-secondary">
            {new Date(todayRecord.check_in_at).toLocaleTimeString()}
          </p>
          {todayRecord.status === 'checked_in' ? (
            <button
              onClick={handleCheckOut}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg border border-gray-300 text-sm font-medium text-text-primary hover:bg-gray-50 transition-colors"
            >
              <LogOut size={16} />
              Check Out
            </button>
          ) : (
            <p className="text-text-secondary">
              Checked out at {new Date(todayRecord.check_out_at).toLocaleTimeString()}
            </p>
          )}
        </div>
      ) : (
        <button
          onClick={handleCheckIn}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors"
        >
          <Clock size={16} />
          Check In
        </button>
      )}
    </div>
  );
}
