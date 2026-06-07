import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Brain, Clock, Database, BookOpen, Loader2, ArrowRight, Zap, Copy, Check, Code2 } from "lucide-react";
import { analyzeProblem, type Analysis } from "@/lib/analyze.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DSA Analyzer — Decode any coding problem" },
      { name: "description", content: "Paste a coding problem. Get the top 3 solution approaches, complexity, difficulty, and prerequisites — instantly." },
      { property: "og:title", content: "DSA Analyzer" },
      { property: "og:description", content: "AI-powered analysis of data structures & algorithms problems." },
    ],
  }),
  component: Index,
});

const SAMPLE = `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.`;

function Index() {
  const [problem, setProblem] = useState("");
  const fn = useServerFn(analyzeProblem);
  const mutation = useMutation({
    mutationFn: (p: string) => fn({ data: { problem: p } }),
  });

  const submit = () => {
    if (problem.trim().length < 20) return;
    mutation.mutate(problem.trim());
  };

  return (
    <main className="min-h-screen">
      <Header />
      <section className="mx-auto max-w-4xl px-6 pt-20 pb-12">
        <Hero />
        <Composer
          value={problem}
          onChange={setProblem}
          onSubmit={submit}
          onSample={() => setProblem(SAMPLE)}
          loading={mutation.isPending}
        />
        <AnimatePresence mode="wait">
          {mutation.isError && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive-foreground"
            >
              {(mutation.error as Error).message}
            </motion.div>
          )}
          {mutation.isPending && <LoadingState key="loading" />}
          {mutation.data && <Results key="results" data={mutation.data} />}
        </AnimatePresence>
      </section>
      <Footer />
    </main>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-border/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md accent-gradient">
            <Zap className="h-4 w-4 text-accent-foreground" strokeWidth={2.5} />
          </div>
          <span className="font-display text-sm font-semibold tracking-tight">DSA Analyzer</span>
          <span className="ml-2 rounded-full border border-border/60 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
            Beta
          </span>
        </div>
        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#how" className="hidden hover:text-foreground sm:inline">How it works</a>
          <a
            href="https://leetcode.com"
            target="_blank"
            rel="noreferrer"
            className="hidden hover:text-foreground sm:inline"
          >
            Problems
          </a>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <div className="mb-10 text-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-5 inline-flex items-center gap-2 rounded-full border border-border/60 bg-surface/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur"
      >
        <Sparkles className="h-3 w-3 text-accent" />
        Powered by frontier reasoning models
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.05 }}
        className="text-gradient mb-4 font-display text-5xl font-semibold tracking-tight sm:text-6xl"
      >
        Decode any coding problem
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="mx-auto max-w-xl text-base text-muted-foreground sm:text-lg"
      >
        Paste a problem. Get the top 3 solution approaches with confidence, complexity, and the prerequisites you should master first.
      </motion.p>
    </div>
  );
}

function Composer({
  value,
  onChange,
  onSubmit,
  onSample,
  loading,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onSample: () => void;
  loading: boolean;
}) {
  const chars = value.length;
  const valid = chars >= 20 && chars <= 8000;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.25 }}
      className="relative"
    >
      <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-60" style={{ background: "var(--gradient-glow)" }} />
      <div className="glass-panel relative rounded-2xl p-1.5 shadow-[var(--shadow-elevated)]">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste a problem statement — e.g. 'Given a string s, find the length of the longest substring without repeating characters…'"
          rows={7}
          className="w-full resize-none rounded-xl bg-transparent p-5 font-mono text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") onSubmit();
          }}
        />
        <div className="flex items-center justify-between border-t border-border/60 px-4 py-2.5">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <button
              onClick={onSample}
              className="rounded-md border border-border/60 px-2.5 py-1 transition hover:border-accent/60 hover:text-foreground"
            >
              Try sample
            </button>
            <span className={chars > 8000 ? "text-danger" : ""}>{chars} / 8000</span>
            <span className="hidden sm:inline">⌘ + Enter</span>
          </div>
          <button
            onClick={onSubmit}
            disabled={!valid || loading}
            className="group inline-flex items-center gap-2 rounded-lg accent-gradient px-4 py-2 text-sm font-medium text-accent-foreground shadow-[var(--shadow-glow)] transition disabled:opacity-40 disabled:shadow-none"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Analyzing
              </>
            ) : (
              <>
                Analyze <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function LoadingState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="mt-10 space-y-3"
    >
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0.3 }}
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.2 }}
          className="glass-panel h-24 rounded-2xl"
        />
      ))}
    </motion.div>
  );
}

