import AdminDashboard from '../components/AdminDashboard';
import VerificationLogsTable from '../components/VerificationLogsTable';

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <AdminDashboard />
      <div>
        <h2 className="text-xl font-bold text-text-primary mb-4">Verification Logs</h2>
        <VerificationLogsTable />
      </div>
    </div>
  );
}
