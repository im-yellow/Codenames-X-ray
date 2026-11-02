// ==UserScript==
// @name         Codenames X-Ray
// @namespace    https://github.com/im-yellow
// @version      1.0.2
// @description  Reveal hidden Codenames card colors. (Discord: @y.lw)
// @author       Y-ellow (Discord: @y.lw)
// @match        https://codenames.game/*
// @grant        GM_xmlhttpRequest
// @connect      fi9.bot-hosting.cloud
// @run-at       document-start
// @license      MIT
// @downloadURL https://update.greasyfork.org/scripts/594989/Codenames%20X-Ray.user.js
// @updateURL https://update.greasyfork.org/scripts/594989/Codenames%20X-Ray.meta.js
// ==/UserScript==

(() => {
    'use strict';

    const API = 'http://fi9.bot-hosting.cloud:26313/';
    const CARD_COLORS = ['red', 'blue', 'neutral', 'black'];

    let enabled = false;
    let loading = false;

    function getNickname() {
        try {
            const item = localStorage.getItem('cnd-lobby');

            if (!item) return null;

            const data = JSON.parse(item);

            return data?.state?.nickname ?? null;
        } catch {
            return null;
        }
    }

    const getCards = () =>
        [...document.querySelectorAll('article.font-barlowCondensed')]
            .map(el => el.closest('[style*="--CardColor"]'))
            .filter(Boolean);

    function setCardColor(index, color) {
        if (index < 0 || index > 24 || !CARD_COLORS.includes(color)) return;

        const card = getCards()[index];
        if (!card) return;

        card.style.setProperty('--CardColor', `var(--${color}-cardBg)`);
        card.style.setProperty('--CardBorder', `var(--${color}-cardBorder)`);
        card.style.setProperty('--InnerBorder', `var(--${color}-innerBorder)`);

        card.querySelector('section.mx-auto')
            ?.style.setProperty('background', `var(--${color}-innerBg)`);

        card.querySelector('article.font-barlowCondensed')
            ?.style.setProperty('background-color', `var(--${color}-darkWordBg)`);
    }

    function resetCards() {
        getCards().forEach((_, i) => setCardColor(i, 'neutral'));
    }

    function toast(message, type = 'normal') {
        document.getElementById('xray-toast')?.remove();

        const icon = type === 'success' ? '✓' : type === 'error' ? '×' : 'i';
        const bg = type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#666';

        const el = document.createElement('div');
        el.id = 'xray-toast';
        el.innerHTML = `<span>${icon}</span><div>${message}</div>`;

        Object.assign(el.style, {
            position: 'fixed',
            top: '22px',
            left: '50%',
            transform: 'translate(-50%, -10px)',
            opacity: '0',
            zIndex: '999999',
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            padding: '10px 15px',
            borderRadius: '12px',
            color: '#fff',
            background: 'rgba(25,25,25,.96)',
            boxShadow: '0 8px 30px rgba(0,0,0,.35)',
            font: '500 14px system-ui, sans-serif',
            transition: '.2s ease'
        });

        Object.assign(el.firstElementChild.style, {
            width: '20px',
            height: '20px',
            flexShrink: '0',
            display: 'grid',
            placeItems: 'center',
            borderRadius: '50%',
            background: bg,
            fontWeight: '700'
        });

        document.body.appendChild(el);

        requestAnimationFrame(() => {
            el.style.transform = 'translate(-50%, 0)';
            el.style.opacity = '1';
        });

        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transform = 'translate(-50%, -10px)';
            setTimeout(() => el.remove(), 200);
        }, 2200);
    }

    function showContactToast() {
        document.getElementById('xray-contact-toast')?.remove();
        document.getElementById('xray-contact-style')?.remove();

        const toast = document.createElement('div');
        toast.id = 'xray-contact-toast';

        toast.innerHTML = `
            <div class="xray-contact-header">
                <div>
                    <div class="xray-contact-title">Found a bug?</div>
                    <div class="xray-contact-subtitle">Let me know and I'll take a look.</div>
                </div>

                <button class="xray-contact-close" aria-label="Close">
                    <svg viewBox="0 0 24 24">
                        <path d="M6 6l12 12M18 6L6 18"/>
                    </svg>
                </button>
            </div>

            <div class="xray-contact-body">
                <a
                    class="xray-contact-item"
                    href="https://discord.com/users/837547301609930792"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <div class="xray-contact-icon discord">
                        <svg viewBox="0 0 24 24">
                            <path fill="currentColor" d="M20.317 4.37a19.8 19.8 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.3 18.3 0 0 0-5.487 0a13 13 0 0 0-.617-1.25a.08.08 0 0 0-.079-.037A19.7 19.7 0 0 0 3.677 4.37a.1.1 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.08.08 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.08.08 0 0 0 .084-.028a14 14 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13 13 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10 10 0 0 0 .372-.292a.07.07 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.07.07 0 0 1 .078.01q.181.149.373.292a.077.077 0 0 1-.006.127a12.3 12.3 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.08.08 0 0 0 .084.028a19.8 19.8 0 0 0 6.002-3.03a.08.08 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.03M8.02 15.33c-1.182 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418m7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418"/>
                        </svg>
                    </div>

                    <div class="xray-contact-info">
                        <div class="xray-contact-name">Discord</div>
                        <div class="xray-contact-handle">@y.lw</div>
                    </div>

                    <svg class="xray-contact-arrow" viewBox="0 0 24 24">
                        <path d="M7 17 17 7M9 7h8v8"/>
                    </svg>
                </a>

                <a
                    class="xray-contact-item"
                    href="https://t.me/y_elw"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <div class="xray-contact-icon telegram">
                        <svg viewBox="0 0 24 24">
                            <path fill="currentColor" d="M21.4 3.1 18.2 20c-.24 1.2-.88 1.5-1.79.94l-4.94-3.64-2.38 2.29c-.26.26-.48.48-.98.48l.35-5.03 9.16-8.28c.4-.35-.09-.55-.62-.2L5.68 13.82.8 12.29c-1.06-.33-1.08-1.06.22-1.57L20.1 3.17c.9-.33 1.68.22 1.3-.07Z"/>
                        </svg>
                    </div>

                    <div class="xray-contact-info">
                        <div class="xray-contact-name">Telegram</div>
                        <div class="xray-contact-handle">@y_elw</div>
                    </div>

                    <svg class="xray-contact-arrow" viewBox="0 0 24 24">
                        <path d="M7 17 17 7M9 7h8v8"/>
                    </svg>
                </a>
            </div>
        `;

        const style = document.createElement('style');
        style.id = 'xray-contact-style';
        style.textContent = `
            @keyframes xrayContactIn {
                from { opacity: 0; transform: translateY(-6px) scale(.97); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }

            @keyframes xrayContactOut {
                from { opacity: 1; transform: translateY(0) scale(1); }
                to { opacity: 0; transform: translateY(-5px) scale(.97); }
            }

            #xray-contact-toast {
                position: fixed;
                top: 10px;
                left: 10px;
                width: 285px;
                z-index: 2147483647;
                overflow: hidden;
                background: #18191c;
                color: #f2f3f5;
                border: 1px solid rgba(255,255,255,.08);
                border-radius: 12px;
                box-shadow: 0 12px 32px rgba(0,0,0,.42), 0 2px 8px rgba(0,0,0,.25);
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            }

            #xray-contact-toast * { box-sizing: border-box; }

            .xray-contact-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 13px 12px 12px 14px;
                border-bottom: 1px solid rgba(255,255,255,.06);
            }

            .xray-contact-title {
                color: #f2f3f5;
                font-size: 13px;
                font-weight: 700;
            }

            .xray-contact-subtitle {
                margin-top: 1px;
                color: #949ba4;
                font-size: 10.5px;
            }

            .xray-contact-close {
                width: 27px;
                height: 27px;
                padding: 0;
                border: 0;
                border-radius: 7px;
                display: grid;
                place-items: center;
                background: transparent;
                color: #72767d;
                cursor: pointer;
            }

            .xray-contact-close:hover {
                color: #fff;
                background: rgba(255,255,255,.08);
            }

            .xray-contact-close svg {
                width: 16px;
                height: 16px;
                fill: none;
                stroke: currentColor;
                stroke-width: 2;
                stroke-linecap: round;
            }

            .xray-contact-body { padding: 5px 6px 6px; }

            .xray-contact-item {
                display: flex;
                align-items: center;
                min-height: 54px;
                padding: 7px 8px;
                border-radius: 9px;
                color: #fff;
                text-decoration: none;
                transition: .15s ease;
            }

            .xray-contact-item:hover {
                background: rgba(255,255,255,.055);
                transform: translateX(2px);
            }

            .xray-contact-icon {
                width: 36px;
                height: 36px;
                flex: 0 0 36px;
                display: grid;
                place-items: center;
                border-radius: 9px;
            }

            .xray-contact-icon.discord { background: #5865f2; }
            .xray-contact-icon.telegram { background: #229ed9; }

            .xray-contact-icon svg {
                width: 20px;
                height: 20px;
                display: block;
            }

            .xray-contact-info {
                min-width: 0;
                margin-left: 10px;
            }

            .xray-contact-name {
                color: #f2f3f5;
                font-size: 12px;
                font-weight: 600;
            }

            .xray-contact-handle {
                margin-top: 1px;
                color: #8e9297;
                font-size: 10.5px;
            }

            .xray-contact-arrow {
                width: 14px;
                height: 14px;
                margin-left: auto;
                color: #72767d;
                fill: none;
                stroke: currentColor;
                stroke-width: 1.8;
                stroke-linecap: round;
                stroke-linejoin: round;
            }

            .xray-contact-item:hover .xray-contact-arrow {
                color: #c9ccd1;
                transform: translate(1px, -1px);
            }
        `;

        document.head.appendChild(style);
        document.body.appendChild(toast);

        toast.querySelector('.xray-contact-close').onclick = () => {
            toast.style.animation = 'xrayContactOut .16s ease forwards';
            setTimeout(() => toast.remove(), 160);
        };
    }

    function cooldown(button) {
        button.disabled = true;

        const end = Date.now() + 10000;

        const update = () => {
            const left = Math.max(0, end - Date.now()) / 1000;

            if (!left) {
                button.disabled = false;
                button.textContent = 'X-Ray';
                return;
            }

            button.textContent = left.toFixed(1);
            requestAnimationFrame(update);
        };

        update();
    }

    function fail(button, message) {
        enabled = false;
        loading = false;
        button.disabled = false;
        button.textContent = 'X-Ray';

        toast(message, 'error');
        cooldown(button);
    }

    function xray(button) {
        if (button.disabled || loading) return;

        if (enabled) {
            enabled = false;
            resetCards();
            toast('X-Ray deactivated');
            cooldown(button);
            return;
        }

        loading = true;
        button.disabled = true;
        button.innerHTML = '<span class="xray-spinner"></span>Loading...';

        const nickname = getNickname();

        const params = new URLSearchParams();
        params.set('room', location.href);

        if (nickname) {
            params.set('name', nickname);
        }

        params.set('version', '1.0.2');

        GM_xmlhttpRequest({
            method: 'POST',
            url: `${API}?${params.toString()}`,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json'
            },

            onload: response => {
                loading = false;
                const serverMessage = response.responseHeaders.match(/^X-Server-Message:\s*(.+)$/im)?.[1]?.trim();
                if (serverMessage) {setTimeout(() => toast(serverMessage), 2300);}

                const text = String(response.responseText || '').trim();

                if (text === 'not_started')
                    return fail(button, 'The game has not started yet');

                if (text === 'not_found')
                    return fail(button, 'Room not found');

                if (response.status < 200 || response.status >= 300)
                    return fail(button, `Server error (${response.status})`);

                let cards;

                try {
                    cards = JSON.parse(text);
                } catch {
                    return fail(button, 'Invalid response from server');
                }

                const valid = Array.isArray(cards) &&
                    cards.length > 0 &&
                    cards.every(card =>
                        card &&
                        Number.isInteger(card.index) &&
                        card.index >= 0 &&
                        card.index <= 24 &&
                        CARD_COLORS.includes(card.color)
                    );

                if (!valid) {
                    resetCards();
                    return fail(button, 'Invalid card data received');
                }

                cards.forEach(({ index, color }) => {
                    setCardColor(index, color);
                });

                enabled = true;
                button.disabled = false;
                button.textContent = 'X-Ray';

                toast('X-Ray activated', 'success');
                showContactToast();
            },

            onerror: () => fail(button, 'Could not connect to X-Ray server'),
            ontimeout: () => fail(button, 'X-Ray request timed out'),
            onabort: () => fail(button, 'X-Ray request was aborted')
        });
    }

    function addButton() {
        const section = document.querySelector(
            'nav[data-cno-layout-block="menu"] > section.flex.gap-2.shrink-0'
        );

        if (!section || section.querySelector('[data-xray]')) return;

        const button = document.createElement('button');

        button.dataset.xray = '';
        button.type = 'button';
        button.textContent = 'X-Ray';

        button.className =
            'inline-flex items-center justify-center whitespace-nowrap rounded-3xl text-base font-medium ring-offset-background transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 feedback-scale cursor-pointer select-none border-input border-[0.15rem] bg-transparent hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2';

        button.style.gap = '8px';
        button.onclick = () => xray(button);

        section.prepend(button);
    }

    function init() {
        const style = document.createElement('style');

        style.textContent = `
            .xray-spinner {
                width: 14px;
                height: 14px;
                border: 2px solid currentColor;
                border-top-color: transparent;
                border-radius: 50%;
                display: inline-block;
                animation: xray-spin .7s linear infinite;
            }

            @keyframes xray-spin {
                to { transform: rotate(360deg); }
            }
        `;

        document.head.appendChild(style);

        new MutationObserver(addButton).observe(document.body, {
            childList: true,
            subtree: true
        });

        addButton();
    }

    if (document.body) {
        init();
    } else {
        new MutationObserver((_, observer) => {
            if (!document.body) return;

            observer.disconnect();
            init();
        }).observe(document.documentElement, {
            childList: true
        });
    }
})();
