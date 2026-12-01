'use client';
import { useCallback, useEffect, useState } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import { Camera, ImagePlus, RefreshCw, Sparkles, Trash2, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/utils/cn';
import { loadSampleFridgeFile } from '@/lib/utils/image';

const MAX = 15 * 1024 * 1024;

export function Uploader({ file, onFile, onAnalyze }: { file: File | null; onFile: (f: File | null) => void; onAnalyze: () => void }) {
  const toast = useToast();
  const [preview, setPreview] = useState<string | null>(null);
  const [loadingSample, setLoadingSample] = useState(false);

  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const onDrop = useCallback((accepted: File[]) => { if (accepted[0]) onFile(accepted[0]); }, [onFile]);
  const onDropRejected = useCallback((rej: FileRejection[]) => {
    const code = rej[0]?.errors[0]?.code;
    toast.error(code === 'file-too-large' ? 'That image is too large' : 'Unsupported file', code === 'file-too-large' ? 'Please choose an image under 15 MB.' : 'Please upload a JPG, PNG or WEBP image.');
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop, onDropRejected, multiple: false, maxSize: MAX, noClick: true, noKeyboard: true,
    accept: { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/webp': ['.webp'] },
  });

  const useSample = async () => {
    setLoadingSample(true);
    try { onFile(await loadSampleFridgeFile()); } catch { toast.error('Could not load the sample photo'); } finally { setLoadingSample(false); }
  };

  return (
    <div>
      <div {...getRootProps()} className={cn('relative overflow-hidden rounded-[28px] border-2 border-dashed bg-white shadow-soft transition-all duration-200', isDragActive ? 'border-brand bg-brand-soft/70' : 'border-brand-sage/70', preview ? 'border-solid border-line p-3' : 'p-8 sm:p-14')}>
        <input {...getInputProps()} aria-label="Upload fridge photo" />
        {preview && file ? (
          <div className="grid gap-4 md:grid-cols-[1.4fr_1fr] md:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Your fridge photo preview" className="max-h-[420px] w-full rounded-3xl bg-canvas object-contain" />
            <div className="space-y-4 p-2 sm:p-4">
              <div><p className="truncate text-base font-semibold">{file.name}</p><p className="text-sm text-muted">{(file.size / 1024 / 1024).toFixed(2)} MB · ready to analyze</p></div>
              <Button size="lg" className="w-full" onClick={onAnalyze}><Sparkles className="h-5 w-5" />Analyze My Fridge</Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={open}><RefreshCw className="h-4 w-4" />Replace</Button>
                <Button variant="dangerSoft" onClick={() => onFile(null)}><Trash2 className="h-4 w-4" />Remove</Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-[28px] bg-brand-soft text-brand"><UploadCloud className="h-9 w-9" /></div>
            <h3 className="text-xl font-semibold tracking-tight">{isDragActive ? 'Drop your photo here' : 'Drag & drop a photo of your fridge'}</h3>
            <p className="mt-1.5 text-sm text-muted">JPG, PNG or WEBP · up to 15 MB</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button size="lg" onClick={open}><ImagePlus className="h-5 w-5" />Choose a photo</Button>
              <label className="focus-ring inline-flex h-12 cursor-pointer items-center gap-2 rounded-btn border border-line bg-white px-6 text-base font-medium transition-all hover:border-brand-sage hover:bg-brand-soft active:scale-[0.98] md:hidden">
                <Camera className="h-5 w-5" />Take a photo
                <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
              </label>
            </div>
            <button onClick={useSample} disabled={loadingSample} className="focus-ring mt-5 rounded-lg px-2 py-1 text-sm font-medium text-brand underline-offset-4 hover:underline disabled:opacity-60">
              {loadingSample ? 'Loading sample…' : 'No photo handy? Try the sample fridge'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
