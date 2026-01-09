"use client";
import React from "react";
import Link from "next/link";
import { Button, Card, Input } from "@/components/ui";
import Markdown from "@/components/markdown";
import { useTheme } from "@/components/theme-provider";

type Subject = { id: string; name: string };
type Message = { id: string; role: "user"|"assistant"; content: string };
type Chat = { id: string; title: string; messages: Message[] };

const DEFAULT_SUBJECTS = ["Matemáticas","Física","Mecánica","Electromagnetismo","Termodinámica","Métodos Numéricos"];

export default function AppShell() {
  const { theme, toggle } = useTheme();
  const [subjects, setSubjects] = React.useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = React.useState<string | null>(null);
  const [chats, setChats] = React.useState<Chat[]>([]);
  const [selectedChatId, setSelectedChatId] = React.useState<string | null>(null);
  const [mode, setMode] = React.useState<"step"|"fast">("step");
  const [input, setInput] = React.useState("");
  const [creatingSubject, setCreatingSubject] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [status, setStatus] = React.useState<{provider:string; model:string|null} | null>(null);

  async function loadSubjects() {
    const res = await fetch("/api/subjects");
    const data = await res.json();
    setSubjects(data);
    if (!selectedSubjectId && data[0]?.id) setSelectedSubjectId(data[0].id);
  }

  async function ensureDefaultsIfEmpty() {
    const res = await fetch("/api/subjects");
    const data: Subject[] = await res.json();
    if (data.length === 0) {
      for (const name of DEFAULT_SUBJECTS) {
        await fetch("/api/subjects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
      }
    }
  }

  async function loadChats(subjectId: string) {
    const res = await fetch(`/api/chats?subjectId=${encodeURIComponent(subjectId)}`);
    const data: Chat[] = await res.json();
    setChats(data);
    if (!selectedChatId && data[0]?.id) setSelectedChatId(data[0].id);
  }

  React.useEffect(() => {
    (async () => {
      await loadSubjects();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/status");
        const data = await res.json();
        setStatus({ provider: data.provider, model: data.model });
      } catch {}
    })();
  }, []);


  React.useEffect(() => {
    if (!selectedSubjectId) return;
    loadChats(selectedSubjectId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubjectId]);

  const selectedSubject = subjects.find(s => s.id === selectedSubjectId) || null;
  const selectedChat = chats.find(c => c.id === selectedChatId) || null;

  async function createSubject() {
    const name = creatingSubject.trim();
    if (!name) return;
    await fetch("/api/subjects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
    setCreatingSubject("");
    await loadSubjects();
  }

  async function newChat() {
    if (!selectedSubjectId) return;
    const res = await fetch("/api/chats", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subjectId: selectedSubjectId, title: `Chat ${Math.max(2, chats.length+1)}` }) });
    const chat: Chat = await res.json();
    await loadChats(selectedSubjectId);
    setSelectedChatId(chat.id);
  }

  async function send() {
    if (!selectedChatId || !selectedSubject) return;
    const msg = input.trim();
    if (!msg) return;

    setInput("");
    setLoading(true);

    // optimistic UI
    setChats(prev => prev.map(c => c.id === selectedChatId
      ? ({ ...c, messages: [...(c.messages||[]), { id: crypto.randomUUID(), role: "user", content: msg } as any] })
      : c
    ));

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId: selectedChatId, subjectName: selectedSubject.name, mode, message: msg })
    });
    const data = await res.json();

    setChats(prev => prev.map(c => c.id === selectedChatId
      ? ({ ...c, messages: [...(c.messages||[]), { id: crypto.randomUUID(), role: "assistant", content: data.content } as any] })
      : c
    ));

    setLoading(false);
  }

  return (
    <div className="h-screen flex">
      <aside className="w-72 border-r border-zinc-200 dark:border-zinc-800 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="font-semibold">EngiTutor AI</div>
          <Button variant="ghost" onClick={toggle} title="Tema">{theme === "light" ? "🌙" : "☀️"}</Button>
        </div>

        <div className="text-xs opacity-70">
          <Link href="/about">Acerca de</Link> · <Link href="/privacy">Privacidad</Link>
        </div>

        <Card className="p-3">
          <div className="text-xs font-medium opacity-70 mb-2">Asignaturas</div>
          <div className="flex flex-col gap-1">
            {subjects.map(s => (
              <button
                key={s.id}
                onClick={() => { setSelectedSubjectId(s.id); setSelectedChatId(null); }}
                className={`text-left px-2 py-2 rounded-lg text-sm transition ${
                  s.id === selectedSubjectId ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="mt-3 flex gap-2">
            <Input placeholder="Nueva asignatura…" value={creatingSubject} onChange={e => setCreatingSubject(e.target.value)} />
            <Button onClick={createSubject}>+</Button>
          </div>
        </Card>

        <Card className="p-3 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-medium opacity-70">Chats</div>
            <Button variant="ghost" onClick={newChat} title="Nuevo chat">＋</Button>
          </div>
          <div className="flex flex-col gap-1 overflow-auto">
            {chats.map(c => (
              <button
                key={c.id}
                onClick={() => setSelectedChatId(c.id)}
                className={`text-left px-2 py-2 rounded-lg text-sm transition ${
                  c.id === selectedChatId ? "bg-zinc-100 dark:bg-zinc-900" : "hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>
        </Card>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="border-b border-zinc-200 dark:border-zinc-800 p-4 flex items-center justify-between">
          <div>
            <div className="text-sm font-medium">{selectedSubject?.name ?? "—"}</div>
            <div className="text-xs opacity-70">Modo {mode === "step" ? "PASO A PASO" : "RÁPIDO"} · LaTeX</div>
          </div>
          <div className="flex gap-2 items-center">
            {status && (
              <span className="text-xs px-2 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 opacity-80">
                {status.provider.toUpperCase()}{status.model ? ` · ${status.model}` : ""}
              </span>
            )}
            <Button variant={mode==="step" ? "primary":"ghost"} onClick={() => setMode("step")}>Paso a paso</Button>
            <Button variant={mode==="fast" ? "primary":"ghost"} onClick={() => setMode("fast")}>Rápido</Button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6 space-y-4">
          {!selectedChat && <div className="text-sm opacity-70">Crea/selecciona un chat para empezar.</div>}

          {selectedChat?.messages?.map(m => (
            <div key={m.id} className={`max-w-3xl ${m.role === "user" ? "ml-auto" : ""}`}>
              <Card className={`p-4 ${m.role === "user" ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100" : ""}`}>
                {m.role === "assistant" ? <Markdown content={m.content} /> : <div className="whitespace-pre-wrap">{m.content}</div>}
              </Card>
            </div>
          ))}

          {loading && <div className="max-w-3xl"><Card className="p-4 opacity-70">Generando…</Card></div>}
        </div>

        <footer className="border-t border-zinc-200 dark:border-zinc-800 p-4">
          <div className="max-w-4xl mx-auto flex gap-3">
            <textarea
              className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 outline-none focus:ring-2 focus:ring-zinc-300 dark:focus:ring-zinc-700 min-h-[44px] max-h-40 resize-y"
              placeholder="Pega el enunciado completo y qué te piden…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            />
            <Button onClick={send} disabled={loading}>Enviar</Button>
          </div>
          <div className="max-w-4xl mx-auto mt-2 text-xs opacity-60">
            MVP en modo DEMO. Para respuestas reales, configura un proveedor LLM.
          </div>
        </footer>
      </main>
    </div>
  );
}
