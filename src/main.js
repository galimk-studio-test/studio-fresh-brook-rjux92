import './styles.css';

const app = document.querySelector('#app');
app.setAttribute('role', 'main');

const heading = document.createElement('h1');
heading.className = 'title';
heading.textContent = 'Studio One';

const panels = {
    loading: createPanel('loading', 'Loading Studio One'),
    empty: createPanel('empty', 'Nothing to display right now.', 'Show heading'),
    error: createPanel('error', 'Studio One could not be displayed.', 'Retry'),
    stale: createPanel('stale', 'Showing the latest available content.'),
    data: createPanel('data'),
};

panels.loading.classList.add('skeleton-panel');
panels.data.append(heading);

function createPanel(name, message, actionLabel) {
    const panel = document.createElement('section');
    panel.className = 'state-panel';
    panel.setAttribute('aria-label', `${name} state`);

    if (message) {
        const text = document.createElement('p');
        text.className = 'state-message';
        text.textContent = message;
        panel.append(text);
    }

    if (actionLabel) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'state-action';
        button.textContent = actionLabel;
        button.addEventListener('click', () => showState('data'));
        panel.append(button);
    }
    return panel;
}

function showState(state) {
    for (const [name, panel] of Object.entries(panels)) {
        panel.classList.toggle('is-visible', name === state);
    }
}

panels.loading.setAttribute('aria-live', 'polite');
panels.data.setAttribute('aria-live', 'polite');
app.replaceChildren(panels.loading, panels.empty, panels.error, panels.stale, panels.data);
showState('loading');
showState('data');

// FDC3 context is accepted for interoperability, without changing this static title.
let currentTicker = null;
if (typeof window.fdc3 !== 'undefined') {
    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                const ticker = context?.id?.ticker;
                if (typeof ticker !== 'string' || ticker.length > 32 || ticker === currentTicker) return;
                currentTicker = ticker;
            } catch {
                // Invalid or unexpected context is ignored.
            }
        });
    } catch {
        // The widget remains usable when FDC3 is unavailable.
    }
}

const root = document.documentElement;
const colorPreference = window.matchMedia('(prefers-color-scheme: dark)');
function applyThemeColor() {
    const color = getComputedStyle(root).getPropertyValue('--brand-blue').trim();
    if (color) heading.style.color = color;
}

if (typeof colorPreference.addEventListener === 'function') {
    colorPreference.addEventListener('change', applyThemeColor);
} else {
    colorPreference.addListener(applyThemeColor);
}

const themeObserver = new MutationObserver(applyThemeColor);
themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
applyThemeColor();
