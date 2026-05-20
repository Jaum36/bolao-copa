import { useState } from "react";

export interface FinalPrediction {
  userId: string;
  champion?: string;
  runnerUp?: string;
  third?: string;
}

interface FinalPredictionsProps {
  userId: string;
  prediction?: FinalPrediction;
  teams: string[];
  actualResults?: {
    champion?: string;
    runnerUp?: string;
    third?: string;
  };
  onSavePrediction: (prediction: FinalPrediction) => void;
  readOnly?: boolean; // Nova propriedade
}

export function FinalPredictions({
  userId,
  prediction,
  teams,
  actualResults,
  onSavePrediction,
  readOnly = false,
}: FinalPredictionsProps) {
  const [champion, setChampion] = useState(prediction?.champion || "");
  const [runnerUp, setRunnerUp] = useState(prediction?.runnerUp || "");
  const [third, setThird] = useState(prediction?.third || "");

  const handleSave = () => {
    onSavePrediction({ userId, champion, runnerUp, third });
  };

  const getPoints = () => {
    if (!actualResults || !prediction) return 0;
    let points = 0;
    if (
      actualResults.champion &&
      prediction.champion === actualResults.champion
    )
      points += 30;
    if (
      actualResults.runnerUp &&
      prediction.runnerUp === actualResults.runnerUp
    )
      points += 18;
    if (actualResults.third && prediction.third === actualResults.third)
      points += 12;
    return points;
  };

  const points = getPoints();

  const isChampionFinished = !!actualResults?.champion;
  const isRunnerUpFinished = !!actualResults?.runnerUp;
  const isThirdFinished = !!actualResults?.third;
  const isAllFinished =
    isChampionFinished && isRunnerUpFinished && isThirdFinished;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 sm:p-6 transition-colors">
      <h2 className="text-xl sm:text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Fase Final da Copa
      </h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Campeão (30 pontos)
          </label>
          <select
            value={champion}
            onChange={(e) => setChampion(e.target.value)}
            disabled={isChampionFinished || readOnly}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 dark:disabled:bg-slate-800 bg-white dark:bg-slate-700 text-gray-900 dark:text-white transition-colors"
          >
            <option value="">Selecione...</option>
            {teams.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
          {isChampionFinished && actualResults.champion && (
            <div className="mt-1 text-sm dark:text-gray-300 flex itens-center">
              Resultado oficial:{" "}
              <span className="font-semibold dark:text-white ml-1">
                {actualResults.champion}
              </span>
              {prediction?.champion === actualResults.champion ? (
                <span className="ml-2 text-green-600 dark:text-green-400 font-medium">
                  ✓ +30 pontos
                </span>
              ) : (
                <span className="ml-2 text-red-600 dark:text-red-400 font-medium">
                  ✗ 0 pontos
                </span>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Vice-campeão (18 pontos)
          </label>
          <select
            value={runnerUp}
            onChange={(e) => setRunnerUp(e.target.value)}
            disabled={isRunnerUpFinished || readOnly}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 dark:disabled:bg-slate-800 bg-white dark:bg-slate-700 text-gray-900 dark:text-white transition-colors"
          >
            <option value="">Selecione...</option>
            {teams.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
          {isRunnerUpFinished && actualResults.runnerUp && (
            <div className="mt-1 text-sm dark:text-gray-300 flex itens-center">
              Resultado oficial:{" "}
              <span className="font-semibold dark:text-white ml-1">
                {actualResults.runnerUp}
              </span>
              {prediction?.runnerUp === actualResults.runnerUp ? (
                <span className="ml-2 text-green-600 dark:text-green-400 font-medium">
                  ✓ +18 pontos
                </span>
              ) : (
                <span className="ml-2 text-red-600 dark:text-red-400 font-medium">
                  ✗ 0 pontos
                </span>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Terceiro colocado (12 pontos)
          </label>
          <select
            value={third}
            onChange={(e) => setThird(e.target.value)}
            disabled={isThirdFinished || readOnly}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 dark:disabled:bg-slate-800 bg-white dark:bg-slate-700 text-gray-900 dark:text-white transition-colors"
          >
            <option value="">Selecione...</option>
            {teams.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
          {isThirdFinished && actualResults.third && (
            <div className="mt-1 text-sm dark:text-gray-300 flex itens-center">
              Resultado oficial:{" "}
              <span className="font-semibold dark:text-white ml-1">
                {actualResults.third}
              </span>
              {prediction?.third === actualResults.third ? (
                <span className="ml-2 text-green-600 dark:text-green-400 font-medium">
                  ✓ +12 pontos
                </span>
              ) : (
                <span className="ml-2 text-red-600 dark:text-red-400 font-medium">
                  ✗ 0 pontos
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        {!isAllFinished && !readOnly && (
          <button
            onClick={handleSave}
            className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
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
