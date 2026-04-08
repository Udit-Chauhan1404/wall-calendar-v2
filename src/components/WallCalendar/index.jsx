import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import MonthIllustration from './MonthIllustration';
import EventModal from './EventModal';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { MONTHS, DAYS_SHORT, MONTH_THEMES, HOLIDAYS, EVENT_CATEGORIES, MOCK_WEATHER } from '../../data/calendarData';
import {
  getDaysInMonth, getFirstDay, dayKey, monthKey, getISOWeek,
  getWeekRows, getMoonPhase, MOON_SYMBOLS, formatDateRange,
  nightsBetween, isDateInRange, isDateHoverRange, toDate,
} from '../../utils/dateUtils';
import './WallCalendar.css';

// ─── Animation Variants ───────────────────────────────────────────────────────

const gridVariants = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 40 : -40 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit:  (dir) => ({ opacity: 0, x: dir > 0 ? -40 : 40, transition: { duration: 0.2 } }),
};

const heroVariants = {
  enter: (dir) => ({ opacity: 0, rotateY: dir > 0 ? 12 : -12, scale: 0.97 }),
  center: { opacity: 1, rotateY: 0, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
  exit:  (dir) => ({ opacity: 0, rotateY: dir > 0 ? -12 : 12, scale: 0.97, transition: { duration: 0.22 } }),
};

const dayVariants = {
  hidden: { opacity: 0, scale: 0.82 },
  visible: (i) => ({
    opacity: 1, scale: 1,
    transition: { delay: i * 0.012, type: 'spring', stiffness: 480, damping: 22 },
  }),
};

const selectionVariants = {
  initial: { scale: 0, opacity: 0 },
  animate: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 520, damping: 24 } },
  exit:    { scale: 0, opacity: 0, transition: { duration: 0.12 } },
};

// ─── Weather Widget ───────────────────────────────────────────────────────────

