import { useEffect, useState } from 'react';
import { Plus, Trash2, FolderKanban } from 'lucide-react';
import api from './api/api';
import Navbar from './components/Navbar';
import AuthForm from './components/AuthForm';
import BoardView from './components/BoardView';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [boards, setBoards] = useState([]);
  const [selectedBoard, setSelectedBoard] = useState(null);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [error, setError] = useState('');

  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } catch {
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setCheckingAuth(false);
    }
  };

  const fetchBoards = async () => {
    try {
      setError('');
      const res = await api.get('/boards');
      setBoards(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load boards');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUser();
  }, []);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchBoards();
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setBoards([]);
    setSelectedBoard(null);
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;

    try {
      setError('');
      await api.post('/boards', { title: newBoardTitle });
      setNewBoardTitle('');
      fetchBoards();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create board');
    }
  };

  const handleDeleteBoard = async (e, boardId) => {
    e.stopPropagation();
    try {
      await api.delete(`/boards/${boardId}`);
      if (selectedBoard?._id === boardId) {
        setSelectedBoard(null);
      }
      fetchBoards();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete board');
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar user={user} onLogout={handleLogout} />

      {!user ? (
        <AuthForm onAuthSuccess={(u) => setUser(u)} />
      ) : selectedBoard ? (
        <BoardView
          board={selectedBoard}
          onBack={() => {
            setSelectedBoard(null);
            fetchBoards();
          }}
        />
      ) : (
        <main className="max-w-5xl mx-auto p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold text-slate-800">My Boards</h2>

            <form onSubmit={handleCreateBoard} className="flex gap-2">
              <input
                type="text"
                value={newBoardTitle}
                onChange={(e) => setNewBoardTitle(e.target.value)}
                placeholder="New board title..."
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create Board
              </button>
            </form>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded bg-rose-50 text-rose-700 text-sm border border-rose-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {boards.map((board) => (
              <div
                key={board._id}
                onClick={() => setSelectedBoard(board)}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-indigo-400 hover:shadow-md transition cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <FolderKanban className="w-5 h-5 text-indigo-600" />
                  <span className="font-semibold text-slate-800">
                    {board.title}
                  </span>
                </div>
                <button
                  onClick={(e) => handleDeleteBoard(e, board._id)}
                  title="Delete board"
                  className="text-slate-400 hover:text-rose-600 transition p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {boards.length === 0 && (
            <p className="text-slate-500 text-sm mt-6">
              No boards yet. Create a board to get started!
            </p>
          )}
        </main>
      )}
    </div>
  );
}