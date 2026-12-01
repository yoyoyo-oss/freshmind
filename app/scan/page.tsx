'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Uploader } from '@/components/scanner/uploader';
import { Analyzing, STAGES } from '@/components/scanner/analyzing';
import { Review, type Draft } from '@/components/scanner/review';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useToast } from '@/components/ui/toast';
import { resizeImage } from '@/lib/utils/image';
import { estimateExpiry, findCatalog } from '@/lib/data/catalog';
import { addDays, todayStr } from '@/lib/utils/date';
import { uid } from '@/lib/utils/cn';
import type { RecognitionResult } from '@/lib/ai/ingredient-recognition';

type Phase = 'idle' | 'analyzing' | 'review' | 'error' | 'saved';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function ScanPage() {
  const store = useFreshMind();
  const toast = useToast();
  const [phase, setPhase] = useState<Phase>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [stage, setStage] = useState(0);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const uploadRef = useRef<Blob | null>(null);

  useEffect(() => {
    if (!file) { setPreviewUrl(null); return; }
    const u = URL.createObjectURL(file); setPreviewUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  useEffect(() => {
    if (phase !== 'analyzing') return;
    setStage(0);
    const t = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 850);
    return () => clearInterval(t);
  }, [phase]);

  const analyze = useCallback(async () => {
    if (!file) return;
    setPhase('analyzing'); setError('');
    try {
      const small = await resizeImage(file);
      uploadRef.current = small;
      const body = new FormData();
      body.append('image', small, small.name);
      const request = fetch('/api/recognize', { method: 'POST', body }).then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'Analysis failed');
        return j as RecognitionResult;
      });
      const [res] = await Promise.all([request, sleep(3500)]); // let the progress stages play out
      if (!res.ingredients.length) throw new Error("We couldn't spot any ingredients in this photo. Try a clearer, brighter image.");
      const today = todayStr();
      setResult(res);
      setDrafts(res.ingredients.map((i) => {
        const cat = findCatalog(i.name);
        return {
          tid: uid(),
          input: {
            name: i.name, category: i.category, quantity: i.quantity, unit: i.unit, purchase_date: today,
            expiry_date: cat ? estimateExpiry(i.name, today) : addDays(today, 7), expiry_is_estimated: true,
            storage_location: cat?.storage ?? 'Middle Shelf', image_url: null, confidence: i.confidence,
          },
        };
      }));
      setPhase('review');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setPhase('error');
    }
  }, [file]);

  const save = async () => {
    setSaving(true);
    const r = await store.addMany(drafts.map((d) => d.input), {
      recognized: drafts.map((d) => ({ name: d.input.name, quantity: d.input.quantity, unit: d.input.unit, confidence: d.input.confidence ?? 1 })),
      image: uploadRef.current,
    });
    setSaving(false);
    if (r.ok) { setSavedCount(drafts.length); setPhase('saved'); toast.success(`${drafts.length} ingredients added to your fridge`); }
    else toast.error('Could not save ingredients', r.error);
  };

  const reset = () => { setFile(null); setDrafts([]); setResult(null); setPhase('idle'); setError(''); };

  return (
    <div>
      {phase !== 'saved' && <PageHeader title="Let's see what's in your fridge." subtitle="Take a photo or upload an image. We'll identify your ingredients." />}
      <AnimatePresence mode="wait">
        <motion.div key={phase} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
          {phase === 'idle' && <Uploader file={file} onFile={setFile} onAnalyze={analyze} />}
          {phase === 'analyzing' && <Analyzing stage={stage} previewUrl={previewUrl} />}
          {phase === 'error' && (
            <div className="mx-auto max-w-xl rounded-card border border-line bg-white p-8 text-center shadow-soft">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-soft text-danger"><AlertCircle className="h-7 w-7" /></div>
              <h2 className="text-xl font-semibold">We couldn&apos;t analyze that photo</h2>
              <p className="mt-2 text-sm text-muted">{error}</p>
              <div className="mt-6 flex justify-center gap-2"><Button onClick={analyze}><RefreshCw className="h-4 w-4" />Try again</Button><Button variant="secondary" onClick={reset}>Choose another photo</Button></div>
            </div>
          )}
          {phase === 'review' && result && <Review drafts={drafts} setDrafts={setDrafts} notes={result.notes} scenario={result.scenario} saving={saving} onSave={save} onCancel={reset} />}
          {phase === 'saved' && (
            <div className="mx-auto mt-8 max-w-lg rounded-[32px] border border-line bg-white p-10 text-center shadow-lift">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-[32px] bg-brand text-white shadow-lift">
                <Check className="h-12 w-12" strokeWidth={3} />
              </motion.div>
              <h2 className="text-3xl font-semibold tracking-tight">Your fridge is ready!</h2>
              <p className="mt-2 text-muted">{savedCount} new ingredient{savedCount === 1 ? '' : 's'} added. Your dashboard and recipe ideas are already updated.</p>
              <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Link href="/fridge"><Button size="lg" className="w-full">View My Fridge</Button></Link>
                <Link href="/dashboard"><Button size="lg" variant="secondary" className="w-full">Go to Overview</Button></Link>
              </div>
              <button onClick={reset} className="mt-5 text-sm font-medium text-brand hover:underline">Scan another photo</button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
