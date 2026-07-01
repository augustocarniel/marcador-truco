"use client";

import { useState, useEffect, useRef } from "react";

const MAX_SCORE = 12;
const START_SCORE = 0;

const TRUCO_VALUES = [
  { label: "Truco", points: 3 },
  { label: "Seis", points: 6 },
  { label: "Nove", points: 9 },
];

const DEFAULT_NAMES = { nos: "Nós", eles: "Eles" };
const NAMES_STORAGE_KEY = "marcador-truco-names";

export default function Scoreboard() {
  const [scores, setScores] = useState({ nos: START_SCORE, eles: START_SCORE });
  const [pernas, setPernas] = useState({ nos: 0, eles: 0 });
  const [teamNames, setTeamNames] = useState(DEFAULT_NAMES);
  const [winner, setWinner] = useState(null);
  const winTimer = useRef(null);
  const namesLoaded = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(NAMES_STORAGE_KEY);
      if (saved) setTeamNames({ ...DEFAULT_NAMES, ...JSON.parse(saved) });
    } catch {
      /* ignore */
    }
    namesLoaded.current = true;
  }, []);

  useEffect(() => {
    if (!namesLoaded.current) return;
    localStorage.setItem(NAMES_STORAGE_KEY, JSON.stringify(teamNames));
  }, [teamNames]);

  const setTeamName = (team, name) => {
    setTeamNames((prev) => ({ ...prev, [team]: name }));
  };

  useEffect(() => {
    const team =
      scores.nos === MAX_SCORE ? "nos" : scores.eles === MAX_SCORE ? "eles" : null;

    if (!team) return;

    setPernas((prev) => ({ ...prev, [team]: prev[team] + 1 }));
    setWinner(team);

    winTimer.current = setTimeout(() => {
      setScores({ nos: START_SCORE, eles: START_SCORE });
      setWinner(null);
    }, 2000);

    return () => clearTimeout(winTimer.current);
  }, [scores]);

  const changeScore = (team, delta) => {
    if (winner) return;

    setScores((prev) => {
      const next = Math.min(MAX_SCORE, prev[team] + delta);
      if (next < START_SCORE) return prev;
      return { ...prev, [team]: next };
    });
  };

  const resetAll = () => {
    clearTimeout(winTimer.current);
    setScores({ nos: START_SCORE, eles: START_SCORE });
    setPernas({ nos: 0, eles: 0 });
    setWinner(null);
  };

  return (
    <div className="relative flex min-h-full flex-col">
      {/* Header */}
      <header className="px-4 pt-8 pb-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold/70">
          Truco Paulista
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-cream">
          Marcador
        </h1>
      </header>

      {/* Pernas */}
      <div className="mx-4 mb-6 flex items-center justify-center gap-3 rounded-2xl border border-gold/20 bg-black/20 px-4 py-3 backdrop-blur-sm">
        <PernaBadge label={teamNames.nos} count={pernas.nos} accent="nos" />
        <span className="text-sm font-medium text-cream/40">pernas</span>
        <PernaBadge label={teamNames.eles} count={pernas.eles} accent="eles" />
      </div>

      {/* Score panels */}
      <div className="flex flex-1 flex-row items-stretch gap-2 px-3 sm:gap-4 sm:px-4">
        <TeamPanel
          name={teamNames.nos}
          accent="nos"
          score={scores.nos}
          onNameChange={(name) => setTeamName("nos", name)}
          onAddPoints={(pts) => changeScore("nos", pts)}
          onIncrement={() => changeScore("nos", 1)}
          onDecrement={() => changeScore("nos", -1)}
        />
        <TeamPanel
          name={teamNames.eles}
          accent="eles"
          score={scores.eles}
          onNameChange={(name) => setTeamName("eles", name)}
          onAddPoints={(pts) => changeScore("eles", pts)}
          onIncrement={() => changeScore("eles", 1)}
          onDecrement={() => changeScore("eles", -1)}
        />
      </div>

      {/* Footer */}
      <footer className="px-4 py-6 text-center">
        <button
          onClick={resetAll}
          className="rounded-full border border-cream/20 px-6 py-2.5 text-sm font-medium text-cream/60 transition-colors hover:border-cream/40 hover:text-cream"
        >
          Zerar tudo
        </button>
        <p className="mt-3 text-xs text-cream/30">0 a 12 · nova perna automática</p>
      </footer>

      {/* Win overlay */}
      {winner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="animate-bounce-in mx-6 max-w-sm rounded-3xl border border-gold/40 bg-felt-light px-8 py-10 text-center shadow-2xl">
            <p className="text-5xl">🃏</p>
            <p className="mt-4 font-display text-2xl font-bold text-cream">
              {teamNames[winner]} ganhou!
            </p>
            <p className="mt-2 text-cream/60">Nova perna iniciada</p>
          </div>
        </div>
      )}
    </div>
  );
}

