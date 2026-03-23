'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface VoterIdData {
  voterIdNumber: string;
  voterIdName: string;
  voterIdPhoto: string;
}

interface VoterIdStepProps {
  onNext: (data: VoterIdData) => void;
  onBack: () => void;
}

type CaptureState = 'capture' | 'processing' | 'confirm' | 'manual';

export function VoterIdStep({ onNext, onBack }: VoterIdStepProps) {
  const [state, setState] = useState<CaptureState>('capture');
  const [imageData, setImageData] = useState('');
  const [epicNumber, setEpicNumber] = useState('');
  const [voterName, setVoterName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const processImage = async (base64Image: string) => {
    setIsProcessing(true);
    setState('processing');
    try {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng');
      const { data } = await worker.recognize(base64Image);
      await worker.terminate();
      const text = data.text;
      const epicMatch = text.match(/[A-Z]{2,3}\d{7}/);
      let extractedName = '';
      const namePatterns = [/(?:elector'?s?\s*name|name)\s*[:\-]?\s*([A-Za-z\s.]+)/i];
      for (const pattern of namePatterns) {
        const match = text.match(pattern);
        if (match?.[1]) { extractedName = match[1].trim(); break; }
      }
      setEpicNumber(epicMatch ? epicMatch[0] : '');
      setVoterName(extractedName);
      setState(epicMatch || extractedName ? 'confirm' : 'manual');
      if (!epicMatch && !extractedName) toast.info('Could not read card clearly. Please enter details manually.');
    } catch {
      toast.error('OCR failed. Please enter details manually.');
      setState('manual');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => { const b = reader.result as string; setImageData(b); processImage(b); };
    reader.readAsDataURL(file);
  };

  const handleCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
    } catch { toast.error('Camera access denied. Use upload instead.'); }
  };

  const captureFromVideo = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
    const base64 = canvas.toDataURL('image/jpeg', 0.8);
    stopCamera();
    setImageData(base64);
    processImage(base64);
  };

  const handleConfirm = () => {
    if (!epicNumber.trim()) { toast.error('Please enter the Voter ID (EPIC) number'); return; }
    if (!voterName.trim()) { toast.error('Please enter the name'); return; }
    onNext({ voterIdNumber: epicNumber.trim().toUpperCase(), voterIdName: voterName.trim(), voterIdPhoto: imageData });
  };

  if (state === 'processing') {
    return (
      <div className="animate-fade-up text-center py-12">
        <div className="inline-block h-10 w-10 animate-spin rounded-full border-[3px] border-[var(--navy-900)] border-r-transparent" />
        <p className="mt-4 font-serif text-lg text-[var(--navy-900)]">Reading your Voter ID...</p>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">This may take a few seconds</p>
      </div>
    );
  }

  if (state === 'confirm' || state === 'manual') {
    return (
      <div className="animate-fade-up space-y-5">
        <div>
          <h3 className="font-serif text-[20px] leading-tight text-[var(--navy-900)]">Voter ID Details</h3>
          <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
            {state === 'confirm' ? 'Verify the extracted details.' : 'Enter your Voter ID details.'}
          </p>
        </div>
        {imageData && state === 'confirm' && (
          <div className="rounded-xl border border-[var(--border)] overflow-hidden">
            <img src={imageData} alt="Voter ID" className="w-full h-auto max-h-48 object-contain bg-[var(--muted)]" />
          </div>
        )}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-[11px] font-bold tracking-wider uppercase text-[var(--navy-800)]">Voter ID (EPIC) Number</Label>
            <Input placeholder="e.g., ABC1234567" value={epicNumber} onChange={(e) => setEpicNumber(e.target.value.toUpperCase())} maxLength={10} className="h-[52px] rounded-[14px] text-base premium-input" />
          </div>
          <div className="space-y-2">
            <Label className="text-[11px] font-bold tracking-wider uppercase text-[var(--navy-800)]">Name (as on Voter ID)</Label>
            <Input placeholder="Enter name" value={voterName} onChange={(e) => setVoterName(e.target.value)} className="h-[52px] rounded-[14px] text-base premium-input" />
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => { setState('capture'); setImageData(''); setEpicNumber(''); setVoterName(''); }} className="flex-1 h-[52px] rounded-[14px] border-[var(--border)] font-semibold">Retake</Button>
          <Button type="button" onClick={handleConfirm} className="flex-1 h-[52px] rounded-[14px] bg-gradient-to-r from-[var(--navy-900)] to-[var(--navy-800)] text-white font-semibold shadow-lg shadow-[var(--navy-900)]/20 hover:shadow-xl hover:translate-y-[-1px] active:translate-y-0">Confirm &amp; Next</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-5">
      <div>
        <h3 className="font-serif text-[20px] leading-tight text-[var(--navy-900)]">Voter ID Card</h3>
        <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">Capture or upload your Voter ID. We&apos;ll read the details automatically.</p>
      </div>
      {streamRef.current && (
        <div className="space-y-3">
          <div className="rounded-xl border overflow-hidden bg-black"><video ref={videoRef} className="w-full h-auto" playsInline muted /></div>
          <Button type="button" onClick={captureFromVideo} className="w-full h-[52px] rounded-[14px] bg-gradient-to-r from-[var(--navy-900)] to-[var(--navy-800)] text-white font-semibold shadow-lg">Capture Photo</Button>
          <Button type="button" variant="outline" onClick={stopCamera} className="w-full h-[52px] rounded-[14px] font-semibold">Cancel</Button>
        </div>
      )}
      {!streamRef.current && (
        <div className="space-y-3 animate-fade-up delay-100">
          <Button type="button" onClick={handleCameraCapture} className="w-full h-[52px] rounded-[14px] bg-gradient-to-r from-[var(--navy-900)] to-[var(--navy-800)] text-white font-semibold shadow-lg shadow-[var(--navy-900)]/20 hover:shadow-xl hover:translate-y-[-1px]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="mr-2"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="2"/></svg>
            Open Camera
          </Button>
          <div className="relative"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-[var(--border)]" /></div><div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-3 text-[var(--muted-foreground)] font-semibold tracking-wider">or</span></div></div>
          <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full h-[52px] rounded-[14px] border-[var(--border)] font-semibold hover:bg-[var(--navy-50)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="mr-2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Upload Image
          </Button>
          <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileSelect} className="hidden" />
          <button type="button" className="w-full text-sm font-medium text-[var(--navy-700)] hover:text-[var(--navy-900)] hover:underline py-1 transition-colors" onClick={() => setState('manual')}>Enter details manually instead</button>
        </div>
      )}
      <div className="flex gap-3 pt-1">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1 h-[52px] rounded-[14px] border-[var(--border)] font-semibold hover:bg-[var(--navy-50)]">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mr-1.5"><path d="M10 3l-5 5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Back
        </Button>
      </div>
    </div>
  );
}
