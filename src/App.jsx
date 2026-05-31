import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Activity, BookOpen, Brain, Check, ChevronRight, Dumbbell, Flame, Moon, Plus, Shield, Sparkles, Target, Trash2, Trophy, Wallet } from "lucide-react";

const todayKey = () => new Date().toISOString().slice(0, 10);
const days = (n) => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); return d.toISOString().slice(0, 10); });

const STARTER = [
  { id: crypto.randomUUID(), pillar: "Body", icon: "body", identity: "I build a body I respect.", actions: [
    { id: crypto.randomUUID(), title: "Gym or active recovery", weight: 4, done: [] },
    { id: crypto.randomUUID(), title: "Protein-focused meal", weight: 3, done: [] },
    { id: crypto.randomUUID(), title: "Water target", weight: 2, done: [] },
  ]},
  { id: crypto.randomUUID(), pillar: "Mind", icon: "mind", identity: "I control my mind instead of being controlled by moods.", actions: [
    { id: crypto.randomUUID(), title: "Meditate 5 minutes", weight: 3, done: [] },
    { id: crypto.randomUUID(), title: "Read 10 pages", weight: 3, done: [] },
    { id: crypto.randomUUID(), title: "Journal honestly", weight: 2, done: [] },
  ]},
  { id: crypto.randomUUID(), pillar: "Money", icon: "money", identity: "I become financially stable through small daily proof.", actions: [
    { id: crypto.randomUUID(), title: "Make, save, or track money", weight: 4, done: [] },
    { id: crypto.randomUUID(), title: "Learn one money skill", weight: 3, done: [] },
  ]},
  { id: crypto.randomUUID(), pillar: "Life", icon: "life", identity: "I live my life instead of wasting it away.", actions: [
    { id: crypto.randomUUID(), title: "Make the bed", weight: 2, done: [] },
    { id: crypto.randomUUID(), title: "No doomscrolling before bed", weight: 4, done: [] },
    { id: crypto.randomUUID(), title: "One meaningful action", weight: 3, done: [] },
  ]},
];

const MOODS = ["Low", "Okay", "Calm", "Driven", "Happy"];
const QUOTES = [
  "Momentum is not perfection. Momentum is refusing to stop.",
  "One honest action today is proof that you are still in the fight.",
  "Do not let a bad mood decide your future.",
  "Build proof. Let confidence catch up later.",
  "The man you want to become is built through what you repeat.",
];

function icon(name) {
  const c = "h-5 w-5";
  if (name === "body") return <Dumbbell className={c} />;
  if (name === "mind") return <Brain className={c} />;
  if (name === "money") return <Wallet className={c} />;
  return <Sparkles className={c} />;
}

function scoreFor(actions, range = days(14)) {
  const possible = actions.reduce((s, a) => s + a.weight * range.length, 0);
  const earned = actions.reduce((s, a) => s + a.weight * (a.done || []).filter(d => range.includes(d)).length, 0);
  return possible ? Math.round((earned / possible) * 100) : 0;
}

