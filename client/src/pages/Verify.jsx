import VerifyPanel from '../components/VerifyPanel';

export default function Verify() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-text-primary">Identity Verification</h1>
        <p className="text-text-secondary text-sm mt-1">
          Capture a live photo to verify your identity against registered users.
        </p>
      </div>
      <VerifyPanel />
    </div>
  );
}
