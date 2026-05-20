import { useState } from "react";
import { UserPlus, Trash2 } from "lucide-react";

interface User {
  id: string;
  name: string;
  totalPoints: number;
}

interface UserManagerProps {
  users: User[];
  onAddUser: (name: string) => void;
  onRemoveUser: (id: string) => void;
}

export function UserManager({
  users,
  onAddUser,
  onRemoveUser,
}: UserManagerProps) {
  const [newUserName, setNewUserName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUserName.trim()) {
      onAddUser(newUserName.trim());
      setNewUserName("");
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 sm:p-6 transition-colors">
      <h2 className="text-xl sm:text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100">
        Participantes
      </h2>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-2 mb-4"
      >
        <input
          type="text"
          value={newUserName}
          onChange={(e) => setNewUserName(e.target.value)}
          placeholder="Nome do participante"
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center justify-center gap-2 transition-colors"
        >
          <UserPlus size={20} />
          Adicionar
        </button>
      </form>

      <div className="space-y-2">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700/50 rounded-md transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center">
              <span className="font-medium text-gray-800 dark:text-gray-200">
                {user.name}
              </span>
              <span className="sm:ml-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1 sm:mt-0">
                {user.totalPoints} pontos
              </span>
            </div>
            <button
              onClick={() => onRemoveUser(user.id)}
              className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-md transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
