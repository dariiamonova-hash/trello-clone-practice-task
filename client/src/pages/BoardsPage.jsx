import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Header from '../components/Header.jsx';
import * as boardsApi from '../api/boards.js';

const PRESET_COLORS = ['#6366f1', '#06b6d4', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6'];

export default function BoardsPage() {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBoards();
  }, []);

  async function fetchBoards() {
    try {
      const boards = await boardsApi.getBoards();
      setBoards(boards);
    } catch {
      toast.error('Failed to load boards');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateBoard(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const board = await boardsApi.createBoard({ title: newTitle.trim(), color: newColor });
      setBoards((prev) => [...prev, board]);
      setNewTitle('');
      setNewColor(PRESET_COLORS[0]);
      setShowForm(false);
      toast.success('Board created');
    } catch {
      toast.error('Failed to create board');
    }
  }

  async function handleDeleteBoard(e, boardId, boardTitle) {
    e.stopPropagation();
    if (!window.confirm(`Delete board "${boardTitle}"? This cannot be undone.`)) return;
    try {
      await boardsApi.deleteBoard(boardId);
      setBoards((prev) => prev.filter((b) => b.id !== boardId));
      toast.success('Board deleted');
    } catch {
      toast.error('Failed to delete board');
    }
  }

  return (
    <div
      className="min-h-screen bg-grid"
      style={{ backgroundColor: 'var(--bg-base)' }}
    >
      <Header />

      {/* Background glow */}
      <div
        className="fixed pointer-events-none"
        style={{
          top: '-100px', left: '50%', transform: 'translateX(-50%)',
          width: '800px', height: '500px',
          background: 'radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 70%)',
          zIndex: 0,
        }}
      />

      <main className="pt-12 relative z-10">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1
                className="text-2xl font-bold mb-1"
                style={{
                  fontFamily: 'Orbitron, monospace',
                  background: 'linear-gradient(90deg, #e2e8f0, #94a3b8)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                YOUR BOARDS
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {boards.length} workspace{boards.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div
                className="w-10 h-10 rounded-full border-2 border-transparent animate-spin"
                style={{
                  borderTopColor: '#6366f1',
                  borderRightColor: '#06b6d4',
                }}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {boards.map((board) => (
                <div
                  key={board.id}
                  onClick={() => navigate(`/boards/${board.id}`)}
                  className="relative group rounded-xl h-36 p-4 cursor-pointer card-hover"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    overflow: 'hidden',
                  }}
                >
                  {/* Color accent bar */}
                  <div
                    className="absolute top-0 left-0 right-0 h-1 rounded-t-xl"
                    style={{ background: board.color || '#6366f1' }}
                  />
                  {/* Color glow */}
                  <div
                    className="absolute top-0 left-0 right-0 h-16 opacity-10 rounded-t-xl"
                    style={{ background: `linear-gradient(180deg, ${board.color || '#6366f1'} 0%, transparent 100%)` }}
                  />

                  <h3
                    className="font-semibold text-sm truncate pr-8 relative z-10 mt-1"
                    style={{ color: 'var(--text-primary)', fontFamily: 'Exo 2, sans-serif' }}
                  >
                    {board.title}
                  </h3>

                  {/* Stats */}
                  <div className="absolute bottom-3 left-4 right-10 flex gap-1.5 flex-wrap z-10">
                    <span
                      className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded"
                      style={{ background: 'rgba(255,255,255,0.08)', color: '#94a3b8' }}
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h8" />
                      </svg>
                      {board.listCount ?? 0}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded"
                      style={{ background: 'rgba(255,255,255,0.08)', color: '#94a3b8' }}
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
                      </svg>
                      {board.cardCount ?? 0}
                    </span>
                    {(board.overdueCount ?? 0) > 0 && (
                      <span
                        className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded font-medium"
                        style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {board.overdueCount} overdue
                      </span>
                    )}
                    {(board.dueSoonCount ?? 0) > 0 && (
                      <span
                        className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded font-medium"
                        style={{ background: 'rgba(234,179,8,0.15)', color: '#facc15', border: '1px solid rgba(234,179,8,0.2)' }}
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {board.dueSoonCount} soon
                      </span>
                    )}
                  </div>

                  <button
                    onClick={(e) => handleDeleteBoard(e, board.id, board.title)}
                    className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all rounded-lg p-1.5 z-10"
                    style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                    title="Delete board"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}

              {/* Create new board */}
              {showForm ? (
                <div
                  className="rounded-xl p-4"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid rgba(99,102,241,0.3)',
                  }}
                >
                  <form onSubmit={handleCreateBoard}>
                    <input
                      type="text"
                      placeholder="Board title"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      autoFocus
                      className="input-dark w-full rounded-lg px-3 py-2 text-sm mb-3"
                    />

                    <div className="flex gap-2 mb-3">
                      {PRESET_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setNewColor(color)}
                          className="w-7 h-7 rounded-full transition-transform flex-shrink-0"
                          style={{
                            backgroundColor: color,
                            transform: newColor === color ? 'scale(1.2)' : 'scale(1)',
                            boxShadow: newColor === color ? `0 0 10px ${color}80` : 'none',
                            outline: newColor === color ? `2px solid ${color}` : 'none',
                            outlineOffset: '2px',
                          }}
                        />
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="btn-glow px-4 py-1.5 rounded-lg text-sm font-medium"
                      >
                        Create
                      </button>
                      <button
                        type="button"
                        onClick={() => { setShowForm(false); setNewTitle(''); }}
                        className="px-3 py-1.5 text-sm rounded-lg transition-colors"
                        style={{ color: 'var(--text-muted)' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div
                  onClick={() => setShowForm(true)}
                  className="rounded-xl h-36 p-4 cursor-pointer transition-all flex items-center justify-center gap-2 text-sm font-medium"
                  style={{
                    border: '1px dashed rgba(99,102,241,0.3)',
                    color: '#6366f1',
                    background: 'rgba(99,102,241,0.03)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'rgba(99,102,241,0.6)';
                    e.currentTarget.style.background = 'rgba(99,102,241,0.07)';
                    e.currentTarget.style.boxShadow = '0 0 20px rgba(99,102,241,0.1)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'rgba(99,102,241,0.3)';
                    e.currentTarget.style.background = 'rgba(99,102,241,0.03)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  New Board
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
