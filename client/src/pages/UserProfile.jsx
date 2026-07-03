import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeft } from 'lucide-react';

export default function UserProfile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/api/users/${id}`)
      .then((r) => setUser(r.data.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner size="lg" />;
  if (!user) return <p className="text-text-secondary text-center py-8">User not found.</p>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h1 className="text-2xl font-bold text-text-primary">{user.full_name}</h1>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-text-secondary">Email</span>
            <p className="text-text-primary font-medium">{user.email}</p>
          </div>
          <div>
            <span className="text-text-secondary">Role</span>
            <p className="text-text-primary font-medium capitalize">{user.role}</p>
          </div>
          <div>
            <span className="text-text-secondary">Registered</span>
            <p className="text-text-primary font-medium">
              {new Date(user.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        {user.signed_image_url && (
          <div>
            <span className="text-text-secondary text-sm">Registered Face</span>
            <img
              src={user.signed_image_url}
              alt="Registered face"
              className="mt-2 w-48 h-48 object-cover rounded-xl border border-gray-200"
            />
          </div>
        )}
      </div>

      {user.verification_logs?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
          <h2 className="font-semibold text-text-primary">Verification History</h2>
          {user.verification_logs.map((log) => (
            <div key={log.id} className="flex items-center justify-between text-sm py-2 border-b border-gray-100 last:border-0">
              <span className="text-text-secondary text-xs">
                {new Date(log.attempted_at).toLocaleString()}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium border ${
                log.match_status === 'success'
                  ? 'bg-success/10 text-success border-success/20'
                  : 'bg-danger/10 text-danger border-danger/20'
              }`}>
                {log.match_status}
              </span>
              <span className="text-text-secondary">
                {log.match_confidence != null
                  ? `${(log.match_confidence * 100).toFixed(1)}%`
                  : '-'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
