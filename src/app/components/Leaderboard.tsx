import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardUser {
  id: string;
  name: string;
  totalPoints: number;
  matchPoints: number;
  finalPoints: number;
  awardsPoints: number;
}

interface LeaderboardProps {
  users: LeaderboardUser[];
}

export function Leaderboard({ users }: LeaderboardProps) {
  const sortedUsers = [...users].sort((a, b) => b.totalPoints - a.totalPoints);

  const getPositionIcon = (index: number) => {
    if (index === 0) return <Trophy className="text-yellow-500" size={24} />;
    if (index === 1) return <Medal className="text-gray-400" size={24} />;
    if (index === 2) return <Award className="text-orange-600" size={24} />;
    return null;
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 sm:p-6 transition-colors">
      <h2 className="text-xl sm:text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Placar Geral
      </h2>

      <div className="space-y-3">
        {sortedUsers.map((user, index) => (
          <div
            key={user.id}
            className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg transition-colors ${
              index === 0
                ? "bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-400 dark:border-yellow-600"
                : index === 1
                  ? "bg-gray-50 dark:bg-slate-700 border-2 border-gray-300 dark:border-slate-500"
                  : index === 2
                    ? "bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-300 dark:border-orange-700"
                    : "bg-gray-50 dark:bg-slate-700/50 border-2 border-transparent"
            }`}
          >
            <div className="flex items-center gap-2 sm:gap-3 flex-1">
              <div className="w-6 sm:w-8 text-center flex justify-center">
                {getPositionIcon(index) || (
                  <span className="text-base sm:text-lg font-bold text-gray-500 dark:text-gray-400">
                    {index + 1}º
                  </span>
                )}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-800 dark:text-gray-100 text-base sm:text-lg">
                  {user.name}
                </div>
                <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                  Jogos: {user.matchPoints} • Final: {user.finalPoints} •
                  Prêmios: {user.awardsPoints}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {user.totalPoints}
                </div>
                <div className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">
                  pontos
                </div>
              </div>
            </div>
          </div>
        ))}

        {sortedUsers.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            Nenhum participante cadastrado ainda
          </div>
        )}
      </div>
    </div>
  );
}
