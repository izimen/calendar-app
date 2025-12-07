/**
 * Calendar App - Main Script
 * Handles calendar rendering, events, customization, and user interactions.
 */

// ===== STATE MANAGEMENT =====
const state = {
    currentDate: new Date(),
    selectedDate: null,
    events: {},
    lang: localStorage.getItem('calendarLang') || 'pl',
    theme: localStorage.getItem('calendarTheme') || 'dark',
    view: localStorage.getItem('calendarView') || 'month'
};

// ===== DOM ELEMENTS =====
const $ = (id) => document.getElementById(id);
const $$ = (selector) => document.querySelectorAll(selector);

const DOM = {
    // Navigation & Header
    currentMonth: $('currentMonth'),
    calendarDays: $('calendarDays'),
    prevMonthBtn: $('prevMonth'),
    nextMonthBtn: $('nextMonth'),
    todayInfo: $('todayDate'),

    // Controls
    langToggle: $('langToggle'),
    langText: $('langText'),
    themeToggle: $('themeToggle'),
    themeIcon: $('themeIcon'),
    settingsToggle: $('settingsToggle'),

    // View Switcher
    monthViewBtn: $('monthViewBtn'),
    weekViewBtn: $('weekViewBtn'),

    // Export/Import
    exportBtn: $('exportBtn'),
    importBtn: $('importBtn'),
    importFile: $('importFile'),

    // Modals
    eventModal: $('eventModal'),
    modalTitle: $('modalTitle'),
    closeModalBtn: $('closeModal'),
    colorPickerModal: $('colorPickerModal'),
    closeColorModal: $('closeColorModal'),

    // Forms & Inputs
    eventForm: $('eventForm'),
    eventTitle: $('eventTitle'),
    eventCategory: $('eventCategory'),
    eventDescription: $('eventDescription'),
    accentColorInput: $('accentColor'),
    cancelBtn: $('cancelBtn'),

    // Lists
    eventsList: $('eventsList')
};

// ===== STORAGE & DATA =====
const Storage = {
    loadEvents: () => {
        try {
            const stored = localStorage.getItem('calendarEvents');
            state.events = stored ? JSON.parse(stored) : {};
        } catch (e) {
            console.error('Error loading events:', e);
            state.events = {};
        }
    },

    saveEvents: () => {
        localStorage.setItem('calendarEvents', JSON.stringify(state.events));
    },

    saveSettings: () => {
        localStorage.setItem('calendarLang', state.lang);
        localStorage.setItem('calendarTheme', state.theme);
        localStorage.setItem('calendarView', state.view);
    },

    loadCustomColors: () => {
        const savedColors = localStorage.getItem('calendarColors');
        if (savedColors) {
            const colors = JSON.parse(savedColors);
            UI.applyCustomColors(colors);
            DOM.accentColorInput.value = colors.accent;
        }
    },

    saveCustomColors: (colors) => {
        localStorage.setItem('calendarColors', JSON.stringify(colors));
        UI.applyCustomColors(colors);
    }
};

// ===== DATE UTILS =====
const DateUtils = {
    getDaysInMonth: (year, month) => new Date(year, month + 1, 0).getDate(),

    getFirstDayOfMonth: (year, month) => {
        const day = new Date(year, month, 1).getDay();
        return day === 0 ? 6 : day - 1;
    },

    isSameDay: (d1, d2) =>
        d1.getDate() === d2.getDate() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getFullYear() === d2.getFullYear(),

    getDateKey: (date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    },

    getStartOfWeek: (date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = day === 0 ? -6 : 1 - day;
        d.setDate(d.getDate() + diff);
        d.setHours(0, 0, 0, 0);
        return d;
    }
};

// ===== EVENT LOGIC =====
const Events = {
    add: (date, title, description, category = 'other') => {
        const key = DateUtils.getDateKey(date);
        if (!state.events[key]) state.events[key] = [];

        state.events[key].push({
            id: Date.now(),
            title,
            description,
            category,
            createdAt: new Date().toISOString()
        });
        Storage.saveEvents();
    },

    delete: (dateKey, eventId) => {
        if (state.events[dateKey]) {
            state.events[dateKey] = state.events[dateKey].filter(e => e.id !== eventId);
            if (state.events[dateKey].length === 0) delete state.events[dateKey];
            Storage.saveEvents();
        }
    },

    get: (date) => state.events[DateUtils.getDateKey(date)] || [],

    has: (date) => {
        const key = DateUtils.getDateKey(date);
        return state.events[key] && state.events[key].length > 0;
    }
};

