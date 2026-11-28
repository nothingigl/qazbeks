import { REDESIGN_ITEMS, formatTenge } from './redesignData.js';

/**
 * Minimalist Sidebar UI, Camera Dock, Walk HUD, Budget Estimate, and Item Detail Card
 */
export function initUI(state, callbacks) {
  const hudStatusBadge = document.getElementById('hud-status-badge');
  const modeHint = document.getElementById('mode-hint');
  const timeHint = document.getElementById('time-hint');
  const archHint = document.getElementById('arch-hint');
  const accentName = document.getElementById('accent-name');
  const accentControlGroup = document.getElementById('accent-control-group');

  const btnModeBefore = document.getElementById('btn-mode-before');
  const btnModeAfter = document.getElementById('btn-mode-after');
  const btnTimeDay = document.getElementById('btn-time-day');
  const btnTimeEvening = document.getElementById('btn-time-evening');
  const btnArchOpen = document.getElementById('btn-arch-open');
  const btnArchCurtain = document.getElementById('btn-arch-curtain');

  const swatches = document.querySelectorAll('.swatch');
  const camButtons = document.querySelectorAll('.cam-btn');

  const btnToggleHotspots = document.getElementById('btn-toggle-hotspots');
  const btnWalkMode = document.getElementById('btn-walk-mode');
  const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
  const sidebar = document.getElementById('sidebar');
  const walkHud = document.getElementById('walk-hud');

  const budgetTotalEl = document.getElementById('budget-total');
  const budgetBarFill = document.getElementById('budget-bar-fill');
  const budgetListEl = document.getElementById('budget-list');

  // Detail card elements
  const itemCard = document.getElementById('item-card');
  const itemCardZone = document.getElementById('item-card-zone');
  const itemCardTitle = document.getElementById('item-card-title');
  const itemCardDesc = document.getElementById('item-card-desc');
  const itemCardBefore = document.getElementById('item-card-before');
  const itemCardAfter = document.getElementById('item-card-after');
  const itemCardPrice = document.getElementById('item-card-price');
  const itemCardClose = document.getElementById('item-card-close');

  const getItemPrice = (item) => {
    if (item.id === 'arch-zone' && state.archMode === 'curtain' && item.priceCurtain) {
      return item.priceCurtain;
    }
    return item.price;
  };

  const renderBudgetList = () => {
    budgetListEl.innerHTML = '';
    let total = 0;

    REDESIGN_ITEMS.forEach((item) => {
      const price = getItemPrice(item);
      total += price;

      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'budget-item';
      row.dataset.id = item.id;
      if (state.selectedItemId === item.id) {
        row.classList.add('is-selected');
      }
      row.innerHTML = `
        <span class="budget-item__info">
          <span class="budget-item__name">${item.shortLabel}</span>
          <span class="budget-item__zone">${item.zone}</span>
        </span>
        <span class="budget-item__price">${formatTenge(price)}</span>
      `;
      row.addEventListener('click', () => {
        callbacks.onSelectItem(item.id, true);
      });
      budgetListEl.appendChild(row);
    });

    budgetTotalEl.textContent = formatTenge(total);
    const pct = Math.min(100, Math.round((total / 105000) * 100));
    budgetBarFill.style.width = `${pct}%`;
  };

  const syncHeaderStatus = () => {
    const modeTxt = state.isAfter ? 'После' : 'До';
    const timeTxt = state.isEvening ? 'Вечер 2700K' : 'День';
    hudStatusBadge.textContent = `${modeTxt} · ${timeTxt}`;
    modeHint.textContent = state.isAfter ? 'Редизайн активен' : 'Исходное состояние';
    timeHint.textContent = state.isEvening ? 'Теплый свет 2700K' : 'Естественный свет';
    archHint.textContent = state.archMode === 'open' ? 'Растение и табличка' : 'Льняная штора #E8DFD1';

    btnModeBefore.classList.toggle('is-active', !state.isAfter);
    btnModeAfter.classList.toggle('is-active', state.isAfter);
    btnTimeDay.classList.toggle('is-active', !state.isEvening);
    btnTimeEvening.classList.toggle('is-active', state.isEvening);
    btnArchOpen.classList.toggle('is-active', state.archMode === 'open');
    btnArchCurtain.classList.toggle('is-active', state.archMode === 'curtain');

    accentControlGroup.classList.toggle('is-disabled', !state.isAfter);
  };

  const showItemCard = (itemId) => {
    const item = REDESIGN_ITEMS.find((it) => it.id === itemId);
    if (!item) {
      itemCard.classList.add('hidden');
      return;
    }

    itemCardZone.textContent = item.zone;
    itemCardTitle.textContent = item.title;
    itemCardDesc.textContent = item.description;
    itemCardBefore.textContent = item.before;
    itemCardAfter.textContent = item.after;
    itemCardPrice.textContent = formatTenge(getItemPrice(item));
    itemCard.classList.remove('hidden');

    // Highlight active row in sidebar budget list
    budgetListEl.querySelectorAll('.budget-item').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.id === itemId);
    });
  };

  const hideItemCard = () => {
    itemCard.classList.add('hidden');
    budgetListEl.querySelectorAll('.budget-item').forEach((el) => el.classList.remove('is-selected'));
  };

  // Event bindings
  btnModeBefore.addEventListener('click', () => callbacks.onModeChange(false));
  btnModeAfter.addEventListener('click', () => callbacks.onModeChange(true));

  btnTimeDay.addEventListener('click', () => callbacks.onTimeChange(false));
  btnTimeEvening.addEventListener('click', () => callbacks.onTimeChange(true));

  btnArchOpen.addEventListener('click', () => callbacks.onArchChange('open'));
  btnArchCurtain.addEventListener('click', () => callbacks.onArchChange('curtain'));

  swatches.forEach((sw) => {
    sw.addEventListener('click', () => {
      const hex = sw.dataset.accent;
      const label = sw.dataset.label;
      swatches.forEach((el) => {
        const active = el === sw;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-checked', String(active));
      });
      accentName.textContent = label;
      callbacks.onAccentChange(hex);
    });
  });

  camButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const camKey = btn.dataset.cam;
      setActiveCameraButton(camKey);
      callbacks.onCameraPreset(camKey);
    });
  });

  const setActiveCameraButton = (camKey) => {
    camButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.cam === camKey));
  };

  btnToggleHotspots.addEventListener('click', () => {
    const next = btnToggleHotspots.getAttribute('aria-pressed') !== 'true';
    btnToggleHotspots.setAttribute('aria-pressed', String(next));
    callbacks.onToggleHotspots(next);
  });

  btnWalkMode.addEventListener('click', () => {
    const next = btnWalkMode.getAttribute('aria-pressed') !== 'true';
    callbacks.onToggleWalkMode(next);
  });

  btnToggleSidebar.addEventListener('click', () => {
    const collapsed = sidebar.classList.toggle('is-collapsed');
    btnToggleSidebar.setAttribute('aria-expanded', String(!collapsed));
    // Trigger viewport resize after CSS transition begins & ends
    setTimeout(() => callbacks.onResize(), 40);
    setTimeout(() => callbacks.onResize(), 260);
  });

  itemCardClose.addEventListener('click', () => {
    callbacks.onCloseItemCard();
  });

  // Convenient keyboard shortcuts (1-5 cameras)
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    const map = {
      Digit1: 'facade',
      Digit2: 'barWindow',
      Digit3: 'corridor',
      Digit4: 'lounge',
      Digit5: 'topDown',
    };
    if (map[e.code]) {
      setActiveCameraButton(map[e.code]);
      callbacks.onCameraPreset(map[e.code]);
    }
  });

  const setWalkModeUI = (enabled) => {
    btnWalkMode.setAttribute('aria-pressed', String(enabled));
    walkHud.classList.toggle('hidden', !enabled);
    if (enabled) {
      camButtons.forEach((b) => b.classList.remove('is-active'));
    }
  };

  renderBudgetList();
  syncHeaderStatus();

  return {
    syncHeaderStatus,
    renderBudgetList,
    showItemCard,
    hideItemCard,
    setActiveCameraButton,
    setWalkModeUI,
  };
}
