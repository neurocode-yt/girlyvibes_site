// A valley day takes eight minutes of play. No location, server clock or network needed.
const ValleyClock = (() => {
  const day = 1440;
  const weather = ['auto', 'clear', 'clouds', 'rain', 'snow'];
  // Leave the golden hours mostly clear. The two days have different showers.
  const forecasts = [
    [
      [0, 'clear'],
      [90, 'snow'],
      [210, 'clouds'],
      [285, 'clear'],
      [510, 'clouds'],
      [585, 'rain'],
      [690, 'clear'],
      [810, 'clouds'],
      [895, 'rain'],
      [970, 'clear'],
      [1145, 'clouds'],
      [1210, 'rain'],
      [1305, 'clear'],
    ],
    [
      [0, 'snow'],
      [105, 'clear'],
      [280, 'clouds'],
      [345, 'clear'],
      [540, 'clouds'],
      [645, 'clear'],
      [790, 'rain'],
      [910, 'clouds'],
      [980, 'clear'],
      [1170, 'snow'],
      [1260, 'clouds'],
      [1320, 'clear'],
    ],
  ];
  function restore(saved) {
    const minute = saved?.minute;
    return {
      minute: Number.isFinite(minute) && minute >= 0 && minute < day ? minute : 980,
      day: Number.isSafeInteger(saved?.day) && saved.day > 0 ? saved.day : 1,
      weather: weather.includes(saved?.weather) ? saved.weather : 'auto',
      held: saved?.held === true,
    };
  }
  function advance(clock, seconds) {
    if (clock.held) return;
    clock.minute += seconds * 3;
    clock.day += Math.floor(clock.minute / day);
    clock.minute %= day;
  }
  function condition(clock) {
    if (clock.weather !== 'auto') return clock.weather;
    const schedule = forecasts[(clock.day - 1) % forecasts.length];
    for (let i = schedule.length - 1; i >= 0; i--) {
      if (clock.minute >= schedule[i][0]) return schedule[i][1];
    }
  }
  function phase(minute) {
    if (minute < 330 || minute >= 1155) return 'night';
    if (minute < 465) return 'sunrise';
    if (minute < 1005) return 'day';
    return 'sunset';
  }
  function time(minute, arabic) {
    const h = Math.floor(minute / 60);
    const m = String(Math.floor(minute % 60)).padStart(2, '0');
    const suffix = arabic ? ['ص', 'م'] : ['AM', 'PM'];
    return (h % 12 || 12) + ':' + m + ' ' + suffix[Number(h >= 12)];
  }
  return { restore, advance, condition, phase, time };
})();
