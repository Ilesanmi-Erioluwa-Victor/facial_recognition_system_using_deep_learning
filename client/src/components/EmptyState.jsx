import { Inbox } from 'lucide-react';

export default function EmptyState({ title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Inbox size={40} className="text-text-secondary/40 mb-3" />
      <p className="text-text-primary font-medium">{title || 'No data found'}</p>
      {description && (
        <p className="text-text-secondary text-sm mt-1">{description}</p>
      )}
    </div>
  );
}
