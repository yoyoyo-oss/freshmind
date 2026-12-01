'use client';
import { useEffect, useState } from 'react';
import { Database, Download, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useToast } from '@/components/ui/toast';
import { PageHeader, Card, SectionTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Chip, Field, Input, Select } from '@/components/ui/fields';
import { ConfirmDialog } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { CATEGORIES } from '@/types/ingredient';

const DIETS = [{ v: 'vegetarian', l: 'Vegetarian' }, { v: 'vegan', l: 'Vegan' }, { v: 'dairy-free', l: 'Dairy-free' }, { v: 'gluten-free', l: 'Gluten-free' }];
const ALLERGIES = [{ v: 'eggs', l: 'Eggs' }, { v: 'dairy', l: 'Dairy' }, { v: 'gluten', l: 'Gluten' }, { v: 'nuts', l: 'Nuts' }, { v: 'shellfish', l: 'Shellfish' }];

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export default function SettingsPage() {
  const store = useFreshMind();
  const toast = useToast();
  const { profile, preferences: prefs } = store;
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [err, setErr] = useState<{ name?: string; email?: string }>({});
  const [confirm, setConfirm] = useState<null | 'reset' | 'clear'>(null);
  const [ai, setAi] = useState<string>('…');
  useEffect(() => { fetch('/api/recognize').then((r) => r.json()).then((j) => setAi(j.provider)).catch(() => setAi('mock')); }, []);

  const saveProfile = async () => {
    const e: typeof err = {};
    if (!name.trim()) e.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email';
    setErr(e);
    if (Object.keys(e).length) return;
    const r = await store.saveProfile({ name: name.trim(), email: email.trim() });
    if (r.ok) toast.success('Profile saved'); else toast.error('Could not save', r.error);
  };
  const savePref = async (p: Partial<typeof prefs>) => { const r = await store.savePreferences(p); if (!r.ok) toast.error('Could not save preferences', r.error); };

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ ingredients: store.ingredients, logs: store.logs, preferences: store.preferences, profile: store.profile }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'freshmind-export.json'; a.click(); URL.revokeObjectURL(a.href);
    toast.success('Exported your data');
  };

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader title="Settings" subtitle="Make FreshMind yours." />

      <section><SectionTitle title="Profile" />
        <Card className="space-y-4 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" error={err.name}><Input value={name} onChange={(e) => setName(e.target.value)} invalid={!!err.name} maxLength={40} /></Field>
            <Field label="Email" error={err.email}><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!err.email} /></Field>
          </div>
          <div className="flex justify-end"><Button onClick={saveProfile}>Save profile</Button></div>
        </Card>
      </section>

      <section><SectionTitle title="Food preferences" subtitle="Used to filter and rank recipe recommendations" />
        <Card className="space-y-6 p-5 sm:p-6">
          <div><p className="mb-2 text-sm font-medium">Dietary preferences</p><div className="flex flex-wrap gap-2">{DIETS.map((d) => <Chip key={d.v} active={prefs.dietary_preferences.includes(d.v)} onClick={() => savePref({ dietary_preferences: toggle(prefs.dietary_preferences, d.v) })}>{d.l}</Chip>)}</div></div>
          <div><p className="mb-2 text-sm font-medium">Allergies <span className="font-normal text-muted">— recipes containing these are hidden</span></p><div className="flex flex-wrap gap-2">{ALLERGIES.map((d) => <Chip key={d.v} active={prefs.allergies.includes(d.v)} onClick={() => savePref({ allergies: toggle(prefs.allergies, d.v) })}>{d.l}</Chip>)}</div></div>
          <div><p className="mb-2 text-sm font-medium">Favourite ingredient types</p><div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <Chip key={c} active={prefs.favorite_categories.includes(c)} onClick={() => savePref({ favorite_categories: toggle(prefs.favorite_categories, c) })}>{c}</Chip>)}</div></div>
          <Field label="Cooking time" className="max-w-xs"><Select value={prefs.cooking_time_preference} onChange={(e) => savePref({ cooking_time_preference: e.target.value as typeof prefs.cooking_time_preference })}><option value="quick">Quick — under 20 min</option><option value="medium">Medium — under 40 min</option><option value="any">Any</option></Select></Field>
        </Card>
      </section>

      <section><SectionTitle title="System" />
        <Card className="divide-y divide-line">
          <div className="flex items-center justify-between gap-4 p-5"><div className="flex items-center gap-3"><Database className="h-5 w-5 text-brand" /><div><p className="font-medium">Data storage</p><p className="text-sm text-muted">{store.mode === 'supabase' ? 'Supabase (synced, protected by Row Level Security)' : 'Local demo mode — saved in this browser'}</p></div></div><Badge tone={store.mode === 'supabase' ? 'green' : 'warn'}>{store.mode === 'supabase' ? 'Supabase' : 'Local'}</Badge></div>
          <div className="flex items-center justify-between gap-4 p-5"><div className="flex items-center gap-3"><Sparkles className="h-5 w-5 text-brand" /><div><p className="font-medium">AI engine</p><p className="text-sm text-muted">{ai === 'openai' ? 'Vision model connected' : 'Mock AI — deterministic demo recognition, no API key needed'}</p></div></div><Badge tone={ai === 'openai' ? 'green' : 'warn'}>{ai === 'openai' ? 'Live' : 'Mock'}</Badge></div>
        </Card>
      </section>

      <section><SectionTitle title="Your data" />
        <Card className="space-y-3 p-5 sm:p-6">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={exportData}><Download className="h-4 w-4" />Export JSON</Button>
            <Button variant="secondary" onClick={() => setConfirm('reset')}><RotateCcw className="h-4 w-4" />Reset Demo Data</Button>
            <Button variant="dangerSoft" onClick={() => setConfirm('clear')}><Trash2 className="h-4 w-4" />Clear all data</Button>
          </div>
          <p className="text-xs text-muted">Reset restores the 10 sample ingredients and sample history. Clear removes every ingredient and all history so you can start fresh.</p>
        </Card>
      </section>

      <ConfirmDialog open={confirm === 'reset'} onOpenChange={(o) => !o && setConfirm(null)} title="Reset demo data?" description="Your current ingredients and history will be replaced by the sample fridge." confirmLabel="Reset" destructive
        onConfirm={async () => { const r = await store.resetDemo(); setConfirm(null); if (r.ok) toast.success('Demo data restored'); else toast.error('Reset failed', r.error); }} />
      <ConfirmDialog open={confirm === 'clear'} onOpenChange={(o) => !o && setConfirm(null)} title="Clear all data?" description="This permanently removes all ingredients and history. This cannot be undone." confirmLabel="Clear everything" destructive
        onConfirm={async () => { const r = await store.clearAll(); setConfirm(null); if (r.ok) toast.success('All data cleared'); else toast.error('Could not clear', r.error); }} />
    </div>
  );
}
