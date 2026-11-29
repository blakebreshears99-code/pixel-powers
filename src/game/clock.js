// Game clock: hours, days and months on the Gregorian calendar, with no Date object.
// First drafted by Inkling 2 Mini (local model) against a spec + tests; see tests/clock.test.js.
(function (root) {
  const MONTHS = [
    ["Jan", 31], ["Feb", 28], ["Mar", 31], ["Apr", 30],
    ["May", 31], ["Jun", 30], ["Jul", 31], ["Aug", 31],
    ["Sep", 30], ["Oct", 31], ["Nov", 30], ["Dec", 31]
  ];

  function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  function daysInMonth(year, month) {
    const base = MONTHS[month - 1][1];
    if (month === 2 && isLeapYear(year)) return 29;
    return base;
  }

  function createClock({ year, month, day, hour }) {
    let y = year, m = month, d = day, h = hour;
    const dayCallbacks = [];
    const monthCallbacks = [];

    function onDay(fn) { dayCallbacks.push(fn); }
    function onMonth(fn) { monthCallbacks.push(fn); }

    function now() { return { year: y, month: m, day: d, hour: h }; }

    function label() {
      const hh = String(h).padStart(2, "0");
      const mm = MONTHS[m - 1][0];
      return `${hh}:00, ${d} ${mm} ${y}`;
    }

    function advanceHours(n) {
      for (let i = 0; i < n; i++) {
        h++;
        if (h >= 24) {
          h = 0;
          const prevMonth = m;
          d++;
          const dim = daysInMonth(y, m);
          if (d > dim) {
            d = 1;
            m++;
            if (m > 12) {
              m = 1;
              y++;
            }
          }
          for (const cb of dayCallbacks) {
            cb({ year: y, month: m, day: d });
          }
          // a new month runs after that day's updates, so a monthly autosave includes them
          if (m !== prevMonth) for (const cb of monthCallbacks) cb({ year: y, month: m, day: d });
        }
      }
    }

    // a mirror of a game run elsewhere (src/simclient.js): jump to its date, with no day or month hooks
    function set(t) { y = t.year; m = t.month; d = t.day; h = t.hour ?? 0; }

    return { advanceHours, onDay, onMonth, now, label, set };
  }

  const api = { createClock, isLeapYear, daysInMonth };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPClock = api;
})(typeof window !== "undefined" ? window : globalThis);
