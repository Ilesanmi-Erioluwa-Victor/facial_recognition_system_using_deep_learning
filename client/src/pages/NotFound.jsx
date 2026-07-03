import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
      <p className="text-lg text-text-secondary mb-6">Page not found</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors"
      >
        <Home size={18} />
        Go Home
      </Link>
    </div>
  );
}