// ===== UI MANAGERS =====
const UI = {
    renderCalendar: () => {
        if (state.view === 'month') UI.renderMonthView();
        else UI.renderWeekView();
    },

    renderMonthView: () => {
        const year = state.currentDate.getFullYear();
        const month = state.currentDate.getMonth();
        const t = translations[state.lang];

        DOM.currentMonth.textContent = `${t.monthNames[month]} ${year}`;
        DOM.calendarDays.innerHTML = '';

        const daysInMonth = DateUtils.getDaysInMonth(year, month);
        const firstDay = DateUtils.getFirstDayOfMonth(year, month);
        const daysInPrevMonth = DateUtils.getDaysInMonth(year, month - 1);

        // Prev month
        for (let i = firstDay - 1; i >= 0; i--) {
            DOM.calendarDays.appendChild(
                UI.createDayElement(daysInPrevMonth - i, new Date(year, month - 1, daysInPrevMonth - i), true)
            );
        }

        // Current month
        for (let day = 1; day <= daysInMonth; day++) {
            DOM.calendarDays.appendChild(
                UI.createDayElement(day, new Date(year, month, day), false)
            );
        }

        // Next month
        const totalCells = DOM.calendarDays.children.length;
        const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
        for (let day = 1; day <= remaining; day++) {
            DOM.calendarDays.appendChild(
                UI.createDayElement(day, new Date(year, month + 1, day), true)
            );
        }
    },

    renderWeekView: () => {
        const t = translations[state.lang];
        const startOfWeek = DateUtils.getStartOfWeek(state.currentDate);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 6);

        const startMonth = t.monthNames[startOfWeek.getMonth()];
        const endMonth = t.monthNames[endOfWeek.getMonth()];
        const year = startOfWeek.getFullYear();

        DOM.currentMonth.textContent = startMonth === endMonth
            ? `${startMonth} ${year}`
            : `${startMonth} - ${endMonth} ${year}`;

        DOM.calendarDays.innerHTML = '';

        for (let i = 0; i < 7; i++) {
            const date = new Date(startOfWeek);
            date.setDate(date.getDate() + i);
            DOM.calendarDays.appendChild(
                UI.createDayElement(date.getDate(), date, false)
            );
        }
    },

    createDayElement: (dayNumber, date, isOtherMonth) => {
        const el = document.createElement('div');
        el.className = 'day';
        el.textContent = dayNumber;

        if (isOtherMonth) el.classList.add('other-month');
        if (DateUtils.isSameDay(date, new Date())) el.classList.add('today');
        if (state.selectedDate && DateUtils.isSameDay(date, state.selectedDate)) el.classList.add('selected');
        if (Events.has(date)) el.classList.add('has-event');

        // Holiday check
        const holiday = isPolishHoliday(date);
        if (holiday) {
            el.classList.add('holiday');
            el.setAttribute('title', holiday);
        }

        el.addEventListener('click', () => UI.handleDayClick(date, el));
        return el;
    },

    handleDayClick: (date, element) => {
        state.selectedDate = date;
        $$('.day.selected').forEach(el => el.classList.remove('selected'));

        if (!element.classList.contains('other-month')) {
            element.classList.add('selected');
        } else {
            state.currentDate = new Date(date);
            UI.renderCalendar();
            return;
        }

        UI.updateTodayInfo();
        UI.openEventModal(date);
    },

    openEventModal: (date) => {
        const locale = state.lang === 'pl' ? 'pl-PL' : 'en-US';
        const dateStr = date.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
        const holiday = isPolishHoliday(date);
        const t = translations[state.lang];

        if (holiday) {
            DOM.modalTitle.innerHTML = `${t.events} - ${dateStr}<br><span style="color: #ffd700; font-size: 0.9rem;">🎉 ${holiday}</span>`;
        } else {
            DOM.modalTitle.textContent = `${t.events} - ${dateStr}`;
        }

        UI.displayEventsForDate(date);
        DOM.eventModal.classList.add('active');
        DOM.eventTitle.focus();
    },

    closeEventModal: () => {
        DOM.eventModal.classList.remove('active');
        DOM.eventForm.reset();
    },

    displayEventsForDate: (date) => {
        const dateEvents = Events.get(date);
        const t = translations[state.lang];

        if (dateEvents.length === 0) {
            DOM.eventsList.innerHTML = `<p style="color: var(--text-muted); text-align: center;">${t.noEvents}</p>`;
            return;
        }

        DOM.eventsList.innerHTML = dateEvents.map(event => {
            const category = event.category || 'other';
            return `
                <div class="event-item" style="border-left: 4px solid ${getCategoryColor(category)}">
                    <button class="delete-event" data-id="${event.id}">${t.delete}</button>
                    <div class="event-category-icon">${getCategoryIcon(category)}</div>
                    <h4>${event.title}</h4>
                    ${event.description ? `<p>${event.description}</p>` : ''}
                </div>
            `;
        }).join('');

        $$('.delete-event').forEach(btn => {
            btn.addEventListener('click', (e) => {
                Events.delete(DateUtils.getDateKey(state.selectedDate), parseInt(e.target.dataset.id));
                UI.displayEventsForDate(state.selectedDate);
                UI.renderCalendar();
            });
        });
    },

    updateTodayInfo: () => {
        const today = new Date();
        const t = translations[state.lang];
        DOM.todayInfo.textContent = `${t.today}: ${t.dayNames[today.getDay()]}, ${today.getDate()} ${t.monthNames[today.getMonth()]} ${today.getFullYear()}`;
    },

    updateLanguage: () => {
        const t = translations[state.lang];
        $$('.weekday-header').forEach((h, i) => h.textContent = t.weekdayShort[i]);
        $$('[data-lang-key]').forEach(el => {
            const key = el.getAttribute('data-lang-key');
            if (t[key]) {
                if (['LABEL', 'H3', 'BUTTON'].includes(el.tagName)) el.textContent = t[key];
                else if (['INPUT', 'TEXTAREA'].includes(el.tagName)) el.placeholder = t[key];
            }
        });
        if (state.selectedDate && DOM.eventModal.classList.contains('active')) UI.openEventModal(state.selectedDate);
    },

    applyTheme: () => {
        const isLight = state.theme === 'light';
        document.body.classList.toggle('light-theme', isLight);
        DOM.themeIcon.innerHTML = isLight
            ? '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>'
            : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
    },

    applyCustomColors: (colors) => {
        const root = document.documentElement.style;
        root.setProperty('--accent-primary', colors.accent);
        root.setProperty('--bg-primary', colors.bg);
        root.setProperty('--bg-card', colors.card);

        const r = parseInt(colors.accent.slice(1, 3), 16);
        const g = parseInt(colors.accent.slice(3, 5), 16);
        const b = parseInt(colors.accent.slice(5, 7), 16);
        const gradient = `linear-gradient(135deg, ${colors.accent} 0%, rgb(${Math.max(0, r - 30)}, ${Math.max(0, g - 30)}, ${Math.max(0, b + 30)}) 100%)`;
        root.setProperty('--accent-gradient', gradient);
    },

    showToast: (msg, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = msg;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
};

