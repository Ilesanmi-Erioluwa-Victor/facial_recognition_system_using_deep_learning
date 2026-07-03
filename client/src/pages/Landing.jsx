import { Link } from 'react-router-dom';
import { ScanLine, UserPlus, ShieldCheck, Database } from 'lucide-react';

const features = [
  {
    icon: UserPlus,
    title: 'Face Registration',
    description: 'Register your face with our system by capturing a live photo. Your facial features are converted into a unique biometric signature.',
  },
  {
    icon: ShieldCheck,
    title: 'Identity Verification',
    description: 'Verify your identity in real-time using facial recognition powered by deep learning models running on the server.',
  },
  {
    icon: Database,
    title: 'Secure Storage',
    description: 'Face embeddings and user data are stored securely in Supabase with encrypted storage and Row-Level Security.',
  },
];

export default function Landing() {
  return (
    <div className="space-y-16 py-8">
      <section className="text-center space-y-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 text-primary mb-2">
          <ScanLine size={40} />
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-primary leading-tight">
          Design and Implementation of a Facial Recognition System Using Deep Learning
        </h1>
        <p className="text-text-secondary text-base sm:text-lg max-w-2xl mx-auto">
          A Higher National Diploma final year project demonstrating a complete facial recognition pipeline
          &mdash; from face detection and embedding extraction to identity matching &mdash; using modern web technologies.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary-dark transition-colors"
          >
            <UserPlus size={18} />
            Register Your Face
          </Link>
          <Link
            to="/verify"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-lg border border-gray-300 text-text-primary font-medium text-sm hover:bg-gray-50 transition-colors"
          >
            <ShieldCheck size={18} />
            Verify Identity
          </Link>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        {features.map((f) => (
          <div
            key={f.title}
            className="bg-white rounded-xl border border-gray-200 p-6 text-center space-y-3"
          >
            <div className="inline-flex p-3 rounded-xl bg-primary/10 text-primary">
              <f.icon size={24} />
            </div>
            <h3 className="font-semibold text-text-primary">{f.title}</h3>
            <p className="text-text-secondary text-sm">{f.description}</p>
          </div>
        ))}
      </section>

      <section className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8">
        <h2 className="text-xl font-bold text-text-primary mb-4">System Pipeline</h2>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          {['Face Detection', 'Feature Extraction', 'Identity Matching'].map((step, i) => (
            <div key={step} className="flex items-center gap-3 w-full sm:w-auto">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                {i + 1}
              </span>
              <span className="text-text-primary font-medium">{step}</span>
              {i < 2 && <span className="hidden sm:block text-text-secondary flex-1 text-right">&rarr;</span>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
