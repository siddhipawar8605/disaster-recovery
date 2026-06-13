import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Type, AlignLeft, MapPin, Crosshair, ImagePlus, Sparkles, Send, X, Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api.js';
import { Spinner, SeverityBadge } from '../components/ui.jsx';

export default function ReportDisaster() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ title: '', description: '', location: '', latitude: '', longitude: '' });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [ai, setAi] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  function useMyLocation() {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    toast.loading('Locating…', { id: 'geo' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, latitude: pos.coords.latitude.toFixed(6), longitude: pos.coords.longitude.toFixed(6) }));
        toast.success('Location captured', { id: 'geo' });
      },
      () => toast.error('Could not get location', { id: 'geo' })
    );
  }

  function onPickImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function runAnalysis() {
    if (!form.description.trim()) return toast.error('Add a description first');
    setAnalyzing(true);
    try {
      const { data } = await api.post('/ai/analyze', form);
      setAi(data);
    } catch {
      toast.error('AI analysis failed');
    } finally {
      setAnalyzing(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.latitude || !form.longitude) return toast.error('Please set the location coordinates');
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (image) fd.append('image', image);
      const { data } = await api.post('/requests', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Report submitted — responders alerted');
      navigate(`/disaster/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl animate-fade-up">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Report a disaster</h1>
        <p className="mt-1 text-slate-400">Provide details — our AI triages severity and alerts nearby volunteers instantly.</p>
      </div>

      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Main form */}
        <div className="glass space-y-5 p-6">
          <div>
            <label className="label">Title</label>
            <div className="relative">
              <Type size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input required value={form.title} onChange={set('title')} className="field pl-10" placeholder="e.g. Building collapse on Main Street" />
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <div className="relative">
              <AlignLeft size={16} className="pointer-events-none absolute left-3.5 top-4 text-slate-500" />
              <textarea required rows={5} value={form.description} onChange={set('description')}
                className="field pl-10" placeholder="Describe what's happening, how many people are affected, injuries, hazards…" />
            </div>
          </div>

          <div>
            <label className="label">Location name</label>
            <div className="relative">
              <MapPin size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={form.location} onChange={set('location')} className="field pl-10" placeholder="Area / landmark" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Latitude</label>
              <input required value={form.latitude} onChange={set('latitude')} className="field" placeholder="19.0760" />
            </div>
            <div>
              <label className="label">Longitude</label>
              <input required value={form.longitude} onChange={set('longitude')} className="field" placeholder="72.8777" />
            </div>
          </div>
          <button type="button" onClick={useMyLocation} className="btn-ghost w-full">
            <Crosshair size={16} /> Use my current location
          </button>

          {/* Image upload */}
          <div>
            <label className="label">Photo (optional)</label>
            {preview ? (
              <div className="relative overflow-hidden rounded-xl border border-white/10">
                <img src={preview} alt="preview" className="h-48 w-full object-cover" />
                <button type="button" onClick={() => { setImage(null); setPreview(null); }}
                  className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-lg bg-ink-900/80 text-white hover:bg-rose-500">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()}
                className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] py-8 text-slate-400 transition hover:border-brand-400/40 hover:text-brand-200">
                <ImagePlus size={24} />
                <span className="text-sm">Upload a photo of the scene</span>
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" onChange={onPickImage} className="hidden" />
          </div>
        </div>

        {/* AI sidebar */}
        <div className="space-y-4">
          <div className="glass p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display font-semibold text-white">
                <Sparkles size={16} className="text-brand-300" /> AI triage
              </h3>
              <button type="button" onClick={runAnalysis} disabled={analyzing} className="btn-ghost px-3 py-1.5 text-xs">
                {analyzing ? <Loader2 size={14} className="animate-spin" /> : 'Analyze'}
              </button>
            </div>

            {!ai && !analyzing && (
              <p className="mt-3 text-sm text-slate-400">Run analysis to preview severity, suggested resources and a response plan before submitting.</p>
            )}

            {ai && (
              <div className="mt-4 space-y-4 animate-fade-up">
                <div>
                  <p className="label mb-1.5">Severity</p>
                  <SeverityBadge level={ai.severity} />
                </div>
                <div>
                  <p className="label mb-1.5">Suggested resources</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ai.resources.map((r) => <span key={r} className="chip">{r}</span>)}
                  </div>
                </div>
                <div>
                  <p className="label mb-1.5">Recommendation</p>
                  <p className="rounded-xl bg-ink-900/60 p-3 text-sm text-slate-300">{ai.recommendation}</p>
                </div>
              </div>
            )}
          </div>

          <button disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? <Spinner /> : <><Send size={16} /> Submit report</>}
          </button>
          <p className="text-center text-xs text-slate-500">Submitting alerts nearby volunteers and admins in real time.</p>
        </div>
      </form>
    </div>
  );
}
