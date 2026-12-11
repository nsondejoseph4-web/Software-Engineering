'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface ActionItem {
  task: string;
  owner: string;
  priority: 'High' | 'Medium' | 'Low';
}

interface Brief {
  id: string;
  title: string;
  raw_text: string;
  summary: string;
  action_items: ActionItem[];
  compliance_flags: string[];
  created_at: string;
}

export default function Home() {
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeBrief, setActiveBrief] = useState<Brief | null>(null);
  const [history, setHistory] = useState<Brief[]>([]);

  const fetchHistory = async () => {
    const { data, error } = await supabase
      .from('briefs')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setHistory(data);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze brief');

      setActiveBrief(data.brief);
      setRawText('');
      fetchHistory();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8 border-b border-slate-800 pb-4">
          <h1 className="text-3xl font-bold text-blue-400">BriefPulse AI</h1>
          <p className="text-slate-400 text-sm mt-1">
            Commercial Brief Summariser, Action Extractor &amp; Compliance Scanner
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Input + History */}
          <div className="space-y-6">
            <form onSubmit={handleAnalyze} className="bg-slate-900 p-5 rounded-xl border border-slate-800">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Paste Raw Meeting Notes or Campaign Brief
              </label>
              <textarea
                rows={7}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="e.g., Q3 Oncology launch meeting with Sarah Jenkins (sarah.j@example.com). Need final HCP brochure approved by Friday..."
                className="w-full rounded-lg bg-slate-950 border border-slate-700 p-3 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                required
              />
              {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="mt-4 w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-medium py-2.5 px-4 rounded-lg transition"
              >
                {loading ? 'Analyzing with Gemini...' : 'Analyze & Save to Supabase'}
              </button>
            </form>

            {/* Saved History */}
            <div className="bg-slate-900 p-5 rounded-xl border border-slate-800">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
                Saved Briefs ({history.length})
              </h2>
              {history.length === 0 ? (
                <p className="text-xs text-slate-500">No briefs analyzed yet.</p>
              ) : (
                <ul className="space-y-2 max-h-72 overflow-y-auto">
                  {history.map((item) => (
                    <li key={item.id}>
                      <button
                        onClick={() => setActiveBrief(item)}
                        className={`w-full text-left p-2.5 rounded-lg text-sm transition ${
                          activeBrief?.id === item.id
                            ? 'bg-blue-600/20 border border-blue-500/40 text-blue-300'
                            : 'bg-slate-950 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="font-medium truncate">{item.title}</div>
                        <div className="text-xs text-slate-500">
                          {new Date(item.created_at).toLocaleDateString()}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right Column: Structured Output */}
          <div className="lg:col-span-2">
            {!activeBrief ? (
              <div className="h-full flex items-center justify-center bg-slate-900/50 border border-dashed border-slate-800 rounded-xl p-12 text-center text-slate-500">
                Submit a brief on the left or select a saved brief to view its structured AI analysis.
              </div>
            ) : (
              <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 space-y-6">
                <div>
                  <span className="text-xs uppercase tracking-wider text-blue-400 font-semibold">
                    Structured Output
                  </span>
                  <h2 className="text-2xl font-bold mt-1">{activeBrief.title}</h2>
                </div>

                {/* Compliance Alert Banner */}
                {activeBrief.compliance_flags && activeBrief.compliance_flags.length > 0 ? (
                  <div className="bg-red-950/60 border border-red-500/50 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-red-300 mb-1">
                      ⚠️ Compliance &amp; PII Flags Detected
                    </h3>
                    <ul className="list-disc list-inside text-xs text-red-200 space-y-1">
                      {activeBrief.compliance_flags.map((flag, idx) => (
                        <li key={idx}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-lg p-3 text-xs text-emerald-300">
                    ✓ No PII or compliance risks flagged.
                  </div>
                )}

                {/* Executive Summary */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Executive Summary
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed bg-slate-950 p-4 rounded-lg border border-slate-800">
                    {activeBrief.summary}
                  </p>
                </div>

                {/* Action Items */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
                    Prioritized Action Items
                  </h3>
                  <div className="space-y-2.5">
                    {activeBrief.action_items?.map((action, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between gap-4 bg-slate-950 p-3.5 rounded-lg border border-slate-800"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-200">{action.task}</p>
                          <p className="text-xs text-slate-400 mt-0.5">Owner: {action.owner}</p>
                        </div>
                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${
                            action.priority === 'High'
                              ? 'bg-red-500/20 text-red-300'
                              : action.priority === 'Medium'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {action.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