function WeatherWidget({ theme }) {
  const now = new Date();
  const days = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(now); d.setDate(d.getDate() + i);
    const w = MOCK_WEATHER[(d.getDate() + d.getMonth()) % MOCK_WEATHER.length];
    return { label: i === 0 ? 'Today' : DAYS_SHORT[d.getDay()], ...w };
  });

  return (
    <div className="wc-weather">
      <div className="wc-weather-title">This Week</div>
      <div className="wc-weather-row">
        {days.map(({ label, icon, high, low }, i) => (
          <div key={i} className={`wc-weather-day ${i === 0 ? 'today' : ''}`}>
            <span className="wc-weather-label">{label}</span>
            <span className="wc-weather-icon">{icon}</span>
            <span className="wc-weather-high">{high}°</span>
            <span className="wc-weather-low">{low}°</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Search Panel ─────────────────────────────────────────────────────────────

function SearchPanel({ events, dayNotes, onNavigate, onClose, theme }) {
  const [q, setQ] = useState('');

  const results = q.trim().length > 1
    ? Object.entries(events).flatMap(([key, evts]) =>
        evts
          .filter(e => e.title.toLowerCase().includes(q.toLowerCase()))
          .map(e => ({ ...e, dateKey: key }))
      ).concat(
        Object.entries(dayNotes)
          .filter(([, note]) => note?.toLowerCase().includes(q.toLowerCase()))
          .map(([key, note]) => ({ id: 'note-' + key, title: note.slice(0, 50), category: 'note', dateKey: key }))
      ).slice(0, 12)
    : [];

  const catColor = (id) => EVENT_CATEGORIES.find(c => c.id === id)?.color || '#888';

  return (
    <motion.div className="wc-search-panel" style={{ '--sp-accent': theme.accent }}
      initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
      <div className="wc-search-row">
        <input autoFocus className="wc-search-input" value={q} onChange={e => setQ(e.target.value)}
          placeholder="Search events and notes…" />
        <button className="wc-search-close" onClick={onClose}>✕</button>
      </div>
      {results.length > 0 && (
        <ul className="wc-search-results">
          {results.map(r => {
            const [y, mo, d] = r.dateKey.split('-').map(Number);
            const displayM = mo - 1;
            return (
              <li key={r.id} className="wc-search-item"
                onClick={() => { onNavigate(y, displayM, d); onClose(); }}>
                <span className="wc-search-dot" style={{ background: catColor(r.category) }} />
                <span className="wc-search-title">{r.title}</span>
                <span className="wc-search-date">{MONTHS[displayM].slice(0, 3)} {d}, {y}</span>
              </li>
            );
          })}
        </ul>
      )}
      {q.trim().length > 1 && results.length === 0 && (
        <p className="wc-search-empty">No results for "{q}"</p>
      )}
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function WallCalendar() {
  const now = new Date();

  // Navigation
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewYear,  setViewYear]  = useState(now.getFullYear());
  const [direction, setDirection] = useState(1);

  // Selection
  const [selStart, setSelStart] = useLocalStorage('wc-sel-start', null);
  const [selEnd,   setSelEnd]   = useLocalStorage('wc-sel-end', null);
  const [hovDay,   setHovDay]   = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Events & Notes
  const [events,    setEvents]    = useLocalStorage('wc-events-v2', {});
  const [monthNotes, setMonthNotes] = useLocalStorage('wc-month-notes', {});
  const [dayNotes,  setDayNotes]  = useLocalStorage('wc-day-notes', {});

  // UI state
  const [isDark,      setIsDark]      = useLocalStorage('wc-dark', false);
  const [showWeekNums, setShowWeekNums] = useLocalStorage('wc-weeknums', true);
  const [showMoon,    setShowMoon]    = useLocalStorage('wc-moon', true);
  const [showWeather, setShowWeather] = useLocalStorage('wc-weather', true);
  const [activeModal, setActiveModal] = useState(null); // { y, m, d }
  const [showSearch,  setShowSearch]  = useState(false);

  const theme = MONTH_THEMES[viewMonth];
  const mk = monthKey(viewYear, viewMonth);
  const weeks = getWeekRows(viewYear, viewMonth);

  // ── Navigation ──────────────────────────────────────────────────────────────

  const navigate = useCallback((dir) => {
    setDirection(dir);
    setViewMonth(m => {
      const nm = m + dir;
      if (nm < 0)  { setViewYear(y => y - 1); return 11; }
      if (nm > 11) { setViewYear(y => y + 1); return 0; }
      return nm;
    });
  }, []);

  const goToday = useCallback(() => {
    const dir = new Date(viewYear, viewMonth) < now ? 1 : -1;
    setDirection(dir);
    setViewMonth(now.getMonth());
    setViewYear(now.getFullYear());
  }, [viewYear, viewMonth]);

  // ── Keyboard navigation ─────────────────────────────────────────────────────

  useEffect(() => {
    const onKey = (e) => {
      if (activeModal || showSearch) return;
      if (e.key === 'ArrowLeft')  navigate(-1);
      if (e.key === 'ArrowRight') navigate(1);
      if (e.key === 'Escape')     { setSelStart(null); setSelEnd(null); }
      if (e.key === 't')          goToday();
      if (e.key === '/' && !e.ctrlKey) { e.preventDefault(); setShowSearch(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, goToday, activeModal, showSearch]);

  // ── Date selection ──────────────────────────────────────────────────────────

  function handleDayClick(y, m, d) {
    const cur = toDate(y, m, d);
    if (!selStart || (selStart && selEnd)) {
      setSelStart({ y, m, d }); setSelEnd(null);
    } else {
      const s = toDate(selStart.y, selStart.m, selStart.d);
      if (+cur < +s)      { setSelStart({ y, m, d }); setSelEnd(null); }
      else if (+cur === +s) { setSelStart(null); setSelEnd(null); }
      else                { setSelEnd({ y, m, d }); }
    }
  }

  function getDayRangeState(y, m, d) {
    const inRange = isDateInRange(y, m, d, selStart, selEnd);
    if (inRange) return inRange;
    if (!selEnd) return isDateHoverRange(y, m, d, selStart, hovDay) || '';
    return '';
  }

  // ── Events ──────────────────────────────────────────────────────────────────

  function addEvent(dateInfo, event) {
    const k = dayKey(dateInfo.y, dateInfo.m, dateInfo.d);
    setEvents(prev => ({ ...prev, [k]: [...(prev[k] || []), event] }));
  }

  function deleteEvent(dateInfo, eventId) {
    const k = dayKey(dateInfo.y, dateInfo.m, dateInfo.d);
    setEvents(prev => ({ ...prev, [k]: (prev[k] || []).filter(e => e.id !== eventId) }));
  }

  function updateDayNote(dateInfo, text) {
    const k = dayKey(dateInfo.y, dateInfo.m, dateInfo.d);
    setDayNotes(prev => ({ ...prev, [k]: text }));
  }

  // ── Get day data ─────────────────────────────────────────────────────────────

  function getDayEvents(y, m, d)  { return events[dayKey(y, m, d)] || []; }
  function getDayNote(y, m, d)    { return dayNotes[dayKey(y, m, d)] || ''; }
  function getHoliday(m, d)       { return HOLIDAYS[`${m}-${d}`]; }
  function isToday(y, m, d)       { return y === now.getFullYear() && m === now.getMonth() && d === now.getDate(); }

  const totalEvents = Object.values(events).reduce((sum, arr) => sum + arr.length, 0);
  const nightCount  = nightsBetween(selStart, selEnd);
  const rangeLabel  = formatDateRange(selStart, selEnd, MONTHS);
  const catColor    = (id) => EVENT_CATEGORIES.find(c => c.id === id)?.color || '#888';

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div
      className={`wc-root ${isDark ? 'dark' : ''}`}
      style={{ '--wc-p': theme.primary, '--wc-a': theme.accent, '--wc-l': theme.light, '--wc-d': theme.dark }}
    >
      {/* Search overlay */}
      <AnimatePresence>
        {showSearch && (
          <SearchPanel
            events={events} dayNotes={dayNotes} theme={theme}
            onNavigate={(y, m) => { setViewYear(y); setViewMonth(m); }}
            onClose={() => setShowSearch(false)}
          />
        )}
      </AnimatePresence>

      {/* Event modal */}
      <AnimatePresence>
        {activeModal && (
          <EventModal
            dayInfo={activeModal}
            events={getDayEvents(activeModal.y, activeModal.m, activeModal.d)}
            dayNote={getDayNote(activeModal.y, activeModal.m, activeModal.d)}
            theme={theme}
            onAddEvent={(ev) => addEvent(activeModal, ev)}
            onDeleteEvent={(id) => deleteEvent(activeModal, id)}
            onUpdateNote={(text) => updateDayNote(activeModal, text)}
            onClose={() => setActiveModal(null)}
          />
        )}
      </AnimatePresence>

      {/* ── Card ── */}
      <div className="wc-card">

        {/* Spine / rings */}
        <div className="wc-spine" aria-hidden="true">
          {Array.from({ length: 11 }).map((_, i) => <div key={i} className="wc-ring" />)}
        </div>

        {/* ── Toolbar ── */}
        <div className="wc-toolbar" style={{ background: theme.primary }}>
          <div className="wc-toolbar-left">
            <button className="wc-tool-btn" onClick={() => navigate(-1)} title="Previous month (←)">‹</button>
            <button className="wc-tool-btn" onClick={() => navigate(1)}  title="Next month (→)">›</button>
            <button className="wc-tool-btn wc-today-pill" onClick={goToday} title="Go to today (T)">Today</button>
          </div>
          <div className="wc-toolbar-title">
            {MONTHS[viewMonth]} {viewYear}
          </div>
          <div className="wc-toolbar-right">
            <button className="wc-tool-btn" onClick={() => setShowSearch(s => !s)} title="Search (/)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </button>
            <button className="wc-tool-btn" onClick={() => setShowWeekNums(v => !v)} title="Toggle week numbers" style={{ opacity: showWeekNums ? 1 : 0.45 }}>W#</button>
            <button className="wc-tool-btn" onClick={() => setShowMoon(v => !v)} title="Toggle moon phases" style={{ opacity: showMoon ? 1 : 0.45 }}>☽</button>
            <button className="wc-tool-btn" onClick={() => setIsDark(v => !v)} title="Toggle dark mode">
              {isDark ? '☀' : '◑'}
            </button>
            <button className="wc-tool-btn wc-print-btn" onClick={() => window.print()} title="Print calendar">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
            </button>
          </div>
        </div>

        {/* ── Main panels ── */}
        <div className="wc-panels">

          {/* ── Hero panel ── */}
          <div className="wc-hero-wrap">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={`hero-${viewYear}-${viewMonth}`}
                className="wc-hero"
                style={{ background: `linear-gradient(${theme.gradient})` }}
                custom={direction}
                variants={heroVariants}
                initial="enter" animate="center" exit="exit"
              >
                <MonthIllustration month={viewMonth} />
                <div className="wc-hero-vignette" />
                <div className="wc-hero-content">
                  <div className="wc-hero-theme">{theme.name}</div>
                  <div className="wc-hero-year">{viewYear}</div>
                  <h2 className="wc-hero-month">{MONTHS[viewMonth]}</h2>

                  {/* Range summary */}
                  {rangeLabel && (
                    <div className="wc-hero-range">
                      <div className="wc-hero-range-dates">{rangeLabel}</div>
                      {nightCount > 0 && (
                        <div className="wc-hero-nights">{nightCount} night{nightCount !== 1 ? 's' : ''}</div>
                      )}
                    </div>
                  )}
                  {!rangeLabel && <div className="wc-hero-hint">Click a date to begin</div>}

                  {/* Stats */}
                  <div className="wc-hero-stats">
                    <div className="wc-hero-stat">
                      <span className="wc-hero-stat-n">{getDaysInMonth(viewYear, viewMonth)}</span>
                      <span className="wc-hero-stat-l">days</span>
                    </div>
                    <div className="wc-hero-stat">
                      <span className="wc-hero-stat-n">{totalEvents}</span>
                      <span className="wc-hero-stat-l">events</span>
                    </div>
                    <div className="wc-hero-stat">
                      <span className="wc-hero-stat-n">{Object.keys(monthNotes).filter(k => monthNotes[k]).length + Object.keys(dayNotes).filter(k => dayNotes[k]).length}</span>
                      <span className="wc-hero-stat-l">notes</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Weather */}
            {showWeather && <WeatherWidget theme={theme} />}
          </div>

          {/* ── Calendar panel ── */}
          <div className="wc-cal-panel">

            {/* Day headers */}
            <div className={`wc-day-headers ${showWeekNums ? 'with-weeknums' : ''}`}>
              {showWeekNums && <div className="wc-wn-header">Wk</div>}
              {DAYS_SHORT.map(d => <div key={d} className="wc-dh">{d}</div>)}
            </div>

            {/* Grid with AnimatePresence for transitions */}
            <motion.div
              key={`grid-${viewYear}-${viewMonth}`}
              className={`wc-grid-wrap ${showWeekNums ? 'with-weeknums' : ''}`}
              custom={direction}
              variants={gridVariants}
              initial="enter" animate="center" exit="exit"
            >
                {weeks.map((week, wi) => {
                  const weekDate = new Date(viewYear, viewMonth, week.find(d => d !== null) || 1);
                  const weekNum  = getISOWeek(weekDate);
                  return (
                    <div key={wi} className="wc-week-row">
                      {showWeekNums && (
                        <div className="wc-wn">{weekNum}</div>
                      )}
                      {week.map((day, ci) => {
                        if (day === null) return <div key={ci} className="wcd wcd-empty" />;
                        const y = viewYear, m = viewMonth;
                        const rangeState = getDayRangeState(y, m, day);
                        const dayEvts    = getDayEvents(y, m, day);
                        const holiday    = getHoliday(m, day);
                        const today      = isToday(y, m, day);
                        const hasNote    = !!getDayNote(y, m, day);
                        const moonPhase  = showMoon && (day === 1 || day === 8 || day === 15 || day === 22 || day === 29)
                          ? MOON_SYMBOLS[getMoonPhase(y, m, day)] : null;
                        const isWknd     = ci === 0 || ci === 6;
                        const isStart    = rangeState === 'start';
                        const isEnd      = rangeState === 'end';
                        const isIn       = rangeState === 'in';
                        const isHovEnd   = rangeState === 'hover-end';
                        const isHovIn    = rangeState === 'hover-in';

                        const cellIndex  = wi * 7 + ci;

                        return (
                          <motion.button
                            key={day}
                            className={[
                              'wcd',
                              today      ? 'wcd-today'    : '',
                              isWknd     ? 'wcd-weekend'  : '',
                              isStart    ? 'wcd-rs'       : '',
                              isEnd      ? 'wcd-re'       : '',
                              isIn       ? 'wcd-ri'       : '',
                              isHovEnd   ? 'wcd-rhe'      : '',
                              isHovIn    ? 'wcd-rhi'      : '',
                              holiday    ? 'wcd-holiday'  : '',
                            ].filter(Boolean).join(' ')}
                            initial={{ opacity: 1, scale: 1 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0 }}
                            whileTap={{ scale: 0.88 }}
                            onClick={() => handleDayClick(y, m, day)}
                            onMouseEnter={() => setHovDay({ y, m, d: day })}
                            onMouseLeave={() => setHovDay(null)}
                            onDoubleClick={() => setActiveModal({ y, m, d: day })}
                            aria-label={`${MONTHS[m]} ${day}${today ? ' (today)' : ''}${holiday ? ', ' + holiday.name : ''}`}
                          >
                            {/* Range background stripe */}
                            <span className="wcd-stripe" />

                            {/* Day number */}
                            <span className="wcd-num">
                              {(isStart || isEnd) ? (
                                <motion.span className="wcd-circle" layoutId={isStart ? 'sel-start' : 'sel-end'} variants={selectionVariants} initial="initial" animate="animate" exit="exit">
                                  {day}
                                </motion.span>
                              ) : (
                                <span className="wcd-circle-plain">{day}</span>
                              )}
                            </span>

                            {/* Moon phase */}
                            {moonPhase && <span className="wcd-moon">{moonPhase}</span>}

                            {/* Event dots */}
                            {dayEvts.length > 0 && (
                              <span className="wcd-dots">
                                {dayEvts.slice(0, 3).map(e => (
                                  <span key={e.id} className="wcd-dot" style={{ background: catColor(e.category) }} />
                                ))}
                              </span>
                            )}

                            {/* Note indicator */}
                            {hasNote && <span className="wcd-note-ind" />}

                            {/* Holiday emoji */}
                            {holiday && <span className="wcd-hol">{holiday.emoji}</span>}
                          </motion.button>
                        );
                      })}
                    </div>
                  );
                })}
              </motion.div>

            {/* Legend */}
            <div className="wc-legend">
              <span className="wc-li"><span className="wc-ld" style={{ boxShadow: `0 0 0 2px ${theme.accent}` }} />Today</span>
              <span className="wc-li"><span className="wc-ld" style={{ background: theme.accent }} />Selected</span>
              <span className="wc-li"><span className="wc-ld wc-ld-dot" style={{ background: theme.accent }} />Holiday</span>
              {showMoon && <span className="wc-li"><span className="wc-li-moon">☽</span>Moon phase</span>}
              <span className="wc-li wc-li-hint">Double-click a day to add events</span>
            </div>
          </div>
        </div>

        {/* ── Notes section ── */}
        <div className="wc-notes-section">
          <div className="wc-notes-columns">

            {/* Month notes */}
            <div className="wc-notes-col">
              <div className="wc-notes-col-header">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                Monthly memo — {MONTHS[viewMonth]}
              </div>
              <textarea
                className="wc-ta"
                value={monthNotes[mk] || ''}
                onChange={e => setMonthNotes(n => ({ ...n, [mk]: e.target.value }))}
                placeholder={`General notes for ${MONTHS[viewMonth]} ${viewYear}…`}
                maxLength={500}
              />
              <div className="wc-ta-footer">
                <span className="wc-char-count">{(monthNotes[mk] || '').length} / 500</span>
                {monthNotes[mk] && <button className="wc-ta-clear" onClick={() => setMonthNotes(n => ({ ...n, [mk]: '' }))}>Clear</button>}
              </div>
            </div>

            {/* Range notes */}
            {selStart && (
              <motion.div className="wc-notes-col" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}>
                <div className="wc-notes-col-header">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  {rangeLabel || `${MONTHS[selStart.m]} ${selStart.d}`}
                  {nightCount > 0 && <span className="wc-range-badge">{nightCount}n</span>}
                </div>
                <textarea
                  className="wc-ta"
                  value={monthNotes[`range-${mk}-${selStart?.d}-${selEnd?.d}`] || ''}
                  onChange={e => setMonthNotes(n => ({ ...n, [`range-${mk}-${selStart?.d}-${selEnd?.d}`]: e.target.value }))}
                  placeholder="Notes for this date range…"
                  maxLength={400}
                />
                <div className="wc-ta-footer">
                  <span className="wc-char-count">{(monthNotes[`range-${mk}-${selStart?.d}-${selEnd?.d}`] || '').length} / 400</span>
                  <button className="wc-ta-clear" onClick={() => { setSelStart(null); setSelEnd(null); }}>Clear selection</button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Category breakdown */}
          {totalEvents > 0 && (
            <div className="wc-cat-bar">
              {EVENT_CATEGORIES.map(c => {
                const count = Object.values(events).flat().filter(e => e.category === c.id).length;
                if (!count) return null;
                return (
                  <span key={c.id} className="wc-cat-tag" style={{ '--cc': c.color }}>
                    <span className="wc-cat-dot" style={{ background: c.color }} />
                    {c.label} · {count}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Keyboard hint ── */}
        <div className="wc-kbd-hint">
          <span>← → navigate months</span>
          <span>T jump to today</span>
          <span>/ search</span>
          <span>Esc clear selection</span>
          <span>Double-click add events</span>
        </div>
      </div>
    </div>
  );
}
