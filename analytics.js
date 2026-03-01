const RATING_MAPPING = {
    1: 'Super Grounded',
    2: 'Double Grounded',
    3: 'Probation',
    4: 'Bean',
    5: 'Bean+'
};

const STORAGE_KEY = 'beanstatus_data';

function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch (e) {
        console.error('Error loading data from localStorage', e);
        return {};
    }
}

function renderAnalytics() {
    const data = loadData();
    const dates = Object.keys(data).sort((a, b) => b.localeCompare(a));
    const listEl = document.getElementById('history-list');
    const summaryEl = document.getElementById('analytics-summary');

    listEl.innerHTML = '';

    if (dates.length === 0) {
        summaryEl.textContent = "No verdicts have been recorded yet.";
        return;
    }

    let totalScore = 0;

    dates.forEach(date => {
        const { rating, notes } = data[date];
        totalScore += rating;

        const li = document.createElement('li');
        li.className = 'history-item';

        let notesHTML = '';
        if (notes) {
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

        listEl.appendChild(li);
    });

    const average = (totalScore / dates.length).toFixed(1);
    summaryEl.textContent = `Total Recorded Verdicts: ${dates.length} | Lifetime Average: ${average}`;
    summaryEl.className = 'analytics-summary-box';
}

document.addEventListener('DOMContentLoaded', renderAnalytics);
