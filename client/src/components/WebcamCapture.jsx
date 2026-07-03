import { useRef, useState, useEffect } from 'react';
import { Camera, Upload } from 'lucide-react';

export default function WebcamCapture({ onCapture, disabled }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [captured, setCaptured] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        if (cancelled) { s.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
        setCameraActive(true);
        setCameraError(false);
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

  function stopStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  function handleCapture() {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
        setCaptured(URL.createObjectURL(blob));
        stopStream();
        if (onCapture) onCapture(file);
      }
    }, 'image/jpeg');
  }

  function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCaptured(URL.createObjectURL(file));
    if (onCapture) onCapture(file);
  }

  function reset() {
    setCaptured(null);
    setCameraActive(false);
    setCameraError(false);
    if (onCapture) onCapture(null);
    // restart camera
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        streamRef.current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
        setCameraActive(true);
        setCameraError(false);
      } catch {
        setCameraError(true);
      }
    })();
  }

  return (
    <div className="space-y-4">
      <div className="relative rounded-xl overflow-hidden border-2 border-primary bg-gray-100 mx-auto max-w-md">
        {captured ? (
          <img src={captured} alt="Captured" className="w-full h-auto" />
        ) : (
          <>
            <video ref={videoRef} autoPlay muted playsInline className="w-full h-auto" />
            {cameraError && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100 p-4">
                <p className="text-text-secondary text-sm text-center">
                  Camera unavailable. Use the file upload below.
                </p>
              </div>
            )}
          </>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="flex items-center justify-center gap-3 flex-wrap">
        {captured ? (
          <button
            onClick={reset}
            disabled={disabled}
            className="px-4 py-2 min-h-[44px] rounded-lg border border-gray-300 text-sm font-medium text-text-primary hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Retake
          </button>
        ) : (
          <>
            <button
              onClick={handleCapture}
              disabled={disabled || !cameraActive}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              <Camera size={18} />
              Capture
            </button>
            <label className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg border border-gray-300 text-sm font-medium text-text-primary hover:bg-gray-50 transition-colors cursor-pointer">
              <Upload size={18} />
              Upload
              <input type="file" accept="image/jpeg,image/png" onChange={handleFileUpload} className="hidden" />
            </label>
          </>
        )}
      </div>
    </div>
  );
}
