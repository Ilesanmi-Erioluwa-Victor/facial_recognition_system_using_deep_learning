import { useRef, useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import LoadingSpinner from './LoadingSpinner';
import { CheckCircle, XCircle, Camera, Upload } from 'lucide-react';
import AttendancePanel from './AttendancePanel';

export default function VerifyPanel() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [step, setStep] = useState('camera');
  const [result, setResult] = useState(null);
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [livenessResult, setLivenessResult] = useState(null);
  const [livenessError, setLivenessError] = useState(null);
  const [cameraError, setCameraError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        if (cancelled) { s.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      } catch {
        if (!cancelled) setCameraError(true);
      }
    })();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  function captureFrame() {
    return new Promise((resolve) => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas) { resolve(null); return; }
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(new File([blob], 'frame.jpg', { type: 'image/jpeg' }));
        } else {
          resolve(null);
        }
      }, 'image/jpeg');
    });
  }

  async function startVerification() {
    setStep('liveness');
    setLivenessError(null);
    setResult(null);
    setVerifiedUser(null);

    const frame1 = await captureFrame();
    if (!frame1) { setLivenessError('Could not capture frame. Please try again.'); setStep('camera'); return; }

    await new Promise((r) => setTimeout(r, 1500));

    const frame2 = await captureFrame();
    if (!frame2) { setLivenessError('Could not capture frame. Please try again.'); setStep('camera'); return; }

    setStep('checking');
    try {
      const livenessData = new FormData();
      livenessData.append('image_open', frame1, 'open.jpg');
      livenessData.append('image_closed', frame2, 'closed.jpg');
      const livenessRes = await api.post('/api/auth/check-liveness', livenessData);

      if (!livenessRes.data.liveness) {
        setLivenessError('Liveness check failed. Please try again and blink naturally.');
        setStep('camera');
        return;
      }
      setLivenessResult(livenessRes.data);

      const verifyData = new FormData();
      verifyData.append('image', frame1);
      const verifyRes = await api.post('/api/auth/verify', verifyData);
      setResult(verifyRes.data);

      if (verifyRes.data.match_status === 'success') {
        setVerifiedUser(verifyRes.data.user);
        setStep('result');
      } else {
        setStep('result');
      }
    } catch (err) {
      setResult({
        match_status: 'error',
        message: err.response?.data?.message || 'Verification failed',
      });
      setStep('result');
    }
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStep('uploading');
    setResult(null);
    setVerifiedUser(null);
    try {
      const data = new FormData();
      data.append('image', file);
      const res = await api.post('/api/auth/verify', data);
      setResult(res.data);
      if (res.data.match_status === 'success') {
        setVerifiedUser(res.data.user);
      }
    } catch (err) {
      setResult({
        match_status: 'error',
        message: err.response?.data?.message || 'Verification failed',
      });
    }
    setStep('result');
  }

  function renderStatus() {
    if (!result) return null;
    const { match_status, match_confidence, user } = result;

    if (match_status === 'success') {
      return (
        <div className="space-y-4">
          <div className="border border-success bg-success/5 rounded-xl p-6 text-center">
            <CheckCircle size={40} className="text-success mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-success">Match Found</h3>
            <p className="text-text-primary mt-1 font-medium">{user?.full_name}</p>
            <p className="text-text-secondary text-sm mt-1">
              Confidence: {(match_confidence * 100).toFixed(1)}%
            </p>
            {livenessResult && (
              <p className="text-xs text-text-secondary mt-2">Liveness: verified (blink detected)</p>
            )}
          </div>
          <AttendancePanel user={verifiedUser} />
        </div>
      );
    }

    if (match_status === 'no_match') {
      return (
        <div className="border border-danger bg-danger/5 rounded-xl p-6 text-center">
          <XCircle size={40} className="text-danger mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-danger">No Match Found</h3>
          <p className="text-text-secondary text-sm mt-1">The captured face does not match any registered user.</p>
        </div>
      );
    }

    return (
      <div className="border border-warning bg-warning/5 rounded-xl p-6 text-center">
        <p className="text-warning font-medium">{result.message || 'An error occurred'}</p>
      </div>
    );
  }

  function renderLoading(message) {
    return (
      <div className="text-center space-y-4 py-8">
        <p className="text-text-primary font-medium">{message}</p>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className={`relative rounded-xl overflow-hidden border-2 bg-gray-100 mx-auto max-w-md ${step === 'camera' ? 'border-primary' : 'border-transparent'}`}>
        <video ref={videoRef} autoPlay muted playsInline className={`w-full h-auto ${step === 'camera' ? '' : 'hidden'}`} />
        {cameraError && step === 'camera' && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 p-4">
            <p className="text-text-secondary text-sm text-center">
              Camera unavailable. Use the file upload below.
            </p>
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {step === 'liveness' && renderLoading('Look at the camera and blink naturally...')}
      {step === 'checking' && renderLoading('Checking liveness...')}
      {step === 'uploading' && renderLoading('Verifying...')}

      {step === 'camera' && (
        <>
          {livenessError && (
            <p className="text-danger text-sm text-center">{livenessError}</p>
          )}

          <div className="flex flex-col items-center gap-3">
            <button
              onClick={startVerification}
              className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary-dark transition-colors"
            >
              <Camera size={18} />
              Start Verification
            </button>
            <label className="inline-flex items-center justify-center gap-2 w-full py-3 min-h-[44px] rounded-lg border border-gray-300 text-sm font-medium text-text-primary hover:bg-gray-50 transition-colors cursor-pointer">
              <Upload size={18} />
              Upload Photo Instead
              <input type="file" accept="image/jpeg,image/png" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </>
      )}

      {step === 'result' && result && (
        <>
          {renderStatus()}
          <button
            onClick={() => { setStep('camera'); setResult(null); setLivenessError(null); setVerifiedUser(null); }}
            className="w-full py-3 min-h-[44px] rounded-lg border border-gray-300 text-text-primary font-medium text-sm hover:bg-gray-50 transition-colors"
          >
            Try Again
          </button>
        </>
      )}
    </div>
  );
}
