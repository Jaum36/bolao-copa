import { useEffect, useState } from "react";
import { doc, updateDoc, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Match } from "./MatchPrediction";
import { toast } from "react-toastify";
import SuccessToast from "./toasts/SuccessToast";
import ErrorToast from "./toasts/ErrorToast";

interface AdminPanelProps {
  matches: Match[];
  teams: string[];
  players: string[];
  actualFinalResults: { champion?: string; runnerUp?: string; third?: string };
  actualAwards: {
    topScorer?: string;
    topAssist?: string;
    mvp?: string;
    bestGoalkeeper?: string;
    bestYoungPlayer?: string;
    bestDefender?: string;
  };
}

const toastConfig = {
  style: { padding: 0, background: "transparent", boxShadow: "none" },
  closeButton: false,
};

export function AdminPanel({
  matches,
  teams,
  players,
  actualFinalResults,
  actualAwards,
}: AdminPanelProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Estados locais para a Fase Final e Prêmios
  const [champion, setChampion] = useState("");
  const [runnerUp, setRunnerUp] = useState("");
  const [third, setThird] = useState("");
  const [topScorer, setTopScorer] = useState("");
  const [topAssist, setTopAssist] = useState("");
  const [mvp, setMvp] = useState("");
  const [bestGoalkeeper, setBestGoalkeeper] = useState("");
  const [bestYoungPlayer, setBestYoungPlayer] = useState("");
  const [bestDefender, setBestDefender] = useState("");

  useEffect(() => {
    setChampion(actualFinalResults.champion || "");
    setRunnerUp(actualFinalResults.runnerUp || "");
    setThird(actualFinalResults.third || "");
  }, [actualFinalResults]);

  useEffect(() => {
    setTopScorer(actualAwards.topScorer || "");
    setTopAssist(actualAwards.topAssist || "");
    setMvp(actualAwards.mvp || "");
    setBestGoalkeeper(actualAwards.bestGoalkeeper || "");
    setBestYoungPlayer(actualAwards.bestYoungPlayer || "");
    setBestDefender(actualAwards.bestDefender || "");
  }, [actualAwards]);

  const handleUpdateFinalPhase = async () => {
    try {
      await setDoc(doc(db, "officialResults", "finalPhase"), {
        champion,
        runnerUp,
        third,
      });
      toast(
        <SuccessToast
          title="Sucesso!"
          description="Resultado Oficial da Fase Final atualizado."
        />,
        toastConfig,
      );
    } catch (error) {
      toast(
        <ErrorToast
          title="Erro"
          description="Não foi possível salvar a Fase Final Oficial."
        />,
        toastConfig,
      );
    }
  };

  const handleUpdateAwards = async () => {
    try {
      await setDoc(doc(db, "officialResults", "awards"), {
        topScorer,
        topAssist,
        mvp,
        bestGoalkeeper,
        bestYoungPlayer,
        bestDefender,
      });
      toast(
        <SuccessToast
          title="Sucesso!"
          description="Prêmios Oficiais atualizados."
        />,
        toastConfig,
      );
    } catch (error) {
      toast(
        <ErrorToast
          title="Erro"
          description="Não foi possível salvar os Prêmios Oficiais."
        />,
        toastConfig,
      );
    }
  };

  // Nova assinatura da função: aceita o boolean `isLocked`
  const handleUpdateMatch = async (
    matchId: string,
    homeScore: number,
    awayScore: number,
    isFinished: boolean,
    isLocked: boolean,
  ) => {
    setLoadingId(matchId);
    try {
      const matchRef = doc(db, "matches", matchId);
      await updateDoc(matchRef, {
        homeScore,
        awayScore,
        finished: isFinished,
        isLocked: isLocked,
      });
      toast(
        <SuccessToast
          title="Sucesso!"
          description="Resultado oficial da partida atualizado."
        />,
        toastConfig,
      );
    } catch (error) {
      toast(
        <ErrorToast
          title="Erro"
          description="Não foi possível atualizar o resultado da partida."
        />,
        toastConfig,
      );
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-10">
      <div className="mb-6 border-b border-gray-200 dark:border-slate-700 pb-4">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          Painel de Administração
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Atenção: Os resultados que você definir aqui serão os "Resultados
          Oficiais". Assim que clicar em "Atualizar", os pontos de todos os
          utilizadores serão recalculados em tempo real no Placar.
        </p>
      </div>

      {/* SEÇÃO 1: FASE FINAL OFICIAL */}
      <div className="bg-gray-50 dark:bg-slate-900/50 p-6 rounded-lg border border-gray-200 dark:border-slate-700">
        <h3 className="text-lg font-bold mb-4 dark:text-white border-b pb-2 dark:border-slate-700">
          🏆 Resultados Oficiais: Fase Final
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium dark:text-gray-300 mb-1">
              Campeão
            </label>
            <select
              value={champion}
              onChange={(e) => setChampion(e.target.value)}
              className="w-full px-3 py-2 border rounded-md dark:bg-slate-700 dark:text-white dark:border-slate-600 outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="">Selecione...</option>
              {teams.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium dark:text-gray-300 mb-1">
              Vice-campeão
            </label>
            <select
              value={runnerUp}
              onChange={(e) => setRunnerUp(e.target.value)}
              className="w-full px-3 py-2 border rounded-md dark:bg-slate-700 dark:text-white dark:border-slate-600 outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="">Selecione...</option>
              {teams.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium dark:text-gray-300 mb-1">
              Terceiro Colocado
            </label>
            <select
              value={third}
              onChange={(e) => setThird(e.target.value)}
              className="w-full px-3 py-2 border rounded-md dark:bg-slate-700 dark:text-white dark:border-slate-600 outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="">Selecione...</option>
              {teams.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            onClick={handleUpdateFinalPhase}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium text-sm rounded-md transition-colors"
          >
            Atualizar
          </button>
        </div>
      </div>

      {/* SEÇÃO 2: PRÊMIOS OFICIAIS */}
      <div className="bg-gray-50 dark:bg-slate-900/50 p-6 rounded-lg border border-gray-200 dark:border-slate-700">
        <h3 className="text-lg font-bold mb-4 dark:text-white border-b pb-2 dark:border-slate-700">
          🏅 Resultados Oficiais: Prêmios Individuais
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {[
            { label: "Artilheiro", value: topScorer, setter: setTopScorer },
            {
              label: "Maior Assistente",
              value: topAssist,
              setter: setTopAssist,
            },
            { label: "Melhor Jogador (MVP)", value: mvp, setter: setMvp },
            {
              label: "Melhor Goleiro",
              value: bestGoalkeeper,
              setter: setBestGoalkeeper,
            },
            {
              label: "Melhor Jogador Jovem",
              value: bestYoungPlayer,
              setter: setBestYoungPlayer,
            },
            {
              label: "Melhor Defesa",
              value: bestDefender,
              setter: setBestDefender,
            },
          ].map((award) => (
            <div key={award.label}>
              <label className="block text-sm font-medium dark:text-gray-300 mb-1">
                {award.label}
              </label>
              <select
                value={award.value}
                onChange={(e) => award.setter(e.target.value)}
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-700 dark:text-white dark:border-slate-600 outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="">Selecione...</option>
                {players.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <div className="flex justify-end">
          <button
            onClick={handleUpdateAwards}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium text-sm rounded-md transition-colors"
          >
            Atualizar
          </button>
        </div>
      </div>

      {/* SEÇÃO 3: PARTIDAS OFICIAIS */}
      <div>
        <h3 className="text-lg font-bold mb-4 dark:text-white border-b pb-2 dark:border-slate-700">
          ⚽ Resultados Oficiais: Jogos
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((match) => {
            const [home, setHome] = useState(match.homeScore ?? 0);
            const [away, setAway] = useState(match.awayScore ?? 0);
            const [finished, setFinished] = useState(match.finished);
            const [locked, setLocked] = useState(match.isLocked ?? false);

            return (
              <div
                key={match.id}
                className={`p-4 rounded-lg shadow border transition-colors ${finished ? "bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-900/30" : "bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-700"}`}
              >
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium tracking-wide uppercase">
                  {match.group}
                </div>

                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="font-semibold w-1/3 text-right dark:text-white text-sm sm:text-base">
                    {match.homeTeam}
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      value={home}
                      onChange={(e) => setHome(Number(e.target.value))}
                      className="w-12 px-2 py-1 text-center border rounded dark:bg-slate-700 dark:text-white dark:border-slate-600 focus:ring-2 focus:ring-red-500 outline-none"
                    />
                    <span className="font-bold text-gray-400">X</span>
                    <input
                      value={away}
                      onChange={(e) => setAway(Number(e.target.value))}
                      className="w-12 px-2 py-1 text-center border rounded dark:bg-slate-700 dark:text-white dark:border-slate-600 focus:ring-2 focus:ring-red-500 outline-none"
                    />
                  </div>
                  <span className="font-semibold w-1/3 text-left dark:text-white text-sm sm:text-base">
                    {match.awayTeam}
                  </span>
                </div>

                <div className="flex flex-col xl:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-slate-700">
                  <div className="flex flex-col sm:flex-row gap-4 w-full xl:w-auto">
                    {/* Botão de Bloquear Palpites */}
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={locked}
                        onChange={(e) => setLocked(e.target.checked)}
                        className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                      />
                      Bloquear Palpites
                    </label>

                    {/* Botão de Jogo Encerrado */}
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={finished}
                        onChange={(e) => {
                          setFinished(e.target.checked);
                          if (e.target.checked) setLocked(true); // Bloqueia automaticamente ao encerrar
                        }}
                        className="rounded text-red-600 focus:ring-red-500 w-4 h-4"
                      />
                      Jogo Encerrado
                    </label>
                  </div>

                  <button
                    onClick={() =>
                      handleUpdateMatch(match.id, home, away, finished, locked)
                    }
                    disabled={loadingId === match.id}
                    className="w-full xl:w-auto px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium text-sm rounded-md transition-colors disabled:opacity-50"
                  >
                    {loadingId === match.id ? "A salvar..." : "Atualizar"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
