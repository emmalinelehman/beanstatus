const RATING_MAPPING = {
    1: 'Super Grounded',
    2: 'Double Grounded',
    3: 'Probation',
    4: 'Bean',
    5: 'Bean+'
};

const STORAGE_KEY = 'beanstatus_data';

const DOM = {
    ratingBtns: null,
    ratingText: null,
    notesEl: null,
    historyList: null,
    submitBtn: null
};

// Returns YYYY-MM-DD for today in local time
function getTodayStr() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch (e) {
        console.error('Error loading data from localStorage', e);
        return {};
    }
}

function saveData(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        renderHistory();
    } catch (e) {
        console.error('Error saving data to localStorage', e);
    }
}

function selectRatingUI(ratingValue) {
    DOM.ratingBtns.forEach(b => b.classList.remove('selected'));

    if (ratingValue) {
        const btn = document.querySelector(`.rating-btn[data-value="${ratingValue}"]`);
        if (btn) btn.classList.add('selected');
        DOM.ratingText.textContent = `${ratingValue} — ${RATING_MAPPING[ratingValue]}`;
    } else {
        DOM.ratingText.textContent = 'Please select your verdict';
    }
}

function handleRatingClick(e) {
    const val = parseInt(e.currentTarget.getAttribute('data-value'), 10);
    selectRatingUI(val);
}

function handleNotesInput() {
    // Note debouncing removed. User must click Submit.
}

function handleSubmit() {
    const currentSelected = document.querySelector('.rating-btn.selected');
    const val = currentSelected ? parseInt(currentSelected.getAttribute('data-value'), 10) : null;

    if (val) {
        saveToday(val, DOM.notesEl.value);

        // Optional: show a temporary success indicator
        const originalText = DOM.submitBtn.textContent;
        DOM.submitBtn.textContent = 'Verdict Sealed';
        DOM.submitBtn.style.color = 'var(--text-color)';
        setTimeout(() => {
            DOM.submitBtn.textContent = originalText;
            DOM.submitBtn.style.color = '';
        }, 2000);
    } else {
        alert("Please select a rating before sealing your verdict.");
    }
}

function saveToday(rating, notes) {
    const data = loadData();
    const today = getTodayStr();

    data[today] = {
        rating: rating,
        notes: notes.trim()
    };

    saveData(data);
}

function renderHistory() {
    const data = loadData();
    const dates = Object.keys(data).sort((a, b) => b.localeCompare(a));

    DOM.historyList.innerHTML = '';

    dates.forEach(date => {
        const { rating, notes } = data[date];
        const li = document.createElement('li');
        li.className = 'history-item';

        let notesHTML = '';
        if (notes) {
            // Escape HTML to prevent XSS
            const div = document.createElement('div');
            div.textContent = notes;
            notesHTML = `<p class="history-notes">${div.innerHTML}</p>`;
        }

        li.innerHTML = `
            <div class="history-header">
                <span class="history-date">${date}</span>
                <span class="history-rating">${rating} — ${RATING_MAPPING[rating]}</span>
            </div>
            ${notesHTML}
        `;

        DOM.historyList.appendChild(li);
    });
}

function init() {
    DOM.ratingBtns = document.querySelectorAll('.rating-btn');
    DOM.ratingText = document.getElementById('current-rating-text');
    DOM.notesEl = document.getElementById('notes');
    DOM.historyList = document.getElementById('history-list');
    DOM.submitBtn = document.getElementById('submit-btn');

    // Attach events
    DOM.ratingBtns.forEach(btn => btn.addEventListener('click', handleRatingClick));
    DOM.submitBtn.addEventListener('click', handleSubmit);

    // Initial load
    const data = loadData();
    const today = getTodayStr();

    if (data[today]) {
        const { rating, notes } = data[today];
        if (rating) {
            selectRatingUI(rating);
        }
        if (notes) {
            DOM.notesEl.value = notes;
        }
    }

    renderHistory();
}

document.addEventListener('DOMContentLoaded', init);
