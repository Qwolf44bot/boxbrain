import { useState, useRef, useEffect, useCallback } from "react";
import { Camera, X, RefreshCw, Zap, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CameraViewProps {
  onCapture: (image: string) => void;
  onCancel: () => void;
}

export function CameraView({ onCapture, onCancel }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsStreaming(true);
        };
      }
    } catch (err: any) {
      console.error("Camera error:", err);
      if (err.name === 'NotAllowedError') {
        setError("Camera access denied. Please allow camera access in your browser settings.");
      } else if (err.name === 'NotFoundError') {
        setError("No camera found on this device.");
      } else if (err.name === 'NotReadableError') {
        setError("Camera is in use by another application.");
      } else {
        setError("Could not access camera. Please try the upload option instead.");
      }
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(video, 0, 0);
    
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    
    onCapture(dataUrl);
  };

  const switchCamera = async () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  if (error) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Camera Unavailable</h2>
          <p className="text-white/70 mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            <Button 
              variant="outline" 
              onClick={onCancel}
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              Go Back
            </Button>
            <Button 
              onClick={startCamera}
              className="bg-primary hover:bg-primary/90"
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col animate-in fade-in duration-300">
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-20 bg-gradient-to-b from-black/80 to-transparent pt-12">
         <div className="text-white">
            <h2 className="font-bold text-lg">Scan Item</h2>
            <p className="text-xs text-white/60">Align item within the frame</p>
         </div>
        <Button variant="ghost" size="icon" onClick={onCancel} className="text-white hover:bg-white/20 rounded-full h-10 w-10 backdrop-blur-sm bg-black/20">
          <X className="w-6 h-6" />
        </Button>
      </div>

      <div className="flex-1 relative bg-zinc-900 flex items-center justify-center overflow-hidden">
        <video 
          ref={videoRef}
          autoPlay 
          playsInline 
          muted
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
        />
        
        <canvas ref={canvasRef} className="hidden" />
        
        <div className="absolute inset-0 z-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

        <div className="relative z-10 w-72 h-72 rounded-2xl border border-white/20 flex items-center justify-center shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-xl -mt-[2px] -ml-[2px]"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-xl -mt-[2px] -mr-[2px]"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-xl -mb-[2px] -ml-[2px]"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-xl -mb-[2px] -mr-[2px]"></div>
            
            {isStreaming && (
              <div className="absolute left-4 right-4 h-0.5 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,1)] animate-[scan_2s_ease-in-out_infinite] opacity-80"></div>
            )}

            <div className="absolute -top-12 left-0 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono text-blue-400 border border-blue-500/30 flex items-center gap-2">
                <Zap className="w-3 h-3" />
                {isStreaming ? "AI Vision Active" : "Starting camera..."}
            </div>
        </div>

        {isStreaming && (
          <p className="absolute bottom-40 text-white/90 text-sm font-medium bg-black/40 px-4 py-2 rounded-full backdrop-blur-sm">
            Hold steady...
          </p>
        )}
        
        {!isStreaming && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white/70">Starting camera...</p>
            </div>
          </div>
        )}
      </div>

      <div className="h-40 bg-black flex items-center justify-center gap-10 pb-8 pt-4">
        <Button 
          variant="outline" 
          size="icon" 
          className="h-12 w-12 rounded-full border-white/10 bg-white/5 text-white hover:bg-white/10"
          onClick={switchCamera}
          disabled={!isStreaming}
          data-testid="button-switch-camera"
        >
            <RefreshCw className="w-5 h-5" />
        </Button>
        
        <button 
          onClick={handleCapture}
          disabled={!isStreaming}
          className="h-20 w-20 rounded-full bg-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] disabled:opacity-50 disabled:hover:scale-100"
          data-testid="button-capture"
        >
          <div className="w-18 h-18 rounded-full border-2 border-black/10"></div>
        </button>
        
        <div className="w-12"></div>
      </div>
    </div>
  );
}
