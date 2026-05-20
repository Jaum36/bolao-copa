import { useState } from "react";

export interface AwardsPrediction {
  userId: string;
  topScorer?: string;
  topAssist?: string;
  mvp?: string;
  bestGoalkeeper?: string;
  bestYoungPlayer?: string;
  bestDefender?: string;
}

interface AwardsPredictionsProps {
  userId: string;
  prediction?: AwardsPrediction;
  players: string[];
  actualAwards?: {
    topScorer?: string;
    topAssist?: string;
    mvp?: string;
    bestGoalkeeper?: string;
    bestYoungPlayer?: string;
    bestDefender?: string;
  };
  onSavePrediction: (prediction: AwardsPrediction) => void;
  readOnly?: boolean; // Nova propriedade
}

export function AwardsPredictions({
  userId,
  prediction,
  players,
  actualAwards,
  onSavePrediction,
  readOnly = false,
}: AwardsPredictionsProps) {
  const [topScorer, setTopScorer] = useState(prediction?.topScorer || "");
  const [topAssist, setTopAssist] = useState(prediction?.topAssist || "");
  const [mvp, setMvp] = useState(prediction?.mvp || "");
  const [bestGoalkeeper, setBestGoalkeeper] = useState(
    prediction?.bestGoalkeeper || "",
  );
  const [bestYoungPlayer, setBestYoungPlayer] = useState(
    prediction?.bestYoungPlayer || "",
  );
  const [bestDefender, setBestDefender] = useState(
    prediction?.bestDefender || "",
  );

  const handleSave = () => {
    onSavePrediction({
      userId,
      topScorer,
      topAssist,
      mvp,
      bestGoalkeeper,
      bestYoungPlayer,
      bestDefender,
    });
  };

  const getPoints = () => {
    if (!actualAwards || !prediction) return 0;
    let points = 0;
    if (
      actualAwards.topScorer &&
      prediction.topScorer === actualAwards.topScorer
    )
      points += 15;
    if (
      actualAwards.topAssist &&
      prediction.topAssist === actualAwards.topAssist
    )
      points += 10;
    if (actualAwards.mvp && prediction.mvp === actualAwards.mvp) points += 15;
    if (
      actualAwards.bestGoalkeeper &&
      prediction.bestGoalkeeper === actualAwards.bestGoalkeeper
    )
      points += 12;
    if (
      actualAwards.bestYoungPlayer &&
      prediction.bestYoungPlayer === actualAwards.bestYoungPlayer
    )
      points += 10;
    if (
      actualAwards.bestDefender &&
      prediction.bestDefender === actualAwards.bestDefender
    )
      points += 10;
    return points;
  };

  const awards = [
    {
      label: "Artilheiro",
      value: topScorer,
      setter: setTopScorer,
      actual: actualAwards?.topScorer,
      points: 15,
    },
    {
      label: "Maior Assistente",
      value: topAssist,
      setter: setTopAssist,
      actual: actualAwards?.topAssist,
      points: 10,
    },
    {
      label: "Melhor Jogador",
      value: mvp,
      setter: setMvp,
      actual: actualAwards?.mvp,
      points: 15,
    },
    {
      label: "Melhor Goleiro",
      value: bestGoalkeeper,
      setter: setBestGoalkeeper,
      actual: actualAwards?.bestGoalkeeper,
      points: 12,
    },
    {
      label: "Melhor Jogador Jovem",
      value: bestYoungPlayer,
      setter: setBestYoungPlayer,
      actual: actualAwards?.bestYoungPlayer,
      points: 10,
    },
    {
      label: "Melhor Defesa",
      value: bestDefender,
      setter: setBestDefender,
      actual: actualAwards?.bestDefender,
      points: 10,
    },
  ];

  const points = getPoints();
  const isAllFinished = !!(
    actualAwards?.topScorer &&
    actualAwards?.topAssist &&
    actualAwards?.mvp &&
    actualAwards?.bestGoalkeeper &&
    actualAwards?.bestYoungPlayer &&
    actualAwards?.bestDefender
  );

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 sm:p-6 transition-colors">
      <h2 className="text-xl sm:text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Premiações Individuais
      </h2>

      <div className="space-y-4">
        {awards.map((award) => {
          const isFieldFinished = !!award.actual;
          const isHit = award.actual && award.value === award.actual;

          return (
            <div key={award.label}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {award.label} ({award.points} pontos)
              </label>
              <select
                value={award.value}
                onChange={(e) => award.setter(e.target.value)}
                disabled={isFieldFinished || readOnly || players.length === 0}
                className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 dark:disabled:bg-slate-800 bg-white dark:bg-slate-700 text-gray-900 dark:text-white transition-colors"
              >
                <option value="">
                  {players.length === 0
                    ? "Aguardando lista de jogadores..."
                    : "Selecione..."}
                </option>
                {players.map((player) => (
                  <option key={player} value={player}>
                    {player}
                  </option>
                ))}
              </select>

              {isFieldFinished && award.actual && (
                <div className="mt-1 text-sm dark:text-gray-300 flex itens-center">
                  Resultado oficial:{" "}
                  <span className="font-semibold dark:text-white ml-1">
                    {award.actual}
                  </span>
                  {isHit ? (
                    <span className="ml-2 text-green-600 dark:text-green-400 font-medium">
                      ✓ +{award.points} pontos
                    </span>
                  ) : (
                    <span className="ml-2 text-red-600 dark:text-red-400 font-medium">
                      ✗ 0 pontos
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        {!isAllFinished && !readOnly && (
          <button
            onClick={handleSave}
            disabled={players.length === 0}
            className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            Salvar Palpites
          </button>
        )}
        <div
          className={`text-lg font-semibold text-center sm:text-right w-full ${points > 0 ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}`}
        >
          Pontos acumulados: {points}
        </div>
      </div>
    </div>
  );
}
