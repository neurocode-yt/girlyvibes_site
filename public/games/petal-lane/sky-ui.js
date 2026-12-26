function createSkyUI(clock, open, close) {
  const el = (id) => document.getElementById(id);
  const button = el('sky-button'),
    panel = el('sky-panel');
  const slider = el('sky-slider'),
    hold = el('hold-time');
  const ar = new URLSearchParams(location.search).get('lang') === 'ar';
  const words = ar
    ? {
        sunrise: 'الشروق',
        day: 'النهار',
        sunset: 'الغروب',
        night: 'الليل',
        auto: 'تلقائي',
        clear: 'صحو',
        clouds: 'غائم',
        rain: 'مطر',
        snow: 'ثلج',
      }
    : {
        sunrise: 'Sunrise',
        day: 'Day',
        sunset: 'Sunset',
        night: 'Night',
        auto: 'Auto',
        clear: 'Clear',
        clouds: 'Cloudy',
        rain: 'Rain',
        snow: 'Snow',
      };
  if (ar) {
    for (const node of [button, panel]) {
      node.dir = 'rtl';
      node.lang = 'ar';
    }
    el('sky-heading').textContent = 'سماء الوادي';
    el('sky-done').querySelector('span').textContent = 'تم';
    el('sky-weather-heading').textContent = 'الطقس';
    hold.nextElementSibling.textContent = 'تثبيت الوقت';
    el('sky-phases').setAttribute('aria-label', 'فترة اليوم');
    slider.setAttribute('aria-label', 'توقيت الوادي');
  }
  button.title = el('sky-heading').textContent + ' (T)';
  const times = { sunrise: 435, day: 735, sunset: 1020, night: 1365 };
  function choice(group, id, action, icon) {
    const option = document.createElement('button');
    option.dataset.sky = id;
    if (icon) {
      option.innerHTML =
        '<svg viewBox="0 0 40 40" class="weather-icon" aria-hidden="true">' +
        '<use href="#icon-' +
        id +
        '" /></svg>';
    }
    option.append(words[id]);
    option.onclick = () => {
      action();
      refresh();
    };
    el(group).append(option);
  }
  for (const [id, minute] of Object.entries(times)) {
    choice('sky-phases', id, () => {
      clock.minute = minute;
    });
  }
  for (const id of ['auto', 'clear', 'clouds', 'rain', 'snow']) {
    choice(
      'sky-weather',
      id,
      () => {
        clock.weather = id;
      },
      true,
    );
  }
  let lastMinute = -1,
    lastCondition;
  function refresh() {
    const minute = Math.floor(clock.minute);
    const condition = ValleyClock.condition(clock);
    if (!panel.open && minute === lastMinute && condition === lastCondition) return;
    lastMinute = minute;
    lastCondition = condition;
    const time = ValleyClock.time(minute, ar),
      phase = ValleyClock.phase(minute);
    const label = words[phase] + ' · ' + words[condition];
    const moon = phase === 'night' && condition === 'clear';
    el('sky-icon').setAttribute('href', '#icon-' + (moon ? 'moon' : condition));
    el('sky-time').textContent = time;
    el('sky-label').textContent = label;
    button.setAttribute('aria-label', button.title + ', ' + time + ', ' + label);
    if (!panel.open) return;
    const day = (ar ? 'اليوم ' : 'Day ') + clock.day;
    el('sky-summary').textContent = day + ' · ' + time + ' · ' + words[condition];
    slider.value = minute;
    slider.setAttribute('aria-valuetext', time);
    hold.checked = clock.held;
    for (const option of panel.querySelectorAll('[data-sky]')) {
      const id = option.dataset.sky;
      option.setAttribute('aria-pressed', String(id === clock.weather || id === phase));
    }
  }
  slider.oninput = () => {
    clock.minute = slider.valueAsNumber;
    refresh();
  };
  hold.onchange = () => {
    clock.held = hold.checked;
  };
  function toggle() {
    if (panel.open) {
      panel.close();
      button.blur();
      Town.save();
      close();
    } else if (Town.state.running) {
      open();
      panel.showModal();
      refresh();
    }
  }
  panel.oncancel = (event) => {
    event.preventDefault();
    toggle();
  };
  el('sky-done').onclick = toggle;
  refresh();
  return { panel, toggle, refresh };
}