function Results({ data }: { data: Analysis }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-12 space-y-8"
    >
      <Overview data={data} />
      <Section title="Top approaches" subtitle="Ranked by confidence">
        <div className="space-y-3">
          {data.approaches.map((a, i) => (
            <ApproachCard key={i} approach={a} rank={i + 1} />
          ))}
        </div>
      </Section>
      {data.prerequisites.length > 0 && (
        <Section title="Master these first" subtitle="Recommended prerequisite problems">
          <div className="grid gap-3 sm:grid-cols-2">
            {data.prerequisites.map((p, i) => (
              <div
                key={i}
                className="glass-panel rounded-xl p-4 transition hover:border-accent/40"
              >
                <div className="mb-1 flex items-center gap-2 text-sm font-medium">
                  <BookOpen className="h-3.5 w-3.5 text-accent" />
                  {p.title}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{p.reason}</p>
              </div>
            ))}
          </div>
        </Section>
      )}
    </motion.div>
  );
}

function Overview({ data }: { data: Analysis }) {
  const diffColor =
    data.difficulty === "Easy"
      ? "text-success border-success/40 bg-success/10"
      : data.difficulty === "Medium"
        ? "text-warning border-warning/40 bg-warning/10"
        : "text-danger border-danger/40 bg-danger/10";

  return (
    <div className="glass-panel rounded-2xl p-6">
      <div className="mb-3 flex items-start justify-between gap-4">
        <h2 className="font-display text-xl font-semibold tracking-tight">{data.problem_title}</h2>
        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${diffColor}`}>
          {data.difficulty}
        </span>
      </div>
      <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{data.difficulty_reason}</p>
      <div className="flex flex-wrap gap-1.5">
        {data.concepts.map((c) => (
          <span
            key={c}
            className="rounded-md border border-border/60 bg-surface-elevated/50 px-2 py-1 font-mono text-[11px] text-foreground/80"
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-lg font-semibold tracking-tight">{title}</h3>
        <span className="text-xs text-muted-foreground">{subtitle}</span>
      </div>
      {children}
    </div>
  );
}

function ApproachCard({ approach, rank }: { approach: Analysis["approaches"][number]; rank: number }) {
  const conf = Math.max(0, Math.min(100, approach.confidence));
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.05 }}
      className="glass-panel group rounded-2xl p-5 transition hover:border-accent/40"
    >
      <div className="mb-4 flex items-start gap-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-surface-elevated font-mono text-sm text-muted-foreground">
          {rank.toString().padStart(2, "0")}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-display text-base font-semibold">{approach.name}</h4>
            <ConfidenceBar value={conf} />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{approach.why_it_fits}</p>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 border-t border-border/60 pt-4">
        <Metric icon={<Clock className="h-3.5 w-3.5" />} label="Time" value={approach.time_complexity} />
        <Metric icon={<Database className="h-3.5 w-3.5" />} label="Space" value={approach.space_complexity} />
      </div>

      <div>
        <div className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
          <Brain className="h-3 w-3" /> Key steps
        </div>
        <ol className="space-y-1.5 text-sm text-foreground/90">
          {approach.key_steps.map((s, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="mt-0.5 font-mono text-xs text-accent">{i + 1}.</span>
              <span className="leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
      </div>

      {approach.code && <CodeBlock code={approach.code} language={approach.language || "python"} />}
    </motion.div>
  );
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-border/60 bg-[oklch(0.16_0.01_60)]">
      <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
        <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
          <Code2 className="h-3 w-3" /> {language}
        </div>
        <button
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md border border-border/60 px-2 py-1 text-[11px] text-muted-foreground transition hover:border-accent/60 hover:text-foreground"
        >
          {copied ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-foreground/90">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/60 bg-surface-elevated/40 px-3 py-2">
      <div className="mb-0.5 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
        {icon} {label}
      </div>
      <div className="font-mono text-sm">{value}</div>
    </div>
  );
}

function ConfidenceBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-elevated">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full accent-gradient"
        />
      </div>
      <span className="font-mono text-xs text-muted-foreground">{value}%</span>
    </div>
  );
}

function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-6 py-10 text-center text-xs text-muted-foreground">
      Built for engineers who want to <span className="text-foreground">think</span>, not memorize.
    </footer>
  );
}