function PernaBadge({ label, count, accent }) {
  const color = accent === "nos" ? "text-nos" : "text-eles";
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-cream/50">{label}</span>
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-full bg-black/30 font-display text-lg font-bold ${color}`}
      >
        {count}
      </span>
    </div>
  );
}

function EditableName({ value, onChange, accent }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef(null);
  const colorClass = accent === "nos" ? "text-nos" : "text-eles";

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const save = () => {
    const trimmed = draft.trim();
    if (trimmed) onChange(trimmed);
    else setDraft(value);
    setEditing(false);
  };

  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
          if (e.key === "Escape") cancel();
        }}
        maxLength={20}
        className={`w-full max-w-full border-b-2 bg-transparent text-center font-display text-base font-bold outline-none sm:text-xl ${colorClass}`}
        style={{ borderColor: "currentColor" }}
        aria-label="Editar nome do time"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className={`font-display text-base font-bold sm:text-xl ${colorClass} underline decoration-dotted decoration-cream/30 underline-offset-4`}
      title="Toque para editar o nome"
    >
      {value}
    </button>
  );
}

function TeamPanel({
  name,
  score,
  accent,
  onNameChange,
  onAddPoints,
  onIncrement,
  onDecrement,
}) {
  const isNos = accent === "nos";
  const borderColor = isNos ? "border-nos/40" : "border-eles/40";
  const glowColor = isNos ? "shadow-nos/20" : "shadow-eles/20";
  const btnColor = isNos
    ? "bg-nos hover:bg-nos-dark active:bg-nos-dark"
    : "bg-eles hover:bg-eles-dark active:bg-eles-dark";
  const trucoBtnColor = isNos
    ? "border-nos/50 text-nos hover:bg-nos/20"
    : "border-eles/50 text-eles hover:bg-eles/20";

  return (
    <div
      className={`flex min-w-0 flex-1 flex-col items-center rounded-2xl border-2 ${borderColor} bg-felt-light/80 p-3 shadow-lg sm:rounded-3xl sm:p-5 ${glowColor}`}
    >
      <EditableName value={name} onChange={onNameChange} accent={accent} />

      <div className="my-3 flex flex-1 items-center justify-center sm:my-6">
        <span className="font-display text-6xl font-black tabular-nums text-cream sm:text-8xl">
          {score}
        </span>
      </div>

      <div className="flex w-full flex-col gap-1.5 sm:gap-2">
        {TRUCO_VALUES.map(({ label, points }) => (
          <button
            key={label}
            onClick={() => onAddPoints(points)}
            disabled={score >= MAX_SCORE}
            className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 transition-all active:scale-95 disabled:opacity-30 disabled:active:scale-100 sm:rounded-xl sm:px-3 sm:py-2.5 ${trucoBtnColor}`}
            aria-label={`${label} — ${points} pontos para ${name}`}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wide sm:text-xs">
              {label}
            </span>
            <span className="text-base font-bold sm:text-lg">+{points}</span>
          </button>
        ))}
      </div>

      <div className="mt-2 flex w-full gap-2 sm:mt-3 sm:gap-3">
        <button
          onClick={onDecrement}
          disabled={score <= START_SCORE}
          className="flex h-12 flex-1 items-center justify-center rounded-xl bg-black/30 text-2xl font-bold text-cream transition-all hover:bg-black/50 active:scale-95 disabled:opacity-30 disabled:active:scale-100 sm:h-14 sm:rounded-2xl sm:text-3xl"
          aria-label={`Diminuir pontos de ${name}`}
        >
          −
        </button>
        <button
          onClick={onIncrement}
          disabled={score >= MAX_SCORE}
          className={`flex h-12 flex-1 items-center justify-center rounded-xl text-2xl font-bold text-white transition-all active:scale-95 disabled:opacity-30 disabled:active:scale-100 sm:h-14 sm:rounded-2xl sm:text-3xl ${btnColor}`}
          aria-label={`Aumentar 1 ponto para ${name}`}
        >
          +
        </button>
      </div>
    </div>
  );
}
