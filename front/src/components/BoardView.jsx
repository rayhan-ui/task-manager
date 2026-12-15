import { useEffect, useState } from 'react';
import { Plus, Trash2, ArrowLeft, Pencil, Check, X } from 'lucide-react';
import api from '../api/api';

export default function BoardView({ board, onBack }) {
  const [lists, setLists] = useState([]);
  const [cardsByList, setCardsByList] = useState({});
  const [newListTitle, setNewListTitle] = useState('');
  const [newCardInputs, setNewCardInputs] = useState({});
  const [editingCardId, setEditingCardId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [error, setError] = useState('');

  const fetchBoardData = async () => {
    try {
      setError('');
      const listRes = await api.get(`/boards/${board._id}/lists`);
      const fetchedLists = listRes.data.data || [];
      setLists(fetchedLists);

      const cardsMap = {};
      await Promise.all(
        fetchedLists.map(async (list) => {
          const cardRes = await api.get(`/lists/${list._id}/cards`);
          cardsMap[list._id] = cardRes.data.data || [];
        })
      );
      setCardsByList(cardsMap);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load board details');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBoardData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board._id]);

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;
    try {
      await api.post(`/boards/${board._id}/lists`, { title: newListTitle });
      setNewListTitle('');
      fetchBoardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create list');
    }
  };

  const handleDeleteList = async (listId) => {
    try {
      await api.delete(`/lists/${listId}`);
      fetchBoardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete list');
    }
  };

  const handleCreateCard = async (e, listId) => {
    e.preventDefault();
    const input = newCardInputs[listId] || { title: '', description: '' };
    if (!input.title?.trim()) return;

    try {
      await api.post(`/lists/${listId}/cards`, {
        title: input.title,
        description: input.description || '',
      });
      setNewCardInputs((prev) => ({
        ...prev,
        [listId]: { title: '', description: '' },
      }));
      fetchBoardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create card');
    }
  };

  const startEditCard = (card) => {
    setEditingCardId(card._id);
    setEditTitle(card.title);
    setEditDesc(card.description || '');
  };

  const handleUpdateCard = async (cardId) => {
    if (!editTitle.trim()) return;
    try {
      await api.put(`/cards/${cardId}`, {
        title: editTitle,
        description: editDesc,
      });
      setEditingCardId(null);
      fetchBoardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update card');
    }
  };

  const handleMoveCard = async (cardId, targetListId) => {
    if (!targetListId) return;
    try {
      await api.patch(`/cards/${cardId}/move`, { targetListId });
      fetchBoardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to move card');
    }
  };

  const handleDeleteCard = async (cardId) => {
    try {
      await api.delete(`/cards/${cardId}`);
      fetchBoardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete card');
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All Boards
          </button>
          <h2 className="text-2xl font-bold text-slate-800">{board.name}</h2>
        </div>

        <form onSubmit={handleCreateList} className="flex gap-2">
          <input
            type="text"
            value={newListTitle}
            onChange={(e) => setNewListTitle(e.target.value)}
            placeholder="New list title..."
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add List
          </button>
        </form>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded bg-rose-50 text-rose-700 text-sm border border-rose-200">
          {error}
        </div>
      )}

      <div className="flex items-start gap-5 overflow-x-auto pb-6">
        {lists.map((list) => {
          const cards = cardsByList[list._id] || [];
          const inputState = newCardInputs[list._id] || {
            title: '',
            description: '',
          };

          return (
            <div
              key={list._id}
              className="w-80 shrink-0 bg-slate-100 rounded-xl p-4 border border-slate-200 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-800">
                  {list.title}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    ({cards.length})
                  </span>
                </h3>
                <button
                  onClick={() => handleDeleteList(list._id)}
                  title="Delete list"
                  className="text-slate-400 hover:text-rose-600 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 mb-4">
                {cards.map((card) => (
                  <div
                    key={card._id}
                    className="bg-white p-3 rounded-lg shadow-xs border border-slate-200"
                  >
                    {editingCardId === card._id ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                        />
                        <textarea
                          rows={2}
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          placeholder="Description..."
                          className="w-full px-2 py-1 border border-slate-300 rounded text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateCard(card._id)}
                            className="flex items-center gap-1 bg-emerald-600 text-white px-2.5 py-1 rounded text-xs cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Save
                          </button>
                          <button
                            onClick={() => setEditingCardId(null)}
                            className="flex items-center gap-1 bg-slate-200 text-slate-700 px-2.5 py-1 rounded text-xs cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-slate-800 text-sm">
                            {card.title}
                          </h4>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => startEditCard(card)}
                              title="Edit card"
                              className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCard(card._id)}
                              title="Delete card"
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {card.description && (
                          <p className="text-xs text-slate-600 mt-1">
                            {card.description}
                          </p>
                        )}

                        {lists.length > 1 && (
                          <div className="mt-3 pt-2 border-t border-slate-100">
                            <select
                              value={list._id}
                              onChange={(e) =>
                                handleMoveCard(card._id, e.target.value)
                              }
                              className="w-full text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-700"
                            >
                              {lists.map((target) => (
                                <option key={target._id} value={target._id}>
                                  {target._id === list._id
                                    ? `In: ${target.title}`
                                    : `Move to: ${target.title}`}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => handleCreateCard(e, list._id)}
                className="space-y-2 pt-2 border-t border-slate-200"
              >
                <input
                  type="text"
                  placeholder="Card title..."
                  value={inputState.title}
                  onChange={(e) =>
                    setNewCardInputs((prev) => ({
                      ...prev,
                      [list._id]: { ...inputState, title: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={inputState.description}
                  onChange={(e) =>
                    setNewCardInputs((prev) => ({
                      ...prev,
                      [list._id]: {
                        ...inputState,
                        description: e.target.value,
                      },
                    }))
                  }
                  className="w-full px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-900 text-white text-xs font-medium py-1.5 rounded-md transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Card
                </button>
              </form>
            </div>
          );
        })}

        {lists.length === 0 && (
          <p className="text-slate-500 text-sm">
            No lists yet. Create your first list above!
          </p>
        )}
      </div>
    </div>
  );
}