import { useState } from 'react';
import WebcamCapture from './WebcamCapture';

export default function RegisterForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ full_name: '', email: '', role: 'student' });
  const [faceFile, setFaceFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const valid = form.full_name && form.email && faceFile;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!valid) return;
    const data = new FormData();
    data.append('full_name', form.full_name);
    data.append('email', form.email);
    data.append('role', form.role);
    data.append('image', faceFile);
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-8 items-start">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Full Name</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-gray-300 bg-white text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
              placeholder="Enter your full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-gray-300 bg-white text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
              placeholder="Enter your email"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-gray-300 bg-white text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">Face Photo</label>
          <WebcamCapture onCapture={(file) => setFaceFile(file)} disabled={loading} />
        </div>
      </div>

      <button
        type="submit"
        disabled={!valid || loading}
        className="w-full py-3 min-h-[44px] rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Processing...' : 'Register'}
      </button>
    </form>
  );
}