// ===== ACTIONS =====
const Actions = {
    prevMonth: () => {
        if (state.view === 'month') state.currentDate.setMonth(state.currentDate.getMonth() - 1);
        else state.currentDate.setDate(state.currentDate.getDate() - 7);
        UI.renderCalendar();
    },

    nextMonth: () => {
        if (state.view === 'month') state.currentDate.setMonth(state.currentDate.getMonth() + 1);
        else state.currentDate.setDate(state.currentDate.getDate() + 7);
        UI.renderCalendar();
    },

    switchView: (view) => {
        state.view = view;
        Storage.saveSettings();
        DOM.monthViewBtn.classList.toggle('active', view === 'month');
        DOM.weekViewBtn.classList.toggle('active', view === 'week');
        UI.renderCalendar();
    },

    toggleLang: () => {
        state.lang = state.lang === 'pl' ? 'en' : 'pl';
        Storage.saveSettings();
        DOM.langText.textContent = state.lang.toUpperCase();
        UI.updateLanguage();
        UI.renderCalendar();
        UI.updateTodayInfo();
    },

    toggleTheme: () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        Storage.saveSettings();
        UI.applyTheme();
    },

    exportData: () => {
        const data = {
            exportDate: new Date().toISOString(),
            version: "1.0",
            events: state.events
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `calendar-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        UI.showToast(translations[state.lang].exportSuccess);
    },

    importData: (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                state.events = data.events || data;
                Storage.saveEvents();
                UI.renderCalendar();
                UI.showToast(translations[state.lang].importSuccess);
            } catch (err) {
                UI.showToast(translations[state.lang].importError, 'error');
            }
        };
        reader.readAsText(file);
    },

    handleEventSubmit: (e) => {
        e.preventDefault();
        if (!state.selectedDate) return;

        const title = DOM.eventTitle.value.trim();
        if (title) {
            Events.add(state.selectedDate, title, DOM.eventDescription.value.trim(), DOM.eventCategory.value);
            UI.closeEventModal();
            UI.renderCalendar(); // Refresh indicators
            UI.openEventModal(state.selectedDate); // Reopen to update list
        }
    }
};

// ===== EVENT LISTENERS =====
const initListeners = () => {
    DOM.prevMonthBtn.addEventListener('click', Actions.prevMonth);
    DOM.nextMonthBtn.addEventListener('click', Actions.nextMonth);
    DOM.langToggle.addEventListener('click', Actions.toggleLang);
    DOM.themeToggle.addEventListener('click', Actions.toggleTheme);
    DOM.monthViewBtn.addEventListener('click', () => Actions.switchView('month'));
    DOM.weekViewBtn.addEventListener('click', () => Actions.switchView('week'));

    // Settings & Colors
    DOM.settingsToggle.addEventListener('click', () => DOM.colorPickerModal.classList.toggle('active'));
    DOM.closeColorModal.addEventListener('click', () => DOM.colorPickerModal.classList.remove('active'));

    document.addEventListener('click', (e) => {
        if (DOM.colorPickerModal.classList.contains('active') &&
            !DOM.colorPickerModal.contains(e.target) &&
            e.target !== DOM.settingsToggle &&
            !DOM.settingsToggle.contains(e.target)) {
            DOM.colorPickerModal.classList.remove('active');
        }
    });

    DOM.accentColorInput.addEventListener('input', (e) => {
        const hex = e.target.value;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        Storage.saveCustomColors({
            accent: hex,
            bg: `#${Math.floor(r * 0.1).toString(16).padStart(2, '0')}${Math.floor(g * 0.1).toString(16).padStart(2, '0')}${Math.floor(b * 0.15).toString(16).padStart(2, '0')}`,
            card: `#${Math.floor(r * 0.15).toString(16).padStart(2, '0')}${Math.floor(g * 0.15).toString(16).padStart(2, '0')}${Math.floor(b * 0.25).toString(16).padStart(2, '0')}`
        });
    });

    $$('.preset-item').forEach(el => {
        el.addEventListener('click', () => {
            const { accent, bg, card } = el.dataset;
            DOM.accentColorInput.value = accent;
            Storage.saveCustomColors({ accent, bg, card });
        });
    });

    // Events
    DOM.eventForm.addEventListener('submit', Actions.handleEventSubmit);
    DOM.closeModalBtn.addEventListener('click', UI.closeEventModal);
    DOM.cancelBtn.addEventListener('click', UI.closeEventModal);
    DOM.eventModal.addEventListener('click', (e) => { if (e.target === DOM.eventModal) UI.closeEventModal() });

    // Import/Export
    DOM.exportBtn.addEventListener('click', Actions.exportData);
    DOM.importBtn.addEventListener('click', () => DOM.importFile.click());
    DOM.importFile.addEventListener('change', (e) => {
        if (e.target.files.length) Actions.importData(e.target.files[0]);
        e.target.value = '';
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
            if (e.key === 'Escape' && DOM.eventModal.classList.contains('active')) UI.closeEventModal();
            return;
        }

        switch (e.key.toLowerCase()) {
            case 'n':
                state.selectedDate = new Date();
                UI.renderCalendar();
                UI.openEventModal(state.selectedDate);
                break;
            case 't':
                state.currentDate = new Date();
                state.selectedDate = new Date();
                UI.renderCalendar();
                UI.updateTodayInfo();
                break;
            case 'escape':
                if (DOM.eventModal.classList.contains('active')) UI.closeEventModal();
                else if (DOM.colorPickerModal.classList.contains('active')) DOM.colorPickerModal.classList.remove('active');
                break;
            case 'arrowleft': Actions.prevMonth(); break;
            case 'arrowright': Actions.nextMonth(); break;
        }
    });
};

// ===== INITIALIZATION =====
const init = () => {
    Storage.loadEvents();
    UI.applyTheme();
    Storage.loadCustomColors();
    DOM.langText.textContent = state.lang.toUpperCase();
    UI.updateLanguage();
    Actions.switchView(state.view);
    UI.updateTodayInfo();
    initListeners();
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