function streak(actions) {
  let count = 0;
  const cursor = new Date();
  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    const didAnything = actions.some(a => (a.done || []).includes(key));
    if (!didAnything) break;
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function coach({ score, mood, lowest, doneToday }) {
  if (mood === "Low") return `Low mood does not mean low character. Do one small action, protect your sleep, and keep Momentum alive. Your weakest pillar right now is ${lowest}.`;
  if (score >= 80) return "You are moving strong. Do not ruin consistency by overdoing it. Finish the day clean and recover properly.";
  if (doneToday === 0) return "Start tiny. Make the bed, drink water, or read one page. Momentum begins when you stop waiting to feel ready.";
  return `Good. You already created proof today. One more action in ${lowest} would make today stronger.`;
}

export default function App() {
  const [pillars, setPillars] = useState(() => JSON.parse(localStorage.getItem("momentum-pillars") || "null") || STARTER);
  const [moods, setMoods] = useState(() => JSON.parse(localStorage.getItem("momentum-moods") || "{}"));
  const [journal, setJournal] = useState(() => JSON.parse(localStorage.getItem("momentum-journal") || "{}"));
  const [proof, setProof] = useState(() => JSON.parse(localStorage.getItem("momentum-proof") || "[]"));
  const [tab, setTab] = useState("Home");
  const [newProof, setNewProof] = useState("");
  const [newAction, setNewAction] = useState({});

  const today = todayKey();
  const allActions = pillars.flatMap(p => p.actions.map(a => ({ ...a, pillarId: p.id, pillar: p.pillar })));
  const doneToday = allActions.filter(a => a.done.includes(today)).length;
  const momentumScore = scoreFor(allActions);
  const pillarScores = pillars.map(p => ({ ...p, score: scoreFor(p.actions) }));
  const lowest = [...pillarScores].sort((a,b) => a.score - b.score)[0]?.pillar || "Life";
  const currentStreak = streak(allActions);
  const quote = QUOTES[new Date().getDate() % QUOTES.length];

  useEffect(() => localStorage.setItem("momentum-pillars", JSON.stringify(pillars)), [pillars]);
  useEffect(() => localStorage.setItem("momentum-moods", JSON.stringify(moods)), [moods]);
  useEffect(() => localStorage.setItem("momentum-journal", JSON.stringify(journal)), [journal]);
  useEffect(() => localStorage.setItem("momentum-proof", JSON.stringify(proof)), [proof]);

  function toggle(pillarId, actionId) {
    setPillars(pillars.map(p => p.id !== pillarId ? p : { ...p, actions: p.actions.map(a => {
      if (a.id !== actionId) return a;
      const isDone = a.done.includes(today);
      return { ...a, done: isDone ? a.done.filter(d => d !== today) : [...a.done, today] };
    }) }));
  }

  function addProof() {
    if (!newProof.trim()) return;
    setProof([{ id: crypto.randomUUID(), date: today, text: newProof.trim() }, ...proof]);
    setNewProof("");
  }

  function addAction(pillarId) {
    const title = newAction[pillarId]?.trim();
    if (!title) return;
    setPillars(pillars.map(p => p.id === pillarId ? { ...p, actions: [...p.actions, { id: crypto.randomUUID(), title, weight: 2, done: [] }] } : p));
    setNewAction({ ...newAction, [pillarId]: "" });
  }

  function deleteAction(pillarId, actionId) {
    setPillars(pillars.map(p => p.id === pillarId ? { ...p, actions: p.actions.filter(a => a.id !== actionId) } : p));
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <header className="mb-5 rounded-[2rem] border border-white/10 bg-[#101010] p-5 shadow-2xl shadow-black/30">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-amber-300/70">Momentum</p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">Live. Don’t just exist.</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">A dark, focused system for body, mind, money, and life. Build proof that you are becoming the man you want to be.</p>
            </div>
            <div className="rounded-3xl border border-amber-300/20 bg-amber-300/10 px-6 py-5">
              <p className="text-sm text-amber-200/70">Momentum Score</p>
              <p className="text-5xl font-bold text-amber-200">{momentumScore}%</p>
            </div>
          </div>
        </header>

        <nav className="mb-5 grid grid-cols-4 gap-2 rounded-3xl border border-white/10 bg-[#101010] p-2">
          {["Home", "Pillars", "Journal", "Proof"].map(x => <button key={x} onClick={() => setTab(x)} className={`rounded-2xl px-3 py-3 text-sm font-medium transition ${tab === x ? "bg-white text-black" : "text-zinc-400 hover:bg-white/10 hover:text-white"}`}>{x}</button>)}
        </nav>

        {tab === "Home" && <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat icon={<Target />} label="Done today" value={`${doneToday}/${allActions.length}`} />
              <Stat icon={<Flame />} label="Current streak" value={`${currentStreak} days`} />
              <Stat icon={<Shield />} label="Weakest pillar" value={lowest} />
            </div>
            <Card>
              <div className="mb-4 flex items-center justify-between"><div><h2 className="text-2xl font-semibold">Today’s Mission</h2><p className="text-sm text-zinc-500">Become stronger than yesterday.</p></div><Activity className="text-amber-200" /></div>
              <div className="grid gap-2">
                {allActions.map(a => <Action key={a.id} action={a} onClick={() => toggle(a.pillarId, a.id)} />)}
              </div>
            </Card>
          </div>
          <div className="grid content-start gap-5">
            <Card>
              <p className="text-sm text-zinc-500">Coach</p>
              <p className="mt-2 rounded-3xl bg-white p-4 text-sm leading-6 text-black">{coach({ score: momentumScore, mood: moods[today], lowest, doneToday })}</p>
            </Card>
            <Card>
              <p className="text-sm text-zinc-500">Mood today</p>
              <div className="mt-3 grid grid-cols-5 gap-2">{MOODS.map(m => <button key={m} onClick={() => setMoods({ ...moods, [today]: m })} className={`rounded-2xl px-2 py-3 text-xs font-medium transition ${moods[today] === m ? "bg-amber-200 text-black" : "bg-white/5 text-zinc-400 hover:bg-white/10"}`}>{m}</button>)}</div>
            </Card>
            <Card>
              <p className="text-sm text-zinc-500">Daily reminder</p>
              <p className="mt-2 text-lg font-medium leading-7">“{quote}”</p>
            </Card>
            <Card>
              <h2 className="mb-4 text-xl font-semibold">Identity Scores</h2>
              <div className="grid gap-3">{pillarScores.map(p => <PillarBar key={p.id} p={p} />)}</div>
            </Card>
          </div>
        </motion.section>}

        {tab === "Pillars" && <section className="grid gap-5">{pillarScores.map(p => <Card key={p.id}>
          <div className="mb-4 flex items-start justify-between gap-3"><div className="flex gap-3"><div className="rounded-2xl bg-white/10 p-3 text-amber-200">{icon(p.icon)}</div><div><h2 className="text-2xl font-semibold">{p.pillar}</h2><p className="text-sm leading-6 text-zinc-400">{p.identity}</p></div></div><span className="text-2xl font-bold text-amber-200">{p.score}%</span></div>
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-amber-200" style={{ width: `${p.score}%` }} /></div>
          <div className="grid gap-2">{p.actions.map(a => <div key={a.id} className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3"><span>{a.title}</span><button onClick={() => deleteAction(p.id, a.id)} className="text-zinc-500 hover:text-white"><Trash2 className="h-4 w-4" /></button></div>)}</div>
          <div className="mt-3 flex gap-2"><input value={newAction[p.id] || ""} onChange={e => setNewAction({ ...newAction, [p.id]: e.target.value })} placeholder="Add action..." className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-amber-200" /><button onClick={() => addAction(p.id)} className="rounded-2xl bg-white px-4 text-black"><Plus /></button></div>
        </Card>)}</section>}

        {tab === "Journal" && <section className="grid gap-5 lg:grid-cols-[1fr_0.8fr]"><Card><h2 className="text-2xl font-semibold">Journal</h2><p className="mt-1 text-sm text-zinc-500">What did you do today that proves you are trying?</p><textarea value={journal[today] || ""} onChange={e => setJournal({ ...journal, [today]: e.target.value })} className="mt-4 min-h-80 w-full resize-none rounded-3xl border border-white/10 bg-black p-4 leading-7 outline-none focus:border-amber-200" placeholder="Be honest. Bad days count too." /></Card><Card><h2 className="mb-4 text-xl font-semibold">Recent Entries</h2><div className="grid gap-3">{Object.entries(journal).reverse().slice(0, 8).map(([d, t]) => <div className="rounded-2xl bg-white/5 p-4" key={d}><p className="text-xs text-zinc-500">{d}</p><p className="mt-1 line-clamp-3 text-sm text-zinc-300">{t}</p></div>)}</div></Card></section>}

        {tab === "Proof" && <section className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]"><Card><h2 className="text-2xl font-semibold">Proof Vault</h2><p className="mt-1 text-sm text-zinc-500">Save wins you want future you to remember.</p><div className="mt-4 flex gap-2"><input value={newProof} onChange={e => setNewProof(e.target.value)} placeholder="Example: Trained even with low mood" className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-amber-200" /><button onClick={addProof} className="rounded-2xl bg-amber-200 px-4 text-black"><Plus /></button></div></Card><Card><h2 className="mb-4 text-xl font-semibold">Timeline</h2><div className="grid gap-3"><div className="rounded-2xl border border-amber-200/20 bg-amber-200/10 p-4"><p className="text-xs text-amber-200/70">31 May 2026</p><p className="font-medium">Started Momentum.</p></div>{proof.map(item => <div key={item.id} className="rounded-2xl bg-white/5 p-4"><p className="text-xs text-zinc-500">{item.date}</p><p className="font-medium">{item.text}</p></div>)}</div></Card></section>}

        <footer className="py-8 text-center text-xs text-zinc-600">Momentum saves privately on this device. One bad day does not erase progress.</footer>
      </div>
    </main>
  );
}

function Card({ children }) { return <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2rem] border border-white/10 bg-[#101010] p-5 shadow-2xl shadow-black/20">{children}</motion.div>; }
function Stat({ icon, label, value }) { return <Card><div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-amber-200">{React.cloneElement(icon, { className: "h-5 w-5" })}</div><p className="text-sm text-zinc-500">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></Card>; }
function Action({ action, onClick }) { const done = action.done.includes(todayKey()); return <button onClick={onClick} className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-left transition hover:bg-white/10"><span className="flex items-center gap-3"><span className={`flex h-7 w-7 items-center justify-center rounded-full border ${done ? "border-amber-200 bg-amber-200 text-black" : "border-white/20 text-transparent"}`}><Check className="h-4 w-4" /></span><span><span className={done ? "text-zinc-500 line-through" : "text-white"}>{action.title}</span><span className="block text-xs text-zinc-600">{action.pillar} • +{action.weight} momentum</span></span></span><ChevronRight className="h-4 w-4 text-zinc-600" /></button>; }
function PillarBar({ p }) { return <div><div className="mb-1 flex justify-between text-sm"><span className="flex items-center gap-2 text-zinc-300">{icon(p.icon)} {p.pillar}</span><span className="text-amber-200">{p.score}%</span></div><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-amber-200" style={{ width: `${p.score}%` }} /></div></div>; }
