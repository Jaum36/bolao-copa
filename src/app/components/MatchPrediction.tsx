import { useState } from "react";

export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  date: string;
  group?: string;
  stage?: string;
  homeScore?: number;
  awayScore?: number;
  finished: boolean;
  isLocked?: boolean; // Nova flag manual controlada pelo Admin
}

export interface Prediction {
  matchId: string;
  userId: string;
  homeScore: number;
  awayScore: number;
}

interface MatchPredictionProps {
  match: Match;
  userId: string;
  prediction?: Prediction;
  onSavePrediction: (prediction: Prediction) => void;
  readOnly?: boolean;
}

export function MatchPrediction({
  match,
  userId,
  prediction,
  onSavePrediction,
  readOnly = false,
}: MatchPredictionProps) {
  const [homeScore, setHomeScore] = useState(prediction?.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState(prediction?.awayScore ?? 0);

  // Agora a trava é 100% manual (controlada pelo Admin) ou quando o jogo acaba
  const isMatchLocked = match.isLocked || match.finished;

  // Oculta se estiver no modo de leitura (visualizando outro usuário) e o jogo ainda NÃO foi bloqueado
  const isHidden = readOnly && !isMatchLocked;

  const handleSave = () => {
    onSavePrediction({ matchId: match.id, userId, homeScore, awayScore });
  };

  const getPoints = () => {
    if (
      !match.finished ||
      match.homeScore === undefined ||
      match.awayScore === undefined
    )
      return null;
    if (!prediction) return 0;

    let points = 0;
    const actualHome = match.homeScore;
    const actualAway = match.awayScore;
    const predHome = prediction.homeScore;
    const predAway = prediction.awayScore;

    if (predHome === actualHome && predAway === actualAway) {
      points += 12;
    } else {
      const actualWinner =
        actualHome > actualAway
          ? "home"
          : actualHome < actualAway
            ? "away"
            : "draw";
      const predWinner =
        predHome > predAway ? "home" : predHome < predAway ? "away" : "draw";
      if (actualWinner === predWinner) points += 5;
      if (predHome === actualHome) points += 3;
      if (predAway === actualAway) points += 3;
      if (Math.abs(actualHome - actualAway) === Math.abs(predHome - predAway))
        points += 4;
    }
    return points;
  };

  const points = getPoints();
  const formattedDate = new Date(match.date).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`bg-white dark:bg-slate-800 rounded-lg shadow p-3 sm:p-4 transition-colors ${isMatchLocked ? "bg-gray-50 dark:bg-slate-900/50 opacity-90" : ""}`}
    >
      <div className="text-xs text-gray-500 dark:text-gray-400 mb-3 text-center sm:text-left flex justify-between items-center">
        <span>{match.group || match.stage}</span>
        <span className="font-medium text-blue-600 dark:text-blue-400">
          {formattedDate}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
        <div className="flex-1 text-center sm:text-right w-full">
          <div className="font-semibold text-gray-800 dark:text-gray-200 text-sm sm:text-base">
            {match.homeTeam}
          </div>
          {match.finished && (
            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
              {match.homeScore}
            </div>
          )}
        </div>

        <div className="flex gap-2 items-center justify-center">
          {isHidden ? (
            <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 dark:bg-slate-700/50 rounded border border-gray-200 dark:border-slate-600 text-gray-400 dark:text-gray-500 font-bold">
              <span className="w-4 text-center">?</span>
              <span>×</span>
              <span className="w-4 text-center">?</span>
            </div>
          ) : (
            <>
              <input
                value={homeScore}
                onChange={(e) => setHomeScore(parseInt(e.target.value) || 0)}
                disabled={isMatchLocked || readOnly}
                className="w-12 sm:w-14 px-1 sm:px-2 py-1 text-center border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded disabled:bg-gray-100 dark:disabled:bg-slate-800/80 disabled:text-gray-500 transition-colors"
              />
              <span className="text-gray-500 dark:text-gray-400 font-bold">
                ×
              </span>
              <input
                value={awayScore}
                onChange={(e) => setAwayScore(parseInt(e.target.value) || 0)}
                disabled={isMatchLocked || readOnly}
                className="w-12 sm:w-14 px-1 sm:px-2 py-1 text-center border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded disabled:bg-gray-100 dark:disabled:bg-slate-800/80 disabled:text-gray-500 transition-colors"
              />
            </>
          )}
        </div>

        <div className="flex-1 text-center sm:text-left w-full">
          <div className="font-semibold text-gray-800 dark:text-gray-200 text-sm sm:text-base">
            {match.awayTeam}
          </div>
          {match.finished && (
            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
              {match.awayScore}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        {!readOnly && !isMatchLocked ? (
          <button
            onClick={handleSave}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            Salvar Palpite
          </button>
        ) : match.finished ? (
          <div
            className={`text-sm font-semibold text-center w-full sm:text-left ${points && points > 0 ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}`}
          >
            {points !== null ? `${points} pontos` : "Sem palpite"}
          </div>
        ) : isHidden ? (
          <div className="text-sm font-medium text-gray-400 dark:text-gray-500 text-center w-full sm:text-left bg-gray-50 dark:bg-slate-800 py-1.5 rounded">
            🔒 Oculto até o jogo ser bloqueado
          </div>
        ) : (
          <div className="text-sm font-semibold text-orange-600 dark:text-orange-400 text-center w-full sm:text-left bg-orange-50 dark:bg-orange-900/20 py-1.5 rounded">
            🔒 Palpites Encerrados
          </div>
        )}
      </div>
    </div>
  );
}
