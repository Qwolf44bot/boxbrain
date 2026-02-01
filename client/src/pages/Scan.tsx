import { useState, useRef } from "react";
import { Camera, Upload, ArrowRight, Coins, AlertCircle, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CameraView } from "@/components/scanner/CameraView";
import { ResultForm } from "@/components/scanner/ResultForm";
import { Card } from "@/components/ui/card";
import { useCredits, useDeductCredits } from "@/lib/hooks";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function Scan() {
  const [step, setStep] = useState<'start' | 'camera' | 'result'>('start');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { data: creditsData, isLoading: creditsLoading, refetch: refetchCredits } = useCredits();
  const deductCredits = useDeductCredits();

  const credits = creditsData?.credits ?? 0;
  const hasCredits = credits >= 1;

  const startCamera = () => {
    if (!hasCredits) {
      toast({
        title: "No credits",
        description: "You need at least 1 credit to scan items. Add funds in Settings.",
        variant: "destructive",
      });
      return;
    }
    setStep('camera');
  };

  const triggerNativeCamera = () => {
    if (!hasCredits) {
      toast({
        title: "No credits",
        description: "You need at least 1 credit to scan items. Add funds in Settings.",
        variant: "destructive",
      });
      return;
    }
    cameraInputRef.current?.click();
  };
  
  const handleCapture = async (image: string) => {
    try {
      await deductCredits.mutateAsync(1);
      refetchCredits();
      setCapturedImage(image);
      setStep('result');
    } catch (error: any) {
      refetchCredits();
      toast({
        title: "Insufficient credits",
        description: "You don't have enough credits to scan. Go to Settings to add funds.",
        variant: "destructive",
      });
      setStep('start');
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setStep('camera');
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!hasCredits) {
        toast({
          title: "No credits",
          description: "You need at least 1 credit to scan items. Add funds in Settings.",
          variant: "destructive",
        });
        return;
      }
      
      try {
        await deductCredits.mutateAsync(1);
        refetchCredits();
        
        const reader = new FileReader();
        reader.onload = (e) => {
          const dataUrl = e.target?.result as string;
          setCapturedImage(dataUrl);
          setStep('result');
        };
        reader.readAsDataURL(file);
      } catch (error: any) {
        refetchCredits();
        toast({
          title: "Insufficient credits",
          description: "You don't have enough credits to scan. Go to Settings to add funds.",
          variant: "destructive",
        });
      }
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  // Mock data that the "AI" would return for our specific mock items
  // In a real app, this would be determined by the actual image content
  const mockAiResult = {
    name: "Winter Gloves",
    description: "Pair of blue and red cold weather gloves, synthetic material.",
    category: "Clothing",
    tags: ["gloves", "winter", "warm", "kids"],
    confidence: 0.92
  };

  if (step === 'camera') {
    return <CameraView onCapture={handleCapture} onCancel={() => setStep('start')} />;
  }

  if (step === 'result' && capturedImage) {
    return <ResultForm image={capturedImage} onRetake={handleRetake} mockAiData={mockAiResult} />;
  }

  return (
    <div className="p-6 max-w-lg mx-auto flex flex-col h-full justify-center animate-in fade-in duration-500">
      <div className="text-center mb-8 space-y-2">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary">
            <Camera className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Scan Item</h1>
        <p className="text-muted-foreground">
          Point your camera at an item to automatically catalog it using AI.
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 mb-6 text-sm">
        <Coins className="w-4 h-4 text-yellow-400" />
        <span className="text-zinc-400">Credits: </span>
        <span className="text-yellow-400 font-semibold" data-testid="text-scan-credits">
          {creditsLoading ? "..." : credits}
        </span>
        {!hasCredits && (
          <Link href="/settings">
            <span className="text-blue-400 hover:underline cursor-pointer ml-2">Add Funds</span>
          </Link>
        )}
      </div>

      {!hasCredits && (
        <Card className="mb-6 p-4 bg-red-900/20 border-red-900/30">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-400 text-sm">No Credits Available</h3>
              <p className="text-sm text-red-400/70">
                You need at least 1 credit to scan items. Go to Settings to add funds.
              </p>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-4">
        <Button 
          size="lg" 
          className="h-16 text-lg shadow-lg shadow-primary/20" 
          onClick={startCamera}
          disabled={!hasCredits || deductCredits.isPending}
        >
          <Camera className="mr-2 w-6 h-6" />
          Open Camera
        </Button>
        
        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or manually
            </span>
          </div>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          className="hidden"
          data-testid="input-file-upload"
        />
        <input
          type="file"
          ref={cameraInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          capture="environment"
          className="hidden"
          data-testid="input-camera-capture"
        />
        <Button variant="outline" size="lg" className="h-14" onClick={triggerNativeCamera} disabled={!hasCredits || deductCredits.isPending} data-testid="button-take-photo">
          <Smartphone className="mr-2 w-5 h-5" />
          Take Photo (Mobile)
        </Button>
        <Button variant="outline" size="lg" className="h-14" onClick={triggerFileUpload} data-testid="button-upload-gallery">
          <Upload className="mr-2 w-5 h-5" />
          Upload from Gallery
        </Button>
      </div>
      
      <Card className="mt-8 p-4 bg-muted/50 border-dashed border-2">
        <h3 className="font-semibold text-sm mb-2">Pro Tip</h3>
        <p className="text-sm text-muted-foreground">
            For best results, place the item on a clear background with good lighting. The AI can identify brands, text, and colors.
        </p>
      </Card>
    </div>
  );
}