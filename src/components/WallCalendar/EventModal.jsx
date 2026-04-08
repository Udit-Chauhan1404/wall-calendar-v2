import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EVENT_CATEGORIES } from '../../data/calendarData';
import { MONTHS } from '../../data/calendarData';

const overlay = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1 },
  exit:    { opacity: 0 },
};
const panel = {
  hidden:  { opacity: 0, y: 24, scale: 0.96 },
  visible: { opacity: 1, y: 0,  scale: 1,   transition: { type: 'spring', stiffness: 380, damping: 28 } },
  exit:    { opacity: 0, y: 16, scale: 0.97, transition: { duration: 0.18 } },
};

export default function EventModal({ dayInfo, events, dayNote, theme, onAddEvent, onDeleteEvent, onUpdateNote, onClose }) {
  const { y, m, d } = dayInfo;
  const [tab, setTab] = useState('events');
  const [title, setTitle] = useState('');
  const [cat,   setCat]   = useState('work');
  const [note,  setNote]  = useState(dayNote || '');

  function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({ title: title.trim(), category: cat, id: Date.now() });
    setTitle('');
  }

  const catColor = (id) => EVENT_CATEGORIES.find(c => c.id === id)?.color || '#888';

  return (
    <AnimatePresence>
      <motion.div
        className="em-overlay"
        variants={overlay} initial="hidden" animate="visible" exit="exit"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div key="em-panel" className="em-panel" variants={panel} style={{ '--em-accent': theme.accent }}>
          {/* Header */}
          <div className="em-header">
            <div>
              <div className="em-date-label">
                {MONTHS[m]} {d}, {y}
              </div>
              <div className="em-weekday">{new Date(y, m, d).toLocaleDateString('en-US', { weekday: 'long' })}</div>
            </div>
            <button className="em-close" onClick={onClose} aria-label="Close">✕</button>
          </div>

          {/* Tabs */}
          <div className="em-tabs">
            {['events', 'note'].map(t => (
              <button key={t} className={`em-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t === 'events' ? `Events (${events.length})` : 'Day Note'}
              </button>
            ))}
          </div>

          {/* Events Tab */}
          {tab === 'events' && (
            <div className="em-content">
              {/* Add form */}
              <form className="em-form" onSubmit={handleAdd}>
                <input
                  className="em-input"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Add an event…"
                  maxLength={80}
                  autoFocus
                />
                <div className="em-cats">
                  {EVENT_CATEGORIES.map(c => (
                    <button
                      key={c.id} type="button"
                      className={`em-cat-btn ${cat === c.id ? 'active' : ''}`}
                      style={{ '--cat': c.color }}
                      onClick={() => setCat(c.id)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <button className="em-add-btn" type="submit" disabled={!title.trim()}>
                  + Add Event
                </button>
              </form>

              {/* Event list */}
              {events.length > 0 && (
                <ul className="em-list">
                  <AnimatePresence>
                    {events.map(ev => (
                      <motion.li key={ev.id} className="em-item"
                        initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 12 }} layout
                      >
                        <span className="em-dot" style={{ background: catColor(ev.category) }} />
                        <span className="em-item-title">{ev.title}</span>
                        <span className="em-item-cat" style={{ color: catColor(ev.category) }}>
                          {EVENT_CATEGORIES.find(c => c.id === ev.category)?.label}
                        </span>
                        <button className="em-del" onClick={() => onDeleteEvent(ev.id)} aria-label="Delete">✕</button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}

              {events.length === 0 && (
                <p className="em-empty">No events yet. Add one above.</p>
              )}
            </div>
          )}

          {/* Note Tab */}
          {tab === 'note' && (
            <div className="em-content">
              <textarea
                className="em-note-ta"
                value={note}
                onChange={e => { setNote(e.target.value); onUpdateNote(e.target.value); }}
                placeholder={`Notes for ${MONTHS[m]} ${d}…`}
                maxLength={400}
              />
              <div className="em-note-count">{note.length} / 400</div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
