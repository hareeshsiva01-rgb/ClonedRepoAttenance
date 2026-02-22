import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { ScanFace, Camera, Loader2 } from 'lucide-react';
import { AttendanceApi } from '@/lib/api';
import { toast } from 'sonner';

export function FaceRegistration({ open, onSuccess }) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (open) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [open]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 640, height: 480 } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      toast.error('Camera access denied. Please enable camera permissions.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const captureAndRegister = async () => {
    if (!videoRef.current || !canvasRef.current) {
      toast.error('Camera not ready');
      return;
    }

    setIsCapturing(true);
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);

      const imageBase64 = canvas.toDataURL('image/jpeg', 0.8);

      setIsCapturing(false);
      setIsRegistering(true);

      await AttendanceApi.registerFace(imageBase64);
      toast.success('Face registered successfully!');
      stopCamera();
      onSuccess();
    } catch (err) {
      setIsCapturing(false);
      setIsRegistering(false);
      if (err.status === 409) {
        toast.error('Face already registered');
        stopCamera();
        onSuccess();
      } else if (err.status === 400) {
        toast.error('Invalid image. Please try again.');
      } else {
        toast.error(err.message || 'Registration failed');
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}} modal={true}>
      <DialogContent className="sm:max-w-[500px] p-0 border-0 shadow-2xl">
        <DialogHeader className="p-6 pb-4 bg-gradient-to-br from-primary/90 to-amber-600/90 text-white">
          <DialogTitle className="text-xl flex items-center gap-2">
            <ScanFace className="w-6 h-6" />
            Face Registration Required
          </DialogTitle>
          <DialogDescription className="text-white/90">
            Register your face for secure attendance verification. This is a one-time setup.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-4">
          <div className="relative w-full aspect-video bg-slate-900 rounded-lg overflow-hidden border-2 border-primary/30">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            {isCapturing && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Loader2 className="w-12 h-12 animate-spin text-white" />
              </div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" />

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={startCamera}
              className="flex-1"
              disabled={isRegistering}
            >
              <Camera className="w-4 h-4 mr-2" />
              Retake
            </Button>
            <Button
              onClick={captureAndRegister}
              className="flex-1 bg-primary hover:bg-primary/90"
              disabled={isRegistering || isCapturing}
            >
              {isRegistering ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <ScanFace className="w-4 h-4 mr-2" />
                  Register Face
                </>
              )}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Ensure good lighting and face the camera directly. Your face data is encrypted and secure.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
