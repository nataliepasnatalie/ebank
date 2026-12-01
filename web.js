// =========================================================================
// xX_EMO_BANK_2007_Xx — True Desktop Web Portal Renderer (web.js)
// Active ONLY on viewport > 780px. Mobile (<= 780px) uses app.js untouched.
// =========================================================================

const webState = {
  homeTxFilter: 'all',
  activeThreadIdx: 0,
  threadMessages: {},
  payRecipient: '',
  payAmount: '1500',
};

function isDesktopWeb() {
  return window.innerWidth > 780;
}

function webBreadcrumbs(items) {
  return `
    <div class="web-breadcrumbs">
      ${items.map((it, idx) => {
        const sep = idx < items.length - 1 ? '<span>/</span>' : '';
        return it.onClick
          ? `<button onclick="${it.onClick}">${it.label}</button>${sep}`
          : `<span style="color:var(--white);font-weight:600;">${it.label}</span>`;
      }).join('')}
    </div>
  `;
}

function renderWebHeader() {
  const unpaid = state.bills.filter(b => !b.paid).length;
  const unread = state.threads.reduce((s, t) => s + t.unread, 0);
  const ecoScreens = ['services', 'maps', 'taxi', 'fitness', 'internet', 'profi', 'marketplace', 'courses', 'medicine'];
  const isEco = ecoScreens.includes(state.screen);
  const theme = document.body.dataset.theme || 'emo';
  const isKb = theme === 'killbill';
  const isClassic = theme === 'classic';
  const curThemeLabel = theme === 'killbill' ? 'Kill Bill' : (theme === 'classic' ? 'Классика' : 'EMO 2007');

  return `
    <div class="web-checker-top" aria-hidden="true"></div>
    <header class="web-header">
      <div class="web-header-left">
        <div class="web-logo" onclick="go('home', false)">
          <img src="assets/sticker_skull.jpg" alt="eBank" />
          <div>
            <div class="web-logo-name">eBank</div>
            <div class="web-logo-tag">Онлайн-банк</div>
          </div>
        </div>

        <nav class="web-nav" aria-label="Основная навигация">
          <button class="web-nav-link ${state.screen === 'home' || state.screen === 'payments' || state.screen === 'history' ? 'active' : ''}" onclick="go('home', false)">
            <span>Главная</span>
            ${unpaid ? `<span class="web-nav-pill-count" title="Счета к оплате">${unpaid}</span>` : ''}
          </button>
          <button class="web-nav-link ${isEco ? 'active' : ''}" onclick="go('services', false)">Сервисы</button>
          <button class="web-nav-link ${state.screen === 'chats' ? 'active' : ''}" onclick="go('chats', false)">
            <span>Чаты</span>
            ${unread ? `<span class="web-nav-pill-count">${unread}</span>` : ''}
          </button>
          <button class="web-nav-link ${state.screen === 'assistant' ? 'active' : ''}" onclick="go('assistant', false)">
            <span class="web-online-dot"></span>
            <span>${isKb ? 'Пэй Мэй' : (isClassic ? 'Марк' : 'MoLLy_2007')}</span>
          </button>
        </nav>
      </div>

      <div class="web-header-right">
        <div class="theme-dropdown" id="webThemeDropdown">
          <button type="button" class="btn-dark btn-sm theme-dropdown-trigger" onclick="toggleThemeDropdown(event, this)" title="Выбрать тему оформления">
            <span>${curThemeLabel}</span>
            <span class="theme-caret">▾</span>
          </button>
          <div class="theme-dropdown-menu" role="menu">
            <button type="button" class="theme-dropdown-item ${theme === 'emo' ? 'active' : ''}" onclick="chooseAppTheme('emo')">
              <span class="td-swatch" style="background:linear-gradient(135deg,#0b0b0f 50%,#ff1493 50%);"></span>
              <span>EMO 2007</span>
              ${theme === 'emo' ? '<span class="td-check">✓</span>' : ''}
            </button>
            <button type="button" class="theme-dropdown-item ${theme === 'killbill' ? 'active' : ''}" onclick="chooseAppTheme('killbill')">
              <span class="td-swatch" style="background:linear-gradient(135deg,#ffe600 50%,#c8100c 50%);"></span>
              <span>KILL BILL · VOL. 1</span>
              ${theme === 'killbill' ? '<span class="td-check">✓</span>' : ''}
            </button>
            <button type="button" class="theme-dropdown-item ${theme === 'classic' ? 'active' : ''}" onclick="chooseAppTheme('classic')">
              <span class="td-swatch" style="background:linear-gradient(135deg,#b7e0fb 50%,#ffe047 50%);"></span>
              <span>Классика</span>
              ${theme === 'classic' ? '<span class="td-check">✓</span>' : ''}
            </button>
          </div>
        </div>
        <button class="btn-dark btn-sm" onclick="setAppMode('mobile')" title="Переключить на мобильную версию">Мобильная</button>
        <button class="btn-dark btn-sm web-header-act-secondary" onclick="openTopUpModal()">+ Пополнить</button>
        <button class="btn-pink btn-sm" onclick="openTransferModal()">Перевести →</button>
        <button class="btn-dark btn-sm web-header-act-secondary" onclick="openQrModal()">${ico('qr', 'sm')} QR</button>
        <div class="web-user-pill" onclick="setAppMode('choose')" title="Вернуться к выбору темы и версии">
          <img src="assets/av_girl.jpg" alt="Наталия" />
          <div class="web-user-meta">
            <div style="font-size:12px;font-weight:700;">${getUserDisplayName()}</div>
            <div style="font-size:10px;color:var(--baby-pink);">Екатеринбург</div>
          </div>
        </div>
      </div>
    </header>
  `;
}

// =========================================================================
// 01. CLEAN 2-COLUMN HOME + PAYMENTS DASHBOARD
// Left: Balance & Cards, Quick Services, Recent Operations | Right: Transfers & Bills
// =========================================================================
function webRenderHome() {
  const total = state.debitBalance + state.savingsBalance;
  const unpaidCount = state.bills.filter(b => !b.paid).length;
  const placeholders = {
    phone: '+7 (999) 123-45-67 или имя',
    card: '2200 7004 •••• ••••',
    between: 'Накопительный счёт (16%)',
  };
  const txList = state.transactions.slice(0, 4);

  const topServices = getPinnedHomeServices();

  return `
    <div class="web-container">
      <div class="web-dashboard">
        <!-- LEFT MAIN COLUMN: Balance & Cards, Services, Recent Ops -->
        <section class="web-canvas">
          <!-- Unified Balance + Cards Panel -->
          <div class="web-panel web-panel-hero" style="gap:18px;padding:24px;">
            <div class="row-between" style="flex-wrap:wrap;gap:12px;">
              <div>
                <div class="row-center" style="gap:10px;margin-bottom:6px;">
                  <span class="balance-label">Общий баланс</span>
                  <button class="pill-btn" style="padding:3px 9px;font-size:11px;" onclick="toggleBalance()">
                    ${state.balanceHidden ? 'Показать ◉' : 'Скрыть ◉'}
                  </button>
                </div>
                <div class="balance-amount" style="font-size:38px;font-weight:800;letter-spacing:-0.03em;font-variant-numeric:tabular-nums;line-height:1.1;">
                  ${state.balanceHidden ? '••• ••• ₽' : fmtBal(total)}
                </div>
              </div>
              <div class="row-center" style="gap:8px;">
                <button class="btn-pink" style="height:40px;padding:0 16px;" onclick="openTopUpModal()">+ Пополнить</button>
                <button class="btn-dark" style="height:40px;padding:0 14px;" onclick="openQrModal()">${ico('qr', 'sm')} QR</button>
              </div>
            </div>

            <div class="grid-2" style="gap:14px;">
              <div class="web-bank-card" style="min-height:142px;padding:16px 18px;" onclick="go('history')" title="Открыть историю операций по карте">
                <div class="row-between">
                  <span style="font-size:13px;font-weight:700;">Дебетовая карта</span>
                  <span style="font-size:13px;font-weight:800;color:var(--hot-pink);letter-spacing:0.02em;">eBank</span>
                </div>
                <div style="font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;">
                  ${state.balanceHidden ? '•• ••• ₽' : fmtRub(state.debitBalance)}
                </div>
                <div class="row-between" style="font-size:11px;color:#e6d5e1;">
                  <span>•••• 4821 · Кэшбэк 5%</span>
                  <span style="color:var(--hot-pink);font-weight:700;">История ›</span>
                </div>
              </div>

              <div class="web-savings-card" style="min-height:142px;justify-content:space-between;padding:16px 18px;" onclick="openBetweenAccountsModal('savings-to-debit')">
                <div class="row-between">
                  <span style="font-size:13px;font-weight:700;">Накопительный счёт</span>
                  <span class="tag-pill" style="background:rgba(255,20,147,0.2);color:var(--hot-pink);border:1px solid rgba(255,20,147,0.45);">${state.savingsClosed ? 'Закрыт' : '16%'}</span>
                </div>
                <div style="font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;">
                  ${state.savingsClosed ? '0 ₽' : (state.balanceHidden ? '•• ••• ₽' : fmtRub(state.savingsBalance))}
                </div>
                <div class="row-between" style="font-size:11px;">
                  <span class="text-pink">${state.savingsClosed ? '+ Открыть счёт заново' : '⇄ Перевести · закрыть вклад'}</span>
                  <span style="font-weight:700;color:#38f28b;">${state.savingsClosed ? '' : '+1 120 ₽'}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Customizable Quick Services Grid -->
          <div class="web-panel" style="gap:16px;padding:22px 24px;">
            <div class="row-between" style="gap:10px;flex-wrap:wrap;">
              <span class="section-heading" style="font-size:18px;">Сервисы</span>
              <div class="row-center" style="gap:10px;">
                <button type="button" class="pill-btn" style="padding:4px 10px;font-size:12px;" onclick="openCustomizeServicesModal()">⚙ Настроить</button>
                <span class="section-sub clickable" onclick="go('services')">Все сервисы ›</span>
              </div>
            </div>
            <div class="grid-2" style="gap:14px;">
              ${topServices.map(s => `
                <div class="web-eco-card" style="padding:18px 20px;gap:16px;border-radius:18px;" onclick="${s.id === 'marketplace' ? "openMarketplaceCatalog('Все')" : `go('${s.id}')`}">
                  <img src="${s.img}" class="kawaii-icon" style="width:56px;height:56px;border-radius:14px;" alt="${s.title}" />
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:16px;font-weight:800;line-height:1.25;">${s.title}</div>
                    <div class="text-pink" style="font-size:13px;margin-top:3px;">${s.sub}</div>
                  </div>
                  <span style="color:var(--hot-pink);font-size:18px;font-weight:700;">→</span>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- RIGHT SIDEBAR COLUMN: Clean Transfers & Bills -->
        <aside class="web-rail-right">
          <div class="web-panel" style="gap:14px;">
            <div class="row-between">
              <span class="section-heading">Быстрый перевод</span>
              <span class="tag-pill">СБП · 0%</span>
            </div>

            <div class="segmented">
              <button class="seg-btn ${state.payTab === 'phone' ? 'active' : ''}" onclick="setPayTab('phone')">СБП</button>
              <button class="seg-btn ${state.payTab === 'card' ? 'active' : ''}" onclick="setPayTab('card')">Карта</button>
              <button class="seg-btn ${state.payTab === 'between' ? 'active' : ''}" onclick="setPayTab('between')">Счета</button>
            </div>

            ${state.payTab === 'between' ? `
              ${renderBetweenAccountsInline(true)}
              <input id="webPayAmtInput" type="number" class="form-field" placeholder="Сумма, ₽" value="${webState.payAmount}" oninput="webState.payAmount=this.value" />
              <button class="btn-pink btn-full" style="height:42px;" onclick="doWebInlineTransfer()">Перевести между счетами →</button>
            ` : `
              <div class="grid-4">
                ${[['Анна','assets/av_girl.jpg'],['Дмитрий','assets/av_boy.jpg'],['Мама','assets/av_mama_cat.jpg']].map(([n, img]) => `
                  <div class="contact-item" onclick="setWebPayRecipient('${n}')">
                    <img src="${img}" class="contact-avatar" style="width:40px;height:40px;${webState.payRecipient === n ? 'box-shadow:0 0 12px var(--hot-pink);' : ''}" alt="${n}" />
                    <span style="${webState.payRecipient === n ? 'color:#fff;font-weight:700;' : ''}">${n}</span>
                  </div>
                `).join('')}
                <div class="contact-item" onclick="setWebPayRecipient('')">
                  <div class="contact-plus" style="width:40px;height:40px;">+</div>
                  <span>Новый</span>
                </div>
              </div>

              <input id="webPayRecInput" class="form-field" placeholder="${placeholders[state.payTab]}" value="${webState.payRecipient}" oninput="webState.payRecipient=this.value" />
              <input id="webPayAmtInput" type="number" class="form-field" placeholder="Сумма, ₽" value="${webState.payAmount}" oninput="webState.payAmount=this.value" />

              <button class="btn-pink btn-full" style="height:42px;" onclick="doWebInlineTransfer()">Перевести →</button>
            `}
          </div>

          <div class="web-panel" style="gap:12px;">
            <div class="row-between">
              <span class="section-heading">Счета к оплате (${unpaidCount})</span>
              <span class="text-pink" style="font-size:11px;font-weight:600;">Автоплатёж</span>
            </div>
            ${state.bills.map(b => `
              <div class="row-between" style="padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid var(--border-dark);gap:8px;">
                <div style="min-width:0;">
                  <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${b.title}</div>
                  <div class="text-pink" style="font-size:11px;">${b.paid ? 'Оплачено ✓' : b.sub}</div>
                </div>
                <button class="${b.paid ? 'btn-dark' : 'btn-pink'} btn-sm" ${b.paid ? 'disabled style="opacity:0.5;"' : `onclick="payBill('${b.id}')"`}>
                  ${b.paid ? 'Оплачен' : 'Оплатить'}
                </button>
              </div>
            `).join('')}
          </div>
        </aside>
      </div>
    </div>
  `;
}

// =========================================================================
// 02. PAYMENTS WORKSPACE (INLINE WEB TRANSFER FORM + BILLS + CATALOG)
// =========================================================================
function webRenderPayments() {
  const unpaidCount = state.bills.filter(b => !b.paid).length;
  const placeholders = {
    phone: '+7 (999) 123-45-67 или имя получателя',
    card: '2200 7004 •••• ••••',
    between: 'Накопительный счёт (16%)',
  };

  return `
    <div class="web-container">
      <div class="web-page-head">
        <div>
          ${webBreadcrumbs([{ label: 'Главная', onClick: "go('home', false)" }, { label: 'Платежи и переводы' }])}
          <h1 class="web-h1">Платежи и переводы</h1>
        </div>
        <div class="row-center">
          <button class="btn-dark" onclick="openTopUpModal()">+ Пополнить счёт</button>
          <button class="btn-pink" onclick="openQrModal()">${ico('qr', 'sm')} Оплатить по QR</button>
        </div>
      </div>

      <div class="web-pay-grid">
        <!-- Left: Inline Desktop Transfer Form -->
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="web-panel web-panel-hero">
            <div class="row-between">
              <span class="section-heading">Быстрый перевод</span>
              <span class="tag-pill">Без комиссии · СБП</span>
            </div>

            <div class="segmented">
              <button class="seg-btn ${state.payTab === 'phone' ? 'active' : ''}" onclick="setPayTab('phone')">По телефону (СБП)</button>
              <button class="seg-btn ${state.payTab === 'card' ? 'active' : ''}" onclick="setPayTab('card')">По номеру карты</button>
              <button class="seg-btn ${state.payTab === 'between' ? 'active' : ''}" onclick="setPayTab('between')">Между счетами</button>
            </div>

            ${state.payTab === 'between' ? `
              ${renderBetweenAccountsInline(false)}
              <div>
                <div class="text-pink" style="font-size:11px;margin-bottom:5px;font-weight:600;">Сумма, ₽</div>
                <input id="webPayAmtInput" type="number" class="form-field" placeholder="1500" value="${webState.payAmount}" oninput="webState.payAmount=this.value" />
              </div>
            ` : `
              <div class="grid-4" style="padding:4px 0;">
                ${[['Анна','assets/av_girl.jpg'],['Дмитрий','assets/av_boy.jpg'],['Мама','assets/av_mama_cat.jpg']].map(([n, img]) => `
                  <div class="contact-item" onclick="setWebPayRecipient('${n}')">
                    <img src="${img}" class="contact-avatar" style="${webState.payRecipient === n ? 'box-shadow:0 0 14px var(--hot-pink);' : ''}" alt="${n}" />
                    <span style="${webState.payRecipient === n ? 'color:#fff;font-weight:700;' : ''}">${n}</span>
                  </div>
                `).join('')}
                <div class="contact-item" onclick="setWebPayRecipient('')">
                  <div class="contact-plus">+</div>
                  <span>Другой</span>
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:12px;">
                <div>
                  <div class="text-pink" style="font-size:11px;margin-bottom:5px;font-weight:600;">Получатель</div>
                  <input id="webPayRecInput" class="form-field" placeholder="${placeholders[state.payTab]}" value="${webState.payRecipient}" oninput="webState.payRecipient=this.value" />
                </div>
                <div>
                  <div class="text-pink" style="font-size:11px;margin-bottom:5px;font-weight:600;">Сумма, ₽</div>
                  <input id="webPayAmtInput" type="number" class="form-field" placeholder="1500" value="${webState.payAmount}" oninput="webState.payAmount=this.value" />
                </div>
              </div>
            `}

            <div class="row-between" style="flex-wrap:wrap;gap:10px;">
              <div class="chips-row">
                ${[500, 1000, 3000, 5000].map(a => `
                  <button class="chip ${String(a) === String(webState.payAmount) ? 'active' : ''}" onclick="setWebPayAmount(${a})">${a.toLocaleString('ru-RU')} ₽</button>
                `).join('')}
              </div>
              <button class="btn-pink" style="padding:11px 24px;" onclick="doWebInlineTransfer()">Перевести сейчас →</button>
            </div>
          </div>

          <!-- Templates -->
          <div class="web-panel">
            <div class="row-between">
              <span class="section-heading">Сохранённые шаблоны</span>
              <span class="section-sub clickable" onclick="showToast('Новый шаблон добавлен')">+ Добавить шаблон</span>
            </div>
            <div class="chips-row">
              <button class="chip" onclick="setWebPayRecipient('Квартира')">🏠 Квартира</button>
              <button class="chip" onclick="setWebPayRecipient('Мобильный')">📱 Мобильный</button>
              <button class="chip" onclick="go('fitness')">🏋️ Фитнес</button>
              <button class="chip" onclick="go('internet')">🌐 Интернет</button>
            </div>
          </div>
        </div>

        <!-- Right: Bills + Payment Categories -->
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="web-panel">
            <div class="row-between">
              <span class="section-heading">Счета к оплате (${unpaidCount})</span>
              <span class="section-sub">Автоплатежи ›</span>
            </div>
            ${state.bills.map(b => `
              <div class="row-between" style="padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid var(--border-dark);">
                <div>
                  <div style="font-size:14px;font-weight:700;">${b.title}</div>
                  <div class="text-pink" style="font-size:12px;">${b.paid ? 'Оплачено ✓' : b.sub}</div>
                </div>
                <button class="${b.paid ? 'btn-dark' : 'btn-pink'} btn-sm" ${b.paid ? 'disabled style="opacity:0.5;"' : `onclick="payBill('${b.id}')"`}>
                  ${b.paid ? 'Оплачен' : 'Оплатить'}
                </button>
              </div>
            `).join('')}
          </div>

          <div class="web-panel">
            <span class="section-heading">Оплата услуг</span>
            <div class="web-svc-pay-grid">
              <div class="card clickable" style="flex-direction:row;align-items:center;padding:12px;" onclick="openTransferModal('Мобильная связь')">
                <img src="assets/svc_mobile.png" class="kawaii-icon" alt="" />
                <span style="font-size:13px;font-weight:600;">Мобильная связь</span>
              </div>
              <div class="card clickable" style="flex-direction:row;align-items:center;padding:12px;" onclick="openTransferModal('ЖКХ и дом')">
                <img src="assets/svc_gkh.png" class="kawaii-icon" alt="" />
                <span style="font-size:13px;font-weight:600;">ЖКХ и дом</span>
              </div>
              <div class="card clickable" style="flex-direction:row;align-items:center;padding:12px;" onclick="go('internet')">
                <img src="assets/svc_internet.png" class="kawaii-icon" alt="" />
                <span style="font-size:13px;font-weight:600;">Интернет и ТВ</span>
              </div>
              <div class="card clickable" style="flex-direction:row;align-items:center;padding:12px;" onclick="go('maps')">
                <img src="assets/svc_transport.png" class="kawaii-icon" alt="" />
                <span style="font-size:13px;font-weight:600;">Транспорт и штрафы</span>
              </div>
              <div class="card clickable" style="flex-direction:row;align-items:center;padding:12px;" onclick="openTransferModal('Госуслуги')">
                <img src="assets/svc_gosuslugi.png" class="kawaii-icon" alt="" />
                <span style="font-size:13px;font-weight:600;">Госуслуги и налоги</span>
              </div>
              <div class="card clickable" style="flex-direction:row;align-items:center;padding:12px;" onclick="go('courses')">
                <img src="assets/kawaii_courses_new.jpg" class="kawaii-icon" alt="" />
                <span style="font-size:13px;font-weight:600;">Курсы и обучение</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 03. SPLIT-PANE WEB MESSENGER (CHATS & NOTIFICATIONS)
// =========================================================================
function webRenderChats() {
  const filtered = state.chatFilter === 'all'
    ? state.threads
    : state.threads.filter(t => t.cat === state.chatFilter);

  if (webState.activeThreadIdx >= filtered.length) webState.activeThreadIdx = 0;
  const active = filtered[webState.activeThreadIdx] || state.threads[0];
  const msgs = webState.threadMessages[active.title] || [
    { from: 'in', text: active.msg },
  ];

  return `
    <div class="web-container" style="padding-bottom:24px;">
      <div class="web-page-head">
        <div>
          ${webBreadcrumbs([{ label: 'Главная', onClick: "go('home', false)" }, { label: 'Чаты и уведомления' }])}
          <h1 class="web-h1">Чаты и уведомления</h1>
        </div>
        <button class="btn-dark btn-sm" onclick="go('assistant')">${document.body.dataset.theme === 'killbill' ? 'Открыть помощника Пэй Мэй →' : (document.body.dataset.theme === 'classic' ? 'Открыть помощника Марка →' : 'Открыть ИИ-помощника MoLLy_2007 →')}</button>
      </div>

      <div class="web-messenger">
        <!-- Left Thread List -->
        <div class="web-msg-sidebar">
          <div style="padding:14px;border-bottom:1px solid var(--border-dark);">
            <div class="segmented">
              <button class="seg-btn ${state.chatFilter === 'all' ? 'active' : ''}" onclick="setChatFilter('all')">Все</button>
              <button class="seg-btn ${state.chatFilter === 'support' ? 'active' : ''}" onclick="setChatFilter('support')">Поддержка</button>
              <button class="seg-btn ${state.chatFilter === 'services' ? 'active' : ''}" onclick="setChatFilter('services')">Сервисы</button>
              <button class="seg-btn ${state.chatFilter === 'history' ? 'active' : ''}" onclick="setChatFilter('history')">История</button>
            </div>
          </div>

          <div class="web-msg-list">
            ${filtered.map((t, i) => `
              <div class="web-msg-thread ${i === webState.activeThreadIdx ? 'active' : ''}" onclick="selectWebThread(${i})">
                ${t.isTextIcon
                  ? `<div style="width:42px;height:42px;border-radius:12px;background:var(--hot-pink);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;flex-shrink:0;">${t.icon}</div>`
                  : `<img src="${t.icon}" class="kawaii-icon" style="width:42px;height:42px;" alt="" />`
                }
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13px;font-weight:700;">${t.title.replace('MoLLy_2007', getAssistantName())}</div>
                  <div class="text-pink" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t.msg}</div>
                </div>
                <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;">
                  <span class="text-muted" style="font-size:10px;">${t.date}</span>
                  ${t.unread ? `<span class="badge-count">${t.unread}</span>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Right Active Conversation -->
        <div class="web-msg-pane">
          <div class="web-msg-pane-head">
            <div class="row-center" style="gap:12px;">
              ${active.isTextIcon
                ? `<div style="width:40px;height:40px;border-radius:12px;background:var(--hot-pink);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;">${active.icon}</div>`
                : `<img src="${active.icon}" class="kawaii-icon" style="width:40px;height:40px;" alt="" />`
              }
              <div>
                <div style="font-size:15px;font-weight:700;">${active.title.replace('MoLLy_2007', getAssistantName())}</div>
                <div class="text-pink" style="font-size:11px;">● В сети · ${active.date}</div>
              </div>
            </div>
            ${active.go ? `<button class="btn-pink btn-sm" onclick="${active.go === 'marketplace' ? "openMarketplaceCatalog('Все')" : `go('${active.go}')`}">Перейти в раздел →</button>` : ''}
          </div>

          <div class="web-msg-pane-body" id="webChatBody">
            ${msgs.map(m => `
              <div class="msg-bubble ${m.from === 'out' ? 'msg-out' : 'msg-in'}" style="max-width:65%;font-size:13px;padding:11px 15px;">${m.text}</div>
            `).join('')}
          </div>

          <div class="web-msg-pane-compose">
            <input id="webChatInput" class="form-field" placeholder="Напишите сообщение в «${active.title.replace('MoLLy_2007', getAssistantName())}»..." onkeydown="if(event.key==='Enter')sendWebChatMsg('${active.title.replace(/'/g, "\\'")}')" />
            <button class="btn-pink" style="padding:0 20px;white-space:nowrap;flex-shrink:0;" onclick="sendWebChatMsg('${active.title.replace(/'/g, "\\'")}')">Отправить →</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 04. SERVICES BENTO PORTAL
// =========================================================================
function webRenderServices() {
  const q = state.serviceQuery.toLowerCase();
  const match = (txt) => !q || txt.toLowerCase().includes(q);

  const cards = [
    { id: 'maps', group: 'Город и передвижение', title: 'Карты и транспорт', desc: 'Навигатор, отслеживание транспорта в реальном времени, карта заправок', badge: 'Карта', img: 'assets/kawaii_maps_transport.png', kw: 'карты транспорт навигатор заправки' },
    { id: 'taxi', group: 'Город и передвижение', title: 'Такси', desc: 'Быстрая подача авто по городу, выбор тарифа и опций поездки', badge: 'от 240 ₽', img: 'assets/kawaii_taxi_new.jpg', kw: 'такси машина заказ' },
    { id: 'fitness', group: 'Здоровье и лайфстайл', title: 'Фитнес-абонемент', desc: 'Единая подписка на студии йоги, бассейн, зал, пилатес и танцы', badge: `${state.fitPoints} балла`, img: 'assets/kawaii_fitness_new.jpg', kw: 'фитнес спорт йога бассейн зал' },
    { id: 'medicine', group: 'Здоровье и лайфстайл', title: 'Медицина', desc: 'Запись к врачам по ОМС и в частные клиники, онлайн-вопрос дежурному врачу', badge: 'ОМС + ДМС', img: 'assets/kawaii_hospital.png', kw: 'медицина врачи клиника омс' },
    { id: 'internet', group: 'Дом, обучение и услуги', title: 'Интернет-провайдер', desc: 'Управление договором, смена тарифа, диагностика линии и поддержка', badge: '500 Мбит/с', img: 'assets/svc_internet.png', kw: 'интернет провайдер роутер тв' },
    { id: 'profi', group: 'Дом, обучение и услуги', title: 'Услуги и мастера', desc: 'Ремонт, уборка, репетиторы, электрики и проверенные специалисты рядом', badge: '★ 4.9+', img: 'assets/kawaii_profi.jpg', kw: 'услуги мастера ремонт уборка репетиторы' },
    { id: 'courses', group: 'Дом, обучение и услуги', title: 'Допобразование', desc: 'Онлайн-курсы по IT, языкам, финансам и дизайну с трекером прогресса', badge: 'Курсы', img: 'assets/kawaii_courses_new.jpg', kw: 'курсы обучение образование it языки' },
  ].filter(c => match(c.kw + ' ' + c.title));

  return `
    <div class="web-container">
      <div class="web-page-head">
        <div>
          ${webBreadcrumbs([{ label: 'Главная', onClick: "go('home', false)" }, { label: 'Сервисы экосистемы' }])}
          <h1 class="web-h1">Экосистема сервисов</h1>
        </div>
        <div class="row-center" style="width:420px;max-width:100%;">
          <div class="search-box" style="flex:1;">
            ${ico('search', 'sm')}
            <input id="svcSearchInput" placeholder="Поиск по сервисам экосистемы..." value="${state.serviceQuery}" oninput="setServiceQuery(this.value)" />
          </div>
          <button class="pill-btn" onclick="showToast('Город: Екатеринбург')">Екатеринбург ▾</button>
        </div>
      </div>

      ${match('маркетплейс товары каталог restore street beat мир кубиков') ? `
        <div class="web-panel web-panel-zebra clickable" style="flex-direction:row;align-items:center;justify-content:space-between;padding:24px 28px;" onclick="openMarketplaceCatalog('Все')">
          <div class="row-center" style="gap:18px;">
            <img src="assets/kawaii_marketplace.png" class="kawaii-icon" style="width:62px;height:62px;border-radius:16px;" alt="Маркетплейс" />
            <div>
              <div style="font-size:22px;font-weight:800;">Маркетплейс eBank</div>
              <div class="text-pink" style="font-size:14px;margin-top:2px;">Множество товаров на любой вкус · кэшбэк до 15% и промокод ${getPromoCode()}</div>
            </div>
          </div>
          <div class="row-center" style="gap:10px;">
            <button class="btn-pink" onclick="event.stopPropagation();openMarketplaceCatalog('Все')">Открыть каталог →</button>
            <button class="btn-dark" onclick="event.stopPropagation();openMarketplaceOrders()">Мои заказы</button>
          </div>
        </div>
      ` : ''}

      <div class="web-bento-3">
        ${cards.map(c => `
          <div class="web-bento-card" onclick="go('${c.id}')">
            <div class="row-between">
              <img src="${c.img}" class="kawaii-icon" style="width:46px;height:46px;border-radius:12px;" alt="${c.title}" />
              <span class="tag-pill">${c.badge}</span>
            </div>
            <div>
              <div style="font-size:17px;font-weight:800;margin-bottom:4px;">${c.title}</div>
              <div class="text-pink" style="font-size:13px;line-height:1.45;">${c.desc}</div>
            </div>
            <div style="margin-top:auto;padding-top:6px;font-size:12px;font-weight:700;color:var(--hot-pink);">Открыть сервис →</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// =========================================================================
// 05a. FULL-BLEED MAPS (FLOATING LEFT PANEL OVER FULL MAP)
// =========================================================================
function webRenderMaps() {
  const modeTabs = [
    { id: 'nav', icon: ico('nav', 'sm'), label: 'Навигатор' },
    { id: 'transport', icon: ico('bus', 'sm'), label: 'Транспорт' },
    { id: 'taxi', icon: ico('taxi', 'sm'), label: 'Такси' },
    { id: 'fuel', icon: ico('fuel', 'sm'), label: 'Заправки' },
  ];

  return `
    <div class="web-map-stage">
      <div class="web-map-canvas">
        <div id="leafletMap" class="leaflet-host"></div>
      </div>

      <!-- Floating Glass Panel on the Left (Yandex/2GIS Web Style) -->
      <aside class="web-map-float-panel">
        <div class="row-between">
          <div style="font-size:17px;font-weight:800;">Карты и транспорт</div>
          <span class="tag-pill">Екатеринбург · 4 балла</span>
        </div>

        <div class="grid-2" style="gap:6px;">
          ${modeTabs.map(it => `
            <button class="web-subtab ${state.mapTab === it.id ? 'active' : ''}" style="justify-content:center;padding:8px 10px;font-size:12px;" onclick="${it.id === 'taxi' ? "go('taxi')" : `setMapTab('${it.id}')`}">
              ${it.icon}<span>${it.label}</span>
            </button>
          `).join('')}
        </div>

        <div class="row-center" style="gap:8px;">
          <div class="search-box" style="flex:1;">
            ${ico('search', 'sm')}
            <input placeholder="${state.mapTab === 'nav' ? 'Куда едем? Адрес или место' : (state.mapTab === 'fuel' ? 'Поиск АЗС рядом...' : 'Поиск остановок и маршрутов')}" />
          </div>
          ${state.mapTab === 'transport' ? `
            <button class="icon-filter-btn ${state.transportFilters.length ? 'active' : ''}" id="mapFilterBtn" onclick="openTransportFilterModal()" title="Фильтр транспорта">
              ${ico('filter', 'sm')}
              ${state.transportFilters.length ? `<span class="icon-filter-badge">${state.transportFilters.length}</span>` : ''}
            </button>
          ` : `<button class="btn-dark" style="padding:10px 12px;" onclick="showToast('Сохранённые места')" title="Закладки">${ico('heart', 'sm')}</button>`}
        </div>

        <div class="chips-row" id="mapsSheetChips" style="flex-wrap:wrap;">
          ${renderMapsSheetChips()}
        </div>

        <div class="card clickable" style="flex-direction:row;align-items:center;justify-content:space-between;padding:14px;border-color:rgba(255,20,147,0.45);" onclick="go('taxi')">
          <div>
            <div style="font-size:14px;font-weight:700;">Вызвать такси отсюда</div>
            <div class="text-pink" style="font-size:12px;">Эконом · 4 мин · от 240 ₽</div>
          </div>
          <span class="btn-pink btn-sm">Такси →</span>
        </div>
      </aside>

      <!-- Floating Map Controls on the Right -->
      <div class="web-map-controls-right">
        <button class="map-float-btn" onclick="showToast('Слои: Карта + Пробки')" title="Слои">▤</button>
        <button class="map-float-btn" onclick="showToast('Пробки: 4 балла')" title="Пробки">◉</button>
        <button class="map-float-btn" onclick="showToast('Погода: +1°, облачно')" title="Погода">1°</button>
        <div style="height:10px;"></div>
        <button class="map-float-btn" onclick="mapZoomIn()" title="Приблизить">+</button>
        <button class="map-float-btn" onclick="mapZoomOut()" title="Отдалить">−</button>
        <button class="map-float-btn" onclick="mapCenterUser()" title="Моё местоположение">➤</button>
      </div>
    </div>
  `;
}

// =========================================================================
// 05b. FULL-BLEED TAXI (FLOATING ORDER PANEL OVER FULL MAP)
// =========================================================================
function webRenderTaxi() {
  const isKb = document.body.dataset.theme === 'killbill';
  const tariffs = [
    { id: 'econ', name: 'Эконом', price: 240, eta: '4 мин', img: 'assets/car_econ.jpg' },
    { id: 'comf', name: isKb ? 'Pussy Wagon' : 'Комфорт', price: 340, eta: '3 мин', img: 'assets/car_comf.jpg', pinkTitle: isKb },
    { id: 'deliv', name: 'Доставка', price: 290, eta: '6 мин', img: 'assets/car_deliv.jpg' },
  ];
  const cur = tariffs.find(t => t.id === state.taxiTariff);
  const extraPrice = TAXI_OPTIONS
    .filter(o => state.taxiOptions.includes(o.id))
    .reduce((sum, o) => sum + o.extra, 0);
  const totalPrice = cur.price + extraPrice;
  const optCount = state.taxiOptions.length + (state.taxiComment.trim() ? 1 : 0);

  return `
    <div class="web-map-stage">
      <div class="web-map-canvas">
        <div id="taxiLeafletMap" class="leaflet-host"></div>
      </div>

      <aside class="web-map-float-panel web-taxi-float-panel">
        <div class="row-between">
          <div style="font-size:17px;font-weight:800;">Заказ такси</div>
          <button class="pill-btn" onclick="go('maps')">← На карту</button>
        </div>

        <div class="taxi-eta-banner" style="background:rgba(255,20,147,0.16);border:1px solid var(--hot-pink);padding:9px 12px;border-radius:12px;font-size:12px;font-weight:700;text-align:center;">
          ${state.taxiOrdered ? '★ Водитель уже едет к вам (3 мин)' : `Подача: ${cur.eta} · ул. Мира, 19`}
        </div>

        <div class="card" style="padding:12px;gap:10px;">
          <div class="row-center" style="font-size:13px;">
            <span style="width:11px;height:11px;border-radius:50%;background:var(--hot-pink);display:inline-block;flex-shrink:0;"></span>
            <span>Откуда: ул. Мира, 19 (УрФУ)</span>
          </div>
          <div style="height:1px;background:var(--border-dark);"></div>
          <div class="row-center">
            <span style="width:11px;height:11px;border-radius:50%;background:var(--surface-alt);display:inline-block;flex-shrink:0;"></span>
            <input style="background:transparent;border:none;outline:none;color:#fff;font-size:13px;font-weight:600;width:100%;" placeholder="Куда поедем?" value="${state.taxiTo}" oninput="state.taxiTo=this.value" />
          </div>
        </div>

        <div class="grid-3">
          <button class="chip" onclick="setTaxiTo('Дом · 15 мин')">Дом · 15 мин</button>
          <button class="chip" onclick="setTaxiTo('Работа · 22 мин')">Работа · 22 мин</button>
          <button class="chip" onclick="setTaxiTo('Аэропорт')">Аэропорт</button>
        </div>

        <div class="section-sub">Выберите тариф</div>
        <div class="grid-3">
          ${tariffs.map(t => `
            <div class="tariff-card ${state.taxiTariff === t.id ? 'active' : ''}" onclick="setTaxiTariff('${t.id}')">
              <img src="${t.img}" class="tariff-car" alt="${t.name}" />
              <div style="font-size:12px;font-weight:800;${t.pinkTitle ? 'color:#ff1493;' : ''}">${t.name}</div>
              <div style="font-size:14px;font-weight:800;">${t.price} ₽</div>
              <div class="text-pink" style="font-size:10px;">${t.eta}</div>
            </div>
          `).join('')}
        </div>

        <div class="row-between" style="font-size:12px;">
          <span>Оплата: Карта •• 4821 ▾</span>
          <button class="text-pink clickable" style="background:none;border:none;font-size:12px;font-weight:700;cursor:pointer;padding:0;" onclick="toggleTaxiOptions()">
            Опции${optCount ? ` (${optCount})` : ''} ${state.taxiOptionsOpen ? '▾' : '›'}
          </button>
        </div>

        ${state.taxiOptionsOpen ? `
          <div class="filter-panel">
            <input id="taxiCommentInput" class="form-field" style="padding:8px 10px;font-size:12px;" placeholder="Комментарий: подъезд, домофон..." value="${state.taxiComment}" oninput="state.taxiComment=this.value" />
            <div class="chips-row" style="flex-wrap:wrap;">
              ${TAXI_OPTIONS.map(o => `
                <button class="chip ${state.taxiOptions.includes(o.id) ? 'active' : ''}" onclick="toggleTaxiOption('${o.id}')">
                  ${o.label}${o.extra ? ` +${o.extra} ₽` : ''}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <button class="btn-pink btn-full" style="margin-top:4px;padding:13px;" onclick="orderTaxi(${totalPrice}, '${cur.name}')">
          ${state.taxiOrdered ? 'Отменить заказ такси' : `Заказать такси · ${totalPrice} ₽`}
        </button>
      </aside>
    </div>
  `;
}

// =========================================================================
// 09. MARKETPLACE E-COMMERCE STOREFRONT (LEFT CATEGORY SIDEBAR + GRID)
// =========================================================================
function webRenderProductDetail(p) {
  const partPrice = Math.round(p.price / 4);
  const qty = state.cart.filter(x => x === p.id).length;

  return `
    <div class="web-container">
      <div class="web-page-head">
        <div>
          ${webBreadcrumbs([
            { label: 'Главная', onClick: "go('home', false)" },
            { label: 'Маркетплейс', onClick: 'state.selectedProductId=null;render()' },
            { label: p.store, onClick: `openMarketplaceCatalog('${p.cat}')` },
            { label: p.title },
          ])}
          <h1 class="web-h1">${p.title}</h1>
        </div>
        <button class="pill-btn" onclick="toggleFav(${p.id})">${p.fav ? '♥ В избранном' : '♡ В избранное'}</button>
      </div>

      <div class="web-pd-layout">
        <div class="web-pd-photo">
          <img src="${p.img}" alt="${p.title}" onerror="this.src='assets/prod_headphones.jpg'" />
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          <div class="web-panel web-panel-hero">
            <div class="row-between">
              <span style="font-size:32px;font-weight:800;">${fmtRub(p.price)}</span>
              <span class="tag-pill" style="background:rgba(255,20,147,0.22);border:1px solid var(--hot-pink);color:#fff;padding:5px 12px;">Кэшбэк ${p.cash}</span>
            </div>
            <div class="row-between" style="font-size:13px;">
              <span class="text-pink">★ ${p.rating} · ${p.reviews} отзывов · Магазин ${p.store}</span>
              <span class="text-muted">Частями: 4 × ${fmtRub(partPrice)}</span>
            </div>

            <div>
              <div class="section-sub" style="margin-bottom:8px;">${p.variantsLabel}</div>
              <div class="chips-row">
                ${p.variants.map(v => `
                  <button class="chip ${state.selectedVariant === v ? 'active' : ''}" onclick="setSelectedVariant('${v}')">${v}</button>
                `).join('')}
              </div>
            </div>

            ${qty > 0 ? `
              <div class="qty-stepper lg" style="width:100%;">
                <button class="qty-btn" onclick="decCartProduct(${p.id})">−</button>
                <span class="qty-val">В корзине: ${qty} шт.</span>
                <button class="qty-btn" onclick="addToCart(${p.id})">+</button>
              </div>
            ` : `<button class="btn-pink btn-full" style="padding:14px;font-size:15px;" onclick="addToCart(${p.id})">Добавить в корзину · ${fmtRub(p.price)}</button>`}
          </div>

          <div class="web-panel">
            <div class="section-heading">Описание</div>
            <div class="text-pink" style="font-size:14px;line-height:1.55;">${p.desc}</div>
          </div>

          <div class="web-panel" style="gap:4px;">
            <div class="section-heading" style="margin-bottom:6px;">Характеристики</div>
            ${p.specs.map(([k, v]) => `
              <div class="spec-row" style="font-size:13px;padding:8px 0;">
                <span class="text-muted">${k}</span>
                <span style="font-weight:600;text-align:right;">${v}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function webRenderMarketplace() {
  if (state.selectedProductId !== null) {
    const p = state.products.find(x => x.id === state.selectedProductId);
    if (p) return webRenderProductDetail(p);
  }

  const favCount = state.products.filter(p => p.fav).length;
  const cartCount = state.cart.length;
  const mpTabs = [
    { id: 'catalog', icon: ico('grid', 'sm'), label: 'Каталог', badge: 0 },
    { id: 'fav', icon: ico('heart', 'sm'), label: 'Избранное', badge: favCount },
    { id: 'cart', icon: ico('cart', 'sm'), label: 'Корзина', badge: cartCount },
    { id: 'orders', icon: ico('box', 'sm'), label: 'Заказы', badge: 0 },
    { id: 'account', icon: ico('user', 'sm'), label: 'Аккаунт', badge: 0 },
  ];

  const cats = ['Все', 're:Store', 'Street Beat', 'Мир Кубиков'];
  let content = '';

  if (state.mpTab === 'catalog' || state.mpTab === 'fav') {
    const q = state.mpQuery.toLowerCase();
    const list = state.products.filter(p => {
      if (state.mpTab === 'fav') return p.fav;
      const catOk = state.mpCat === 'Все' || p.cat === state.mpCat;
      const qOk = !q || p.title.toLowerCase().includes(q) || p.store.toLowerCase().includes(q);
      return catOk && qOk;
    });

    content = `
      <div class="web-mp-layout">
        <!-- Permanent Left Category Sidebar -->
        <aside class="web-mp-sidebar">
          <div class="web-panel" style="padding:16px;gap:10px;">
            <div style="font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted-pink);">Магазины</div>
            <div style="display:flex;flex-direction:column;gap:5px;">
              ${cats.map(c => `
                <button class="side-btn ${state.mpCat === c ? 'active' : ''}" onclick="setMpCat('${c}')">${c}</button>
              `).join('')}
            </div>
          </div>

          <div class="accordion-menu" style="border-color:rgba(255,20,147,0.35);">
            ${MP_CATALOG_SECTIONS.map(sec => {
              const isOpen = state.mpExpandedSection === sec.name;
              return `
                <div class="acc-section">
                  <button class="acc-header" onclick="toggleMpSection('${sec.name}')">
                    <span>${sec.icon} ${sec.name}</span>
                    <span class="text-pink">${isOpen ? '▾' : '›'}</span>
                  </button>
                  ${isOpen ? `
                    <div class="acc-subs">
                      <button class="acc-sub-btn ${state.mpCat === sec.store && !state.mpSubCat ? 'active' : ''}" onclick="selectMpSubCat('${sec.store}', '', '')">Все в разделе</button>
                      ${sec.subs.map(sub => `
                        <button class="acc-sub-btn ${state.mpSubCat === sub.label ? 'active' : ''}" onclick="selectMpSubCat('${sec.store}', '${sub.label}', '${sub.kw}')">${sub.label}</button>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>

          <div class="web-panel" style="padding:14px;gap:6px;">
            <div style="font-size:12px;font-weight:700;">Пункт выдачи</div>
            <div class="text-pink clickable" style="font-size:12px;" onclick="openPvzModal()">${state.mpPvz} ▾</div>
          </div>
        </aside>

        <!-- Right Storefront Grid -->
        <div style="display:flex;flex-direction:column;gap:18px;min-width:0;">
          ${state.mpTab === 'catalog' ? `
            <div class="row-center" style="gap:12px;">
              <div class="search-box" style="flex:1;">
                ${ico('search', 'sm')}
                <input id="mpSearchInput" placeholder="Поиск среди множества товаров на любой вкус..." value="${state.mpQuery}" oninput="setMpQuery(this.value)" />
              </div>
              ${state.mpSubCat ? `<button class="btn-dark btn-sm" onclick="clearMpSubCat()">✕ ${state.mpSubCat}</button>` : ''}
            </div>

            <div class="web-panel web-panel-zebra" style="flex-direction:row;align-items:center;justify-content:space-between;padding:18px 22px;">
              <div>
                <div style="font-size:18px;font-weight:800;">Кэшбэк до 15% + оплата частями</div>
                <div class="text-pink" style="font-size:13px;">Используйте промокод <b>${getPromoCode()}</b> для скидки −10% в корзине</div>
              </div>
              <img src="assets/sticker_heart.jpg" class="sticker-img" style="width:56px;height:40px;" alt="" />
            </div>
          ` : `<div class="section-heading">Избранные товары (${list.length})</div>`}

          <div class="web-mp-grid">
            ${list.map(p => {
              const qty = state.cart.filter(x => x === p.id).length;
              return `
                <div class="product-card clickable" onclick="openProductDetail(${p.id})">
                  <div>
                    <div class="product-img-wrap">
                      <img src="${p.img}" alt="${p.title}" onerror="this.src='assets/prod_headphones.jpg'" />
                      <span class="store-badge" style="position:absolute;left:6px;bottom:6px;">${p.store}</span>
                      <button class="fav-heart-btn ${p.fav ? 'active' : ''}" onclick="event.stopPropagation();toggleFav(${p.id})">${p.fav ? '♥' : '♡'}</button>
                    </div>
                    <div class="row-between" style="margin-top:10px;">
                      <span style="font-size:16px;font-weight:800;">${fmtRub(p.price)}</span>
                      <span class="tag-pill">${p.cash}</span>
                    </div>
                    <div class="text-pink" style="font-size:12px;margin-top:5px;line-height:1.35;">${p.title}</div>
                  </div>
                  ${qty > 0 ? `
                    <div class="qty-stepper" onclick="event.stopPropagation()">
                      <button class="qty-btn" onclick="decCartProduct(${p.id})">−</button>
                      <span class="qty-val">${qty} шт.</span>
                      <button class="qty-btn" onclick="addToCart(${p.id})">+</button>
                    </div>
                  ` : `<button class="btn-pink btn-sm btn-full" onclick="event.stopPropagation();addToCart(${p.id})">В корзину</button>`}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  } else if (state.mpTab === 'cart') {
    const groupedMap = new Map();
    state.cart.forEach(id => {
      const p = state.products.find(x => x.id === id);
      if (!p) return;
      if (groupedMap.has(id)) groupedMap.get(id).qty += 1;
      else groupedMap.set(id, { p, qty: 1 });
    });
    const grouped = Array.from(groupedMap.values());
    const totalCount = state.cart.length;
    const subtotal = grouped.reduce((s, item) => s + item.p.price * item.qty, 0);
    const total = state.mpPromoApplied ? Math.round(subtotal * 0.9) : subtotal;

    content = grouped.length === 0 ? `
      <div class="web-panel" style="align-items:center;text-align:center;padding:48px 24px;gap:14px;">
        <div style="font-size:18px;font-weight:800;">Корзина пока пуста</div>
        <div class="text-pink" style="font-size:13px;">Добавьте нужные позиции из каталога – множество товаров на любой вкус</div>
        <button class="btn-pink" onclick="setMpTab('catalog')">Перейти в каталог →</button>
      </div>
    ` : `
      <div class="web-pay-grid">
        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="section-heading">Товары в корзине (${totalCount})</div>
          ${grouped.map(({ p, qty }) => `
            <div class="web-panel clickable" style="flex-direction:row;align-items:center;justify-content:space-between;gap:16px;padding:16px 20px;" onclick="openProductDetail(${p.id})">
              <div class="row-center" style="gap:14px;min-width:0;flex:1;">
                <img src="${p.img}" class="emo-thumb" style="width:68px;height:68px;background:#fff;padding:4px;object-fit:contain;" alt="" onerror="this.src='assets/prod_headphones.jpg'" />
                <div style="min-width:0;">
                  <div class="text-muted" style="font-size:11px;font-weight:700;">${p.store}</div>
                  <div style="font-size:15px;font-weight:700;line-height:1.3;">${p.title}</div>
                  <div class="text-pink" style="font-size:15px;font-weight:800;margin-top:4px;">
                    ${fmtRub(p.price * qty)}${qty > 1 ? ` <span class="text-muted" style="font-size:12px;font-weight:600;">(${fmtRub(p.price)} × ${qty})</span>` : ''}
                  </div>
                </div>
              </div>
              <div class="row-center" style="gap:10px;" onclick="event.stopPropagation()">
                <div class="qty-stepper" style="width:124px;">
                  <button class="qty-btn" onclick="decCartProduct(${p.id})">−</button>
                  <span class="qty-val">${qty}</span>
                  <button class="qty-btn" onclick="addToCart(${p.id})">+</button>
                </div>
                <button class="btn-dark btn-sm" onclick="removeProductFromCart(${p.id})">Удалить</button>
              </div>
            </div>
          `).join('')}
        </div>

        <aside style="position:sticky;top:20px;display:flex;flex-direction:column;gap:16px;">
          <div class="web-panel web-panel-hero">
            <div class="section-heading">Ваш заказ</div>
            <div class="row-between" style="font-size:13px;">
              <span class="text-pink">Товары (${totalCount} шт.)</span>
              <span style="font-weight:700;">${fmtRub(subtotal)}</span>
            </div>
            <div class="row-between" style="font-size:13px;">
              <span class="text-pink">Доставка в ПВЗ</span>
              <span style="color:#38f28b;font-weight:700;">Бесплатно</span>
            </div>
            <div class="text-muted clickable" style="font-size:12px;" onclick="openPvzModal()">${state.mpPvz} ▾</div>
            ${state.mpPromoApplied ? `
              <div class="row-between" style="font-size:13px;color:var(--hot-pink);font-weight:700;">
                <span>Скидка ${getPromoCode()} (−10%)</span>
                <span>−${fmtRub(subtotal - total)}</span>
              </div>
            ` : `
              <div class="row-center" style="gap:8px;">
                <input id="promoInput" class="form-field" style="flex:1;" placeholder="Промокод ${getPromoCode()}" />
                <button class="btn-dark" onclick="applyPromo()">Применить</button>
              </div>
            `}
            <div style="height:1px;background:var(--border-dark);"></div>
            <div class="row-between">
              <span style="font-size:15px;font-weight:700;">Итого к оплате</span>
              <span style="font-size:24px;font-weight:800;">${fmtRub(total)}</span>
            </div>
            <button class="btn-pink btn-full" style="padding:13px;font-size:14px;" onclick="checkoutCart(${total})">Оплатить картой •• 4821</button>
          </div>
        </aside>
      </div>
    `;
  } else if (state.mpTab === 'orders') {
    content = `
      <div class="web-cards-2">
        <div class="web-panel">
          <div class="row-between">
            <span style="font-size:16px;font-weight:800;">Заказ #4821 · re:Store</span>
            <span class="tag-pill" style="background:rgba(255,20,147,0.2);color:var(--hot-pink);border:1px solid rgba(255,20,147,0.45);">В пути</span>
          </div>
          <div class="text-pink" style="font-size:13px;line-height:1.45;">Apple AirPods Max (USB-C) · Доставка завтра 10:00–14:00</div>
          <div class="row-between" style="margin-top:auto;padding-top:8px;border-top:1px solid var(--border-dark);">
            <span class="text-muted" style="font-size:12px;">ПВЗ: ${state.mpPvz}</span>
            <button class="btn-dark btn-sm" onclick="showToast('Курьер назначен, статус обновляется онлайн ★')">Отследить</button>
          </div>
        </div>
        <div class="web-panel">
          <div class="row-between">
            <span style="font-size:16px;font-weight:800;">Заказ #4705 · Мир Кубиков</span>
            <span class="tag-pill" style="color:#38f28b;">✓ Получен</span>
          </div>
          <div class="text-pink" style="font-size:13px;line-height:1.45;">LEGO Botanicals «Мини-орхидея» · ПВЗ ул. Ленина, 12</div>
          <div class="row-between" style="margin-top:auto;padding-top:8px;border-top:1px solid var(--border-dark);">
            <span class="text-muted" style="font-size:12px;">Оплачено картой •• 4821</span>
            <button class="btn-pink btn-sm" onclick="setMpTab('catalog')">Повторить заказ</button>
          </div>
        </div>
      </div>
    `;
  } else {
    content = `
      <div class="web-pay-grid">
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="web-panel web-panel-hero" style="flex-direction:row;align-items:center;justify-content:space-between;padding:24px;">
            <div class="row-center" style="gap:16px;">
              <img src="assets/av_girl.jpg" class="avatar-ring" style="width:62px;height:62px;" alt="" />
              <div>
                <div style="font-size:20px;font-weight:800;">${getUserDisplayName()}</div>
                <div class="text-pink" style="font-size:13px;margin-top:2px;">${document.body.dataset.theme === 'killbill' ? 'Статус: Black Mamba · Кэшбэк до 15% на все заказы' : (document.body.dataset.theme === 'classic' ? 'Статус: Классический · Кэшбэк до 15% на все заказы' : 'Статус: Emo Prime · Кэшбэк до 15% на все заказы')}</div>
              </div>
            </div>
            <span class="tag-pill" style="padding:6px 14px;background:var(--hot-pink);color:#fff;font-size:12px;">PRO</span>
          </div>

          <div class="grid-3" style="gap:14px;">
            <div class="web-panel" style="align-items:center;padding:18px;gap:4px;">
              <span style="font-size:24px;font-weight:800;color:var(--hot-pink);">1 420 ₽</span>
              <span class="text-pink" style="font-size:12px;">Бонусные рубли</span>
            </div>
            <div class="web-panel clickable" style="align-items:center;padding:18px;gap:4px;" onclick="setMpTab('orders')">
              <span style="font-size:24px;font-weight:800;">8</span>
              <span class="text-pink" style="font-size:12px;">Заказов</span>
            </div>
            <div class="web-panel clickable" style="align-items:center;padding:18px;gap:4px;" onclick="showToast('У вас 5 опубликованных отзывов ★')">
              <span style="font-size:24px;font-weight:800;">5</span>
              <span class="text-pink" style="font-size:12px;">Отзывов</span>
            </div>
          </div>
        </div>

        <div class="web-panel" style="padding:0;overflow:hidden;">
          <div class="thread-row" style="padding:18px 22px;" onclick="openPvzModal()">
            <div style="flex:1;">
              <div style="font-size:14px;font-weight:700;">Пункт выдачи и адреса</div>
              <div class="text-pink" style="font-size:12px;margin-top:2px;">${state.mpPvz}</div>
            </div>
            <span class="text-pink" style="font-size:16px;">›</span>
          </div>
          <div class="thread-row" style="padding:18px 22px;" onclick="toggleMpInstallments()">
            <div style="flex:1;">
              <div style="font-size:14px;font-weight:700;">Оплата частями 0%</div>
              <div class="text-pink" style="font-size:12px;margin-top:2px;">Карта •• 4821 · ${state.mpInstallments ? 'Включено' : 'Выключено'}</div>
            </div>
            <span class="tag-pill">${state.mpInstallments ? 'ВКЛ' : 'ВЫКЛ'}</span>
          </div>
          <div class="thread-row" style="padding:18px 22px;" onclick="toggleMpNotifs()">
            <div style="flex:1;">
              <div style="font-size:14px;font-weight:700;">Уведомления о скидках</div>
              <div class="text-pink" style="font-size:12px;margin-top:2px;">Снижение цен на товары из Избранного</div>
            </div>
            <span class="tag-pill">${state.mpNotifs ? 'ВКЛ' : 'ВЫКЛ'}</span>
          </div>
          <div class="thread-row" style="padding:18px 22px;" onclick="showToast('Возвратов и споров нет ✓')">
            <div style="flex:1;">
              <div style="font-size:14px;font-weight:700;">Возвраты и поддержка заказов</div>
              <div class="text-pink" style="font-size:12px;margin-top:2px;">Бесплатный возврат в течение 14 дней</div>
            </div>
            <span class="text-pink" style="font-size:16px;">›</span>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="web-container">
      <div class="web-page-head">
        <div>
          ${webBreadcrumbs([{ label: 'Главная', onClick: "go('home', false)" }, { label: 'Сервисы', onClick: "go('services', false)" }, { label: 'Маркетплейс' }])}
          <h1 class="web-h1">Маркетплейс</h1>
        </div>
        <div class="web-subtabs">
          ${mpTabs.map(it => `
            <button class="web-subtab ${state.mpTab === it.id ? 'active' : ''}" onclick="setMpTab('${it.id}')">
              ${it.icon}<span>${it.label}</span>
              ${it.badge ? `<span class="web-nav-pill-count">${it.badge}</span>` : ''}
            </button>
          `).join('')}
        </div>
      </div>
      ${content}
    </div>
  `;
}

// =========================================================================
// 06. FITNESS, 07. INTERNET, 08. PROFI, 10. COURSES, 11. MEDICINE, HISTORY, ASSISTANT
// =========================================================================
function webRenderHistory() {
  const q = state.historyQuery.toLowerCase();
  const filtered = state.transactions.filter(t => {
    if (state.historyFilter === 'expense' && t.amount >= 0) return false;
    if (state.historyFilter === 'income' && t.amount <= 0) return false;
    if (q && !t.title.toLowerCase().includes(q) && !(t.cat || '').toLowerCase().includes(q)) return false;
    return true;
  });
  const totalIn = state.transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalOut = state.transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  return `
    <div class="web-container">
      <div class="web-page-head">
        <div>
          ${webBreadcrumbs([
            { label: 'Главная', onClick: "go('home', false)" },
            { label: 'Карта •• 4821 · История операций' },
          ])}
          <h1 class="web-h1">История операций · •• 4821</h1>
        </div>
        <div class="row-center" style="gap:12px;">
          <div class="web-panel" style="padding:10px 18px;gap:2px;">
            <span class="text-muted" style="font-size:11px;">Пополнения</span>
            <span style="font-size:17px;font-weight:800;color:var(--hot-pink);">+${fmtRub(totalIn)}</span>
          </div>
          <div class="web-panel" style="padding:10px 18px;gap:2px;">
            <span class="text-muted" style="font-size:11px;">Расходы</span>
            <span style="font-size:17px;font-weight:800;">−${fmtRub(totalOut)}</span>
          </div>
        </div>
      </div>

      <div class="web-panel">
        <div class="row-between" style="flex-wrap:wrap;gap:12px;">
          <div class="search-box" style="width:360px;max-width:100%;">
            ${ico('search', 'sm')}
            <input id="historySearchInput" placeholder="Поиск по названию или категории..." value="${state.historyQuery}" oninput="setHistoryQuery(this.value)" />
          </div>
          <div class="chips-row">
            <button class="chip ${state.historyFilter === 'all' ? 'active' : ''}" onclick="setHistoryFilter('all')">Все (${state.transactions.length})</button>
            <button class="chip ${state.historyFilter === 'expense' ? 'active' : ''}" onclick="setHistoryFilter('expense')">Расходы</button>
            <button class="chip ${state.historyFilter === 'income' ? 'active' : ''}" onclick="setHistoryFilter('income')">Пополнения</button>
          </div>
        </div>

        <table class="web-table">
          <thead>
            <tr>
              <th>Операция</th>
              <th>Категория</th>
              <th>Дата и время</th>
              <th style="text-align:right;">Сумма</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0
              ? `<tr><td colspan="4" class="text-pink" style="text-align:center;padding:24px;">Операции не найдены</td></tr>`
              : filtered.map(t => `
                <tr>
                  <td>
                    <div class="row-center">
                      <div style="width:36px;height:36px;border-radius:10px;background:var(--surface);border:1px solid var(--border-dark);display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--baby-pink);">${t.icon}</div>
                      <span style="font-weight:600;">${t.title}</span>
                    </div>
                  </td>
                  <td><span class="tag-pill">${t.cat || 'Операция'}</span></td>
                  <td class="text-muted">${t.time}</td>
                  <td style="text-align:right;font-weight:800;color:${t.amount > 0 ? 'var(--hot-pink)' : '#fff'};">
                    ${t.amount > 0 ? '+' : '−'}${fmtRub(t.amount)}
                  </td>
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function webRenderAssistant() {
  return `
    <div class="web-container" style="padding-top:18px;padding-bottom:18px;">
      <div class="web-assistant-shell">
        ${renderAssistant()}
      </div>
    </div>
  `;
}

// Clean Desktop Wrapper for Ecosystem Sub-Pages (Fitness, Profi, Courses, Medicine)
function webRenderEcosystemSubpage(title, rendererFn, subtabsHtml = '') {
  return `
    <div class="web-container" style="max-width:1240px;">
      <div class="web-page-head">
        <div>
          ${webBreadcrumbs([
            { label: 'Главная', onClick: "go('home', false)" },
            { label: 'Сервисы', onClick: "go('services', false)" },
            { label: title },
          ])}
          <h1 class="web-h1">${title}</h1>
        </div>
        ${subtabsHtml}
      </div>
      <div class="web-eco-subpage-host">${rendererFn()}</div>
    </div>
  `;
}

function webRenderFitness() {
  const tabs = `
    <div class="web-subtabs">
      <button class="web-subtab ${state.fitView === 'schedule' ? 'active' : ''}" onclick="setFitView('schedule')">${ico('calendar', 'sm')} Расписание</button>
      <button class="web-subtab ${state.fitView === 'favorites' ? 'active' : ''}" onclick="setFitView('favorites')">${ico('heart', 'sm')} Избранное <span class="web-nav-pill-count">${state.fitFavStudios.length}</span></button>
      <button class="web-subtab ${state.fitView === 'bookings' ? 'active' : ''}" onclick="setFitView('bookings')">${ico('ticket', 'sm')} Мои записи <span class="web-nav-pill-count">${state.fitBookings.length}</span></button>
    </div>
  `;
  return webRenderEcosystemSubpage('Фитнес-абонемент', renderFitness, tabs);
}

function webRenderInternet() {
  const statusMap = {
    active: '● Активен',
    paused: '⏸ Приостановлен (30 дн.)',
    cancelled: '✕ Заявка на отключение',
  };
  const subtabs = `
    <div class="web-subtabs">
      <button class="web-subtab ${state.ispTab === 'lk' ? 'active' : ''}" onclick="setIspTab('lk')">Личный кабинет</button>
      <button class="web-subtab ${state.ispTab === 'new' ? 'active' : ''}" onclick="setIspTab('new')">Подключить новый адрес</button>
    </div>
  `;

  return `
    <div class="web-container">
      <div class="web-page-head">
        <div>
          ${webBreadcrumbs([
            { label: 'Главная', onClick: "go('home', false)" },
            { label: 'Сервисы', onClick: "go('services', false)" },
            { label: 'Интернет-провайдер' },
          ])}
          <h1 class="web-h1">Интернет-провайдер</h1>
        </div>
        ${subtabs}
      </div>

      ${state.ispTab === 'lk' ? `
        <div class="web-pay-grid">
          <div style="display:flex;flex-direction:column;gap:18px;">
            <div class="web-panel web-panel-hero">
              <div class="row-between">
                <span class="text-pink" style="font-size:13px;font-weight:600;">Договор № 4920184 · ул. Ленина, д. 12, кв. 45</span>
                <span class="tag-pill">${statusMap[state.ispStatus]}</span>
              </div>
              <div class="row-between" style="align-items:flex-end;">
                <div>
                  <div style="font-size:34px;font-weight:800;">${state.ispBalance},00 ₽</div>
                  <div class="text-pink" style="font-size:13px;">Следующее списание 1 декабря · 650 ₽</div>
                </div>
                <button class="btn-pink" style="padding:11px 22px;" onclick="topUpIsp()">Пополнить баланс</button>
              </div>
            </div>

            <div class="web-panel">
              <div class="row-between">
                <span class="section-heading">Ваш тариф</span>
                <span class="text-pink clickable" style="font-size:13px;font-weight:700;" onclick="showToast('Доступен переход на 1 Гбит/с')">Сменить тариф ›</span>
              </div>
              <div style="font-size:20px;font-weight:800;">Домашний 500 Мбит/с + ТВ</div>
              <div class="chips-row">
                <span class="chip">500 Мбит/с</span>
                <span class="chip">180 каналов</span>
                <span class="chip">Wi-Fi 6 роутер</span>
              </div>
            </div>

            <button class="btn-danger btn-full" onclick="openCancelIspModal()">
              ✕ Отказаться от услуг / Расторгнуть договор
            </button>
          </div>

          <div style="display:flex;flex-direction:column;gap:18px;">
            <div class="grid-2" style="gap:14px;">
              <div class="web-panel clickable" onclick="setIspTab('new')">
                <div class="tile-icon-badge">${ico('plus')}</div>
                <div style="font-size:15px;font-weight:700;">Заказать установку</div>
                <div class="text-pink" style="font-size:12px;">Подключение квартиры или офиса</div>
              </div>
              <div class="web-panel clickable" onclick="showToast('Сеть стабильна: 492 Мбит/с, пинг 4 мс ★')">
                <div class="tile-icon-badge">${ico('bolt')}</div>
                <div style="font-size:15px;font-weight:700;">Диагностика сети</div>
                <div class="text-pink" style="font-size:12px;">Проверить скорость и пинг линии</div>
              </div>
              <div class="web-panel clickable" onclick="showToast('Обещанный платёж на 7 дней доступен')">
                <div class="tile-icon-badge">${ico('coin')}</div>
                <div style="font-size:15px;font-weight:700;">Обещанный платёж</div>
                <div class="text-pink" style="font-size:12px;">Продлить интернет на 7 дней</div>
              </div>
              <div class="web-panel clickable" onclick="openIspSupportModal()">
                <div class="tile-icon-badge">${ico('support')}</div>
                <div style="font-size:15px;font-weight:700;">Поддержка 24/7</div>
                <div class="text-pink" style="font-size:12px;">Чат с техническим инженером</div>
              </div>
            </div>

            <div class="web-panel web-panel-zebra">
              <div style="font-size:16px;font-weight:800;">Подключить новый адрес или роутер</div>
              <div class="text-pink" style="font-size:13px;">Проверим доступность дома и назначим удобное время визита инженера</div>
              <button class="btn-pink" style="align-self:flex-start;" onclick="setIspTab('new')">Оставить заявку на установку →</button>
            </div>
          </div>
        </div>
      ` : `
        <div class="web-panel" style="max-width:680px;margin:0 auto;width:100%;">
          <div class="section-heading">Заявка на подключение</div>
          <input class="form-field" placeholder="Город, улица, дом и квартира" />
          <input class="form-field" placeholder="Контактный телефон" value="+7 (999) 123-45-67" />
          <div class="chips-row">
            <span class="chip active">500 Мбит/с · 650 ₽/мес</span>
            <span class="chip">1 Гбит/с · 950 ₽/мес</span>
          </div>
          <button class="btn-pink btn-full" onclick="showToast('Заявка на подключение принята! ★');setIspTab('lk')">Отправить заявку</button>
        </div>
      `}
    </div>
  `;
}

const webRenderers = {
  home: webRenderHome,
  history: webRenderHistory,
  payments: webRenderHome,
  chats: webRenderChats,
  services: webRenderServices,
  maps: webRenderMaps,
  taxi: webRenderTaxi,
  marketplace: webRenderMarketplace,
  fitness: webRenderFitness,
  internet: webRenderInternet,
  profi: () => webRenderEcosystemSubpage('Услуги и мастера', renderProfi),
  courses: () => webRenderEcosystemSubpage('Допобразование', renderCourses),
  medicine: () => webRenderEcosystemSubpage('Медицина', renderMedicine),
  assistant: webRenderAssistant,
};

function renderWebApp() {
  const root = document.getElementById('webApp');
  if (!root) return;
  const isFullMap = state.screen === 'maps' || state.screen === 'taxi';
  const bodyHtml = (webRenderers[state.screen] || webRenderHome)();
  root.innerHTML = `
    ${renderWebHeader()}
    <main class="web-main ${isFullMap ? 'web-main--full' : ''}">
      ${bodyHtml}
    </main>
  `;
}

// Interactive helpers specific to desktop web screens
window.setWebHomeTxFilter = (f) => { webState.homeTxFilter = f; render(); };
window.setWebPayRecipient = (r) => { webState.payRecipient = r; render(); };
window.setWebPayAmount = (a) => { webState.payAmount = String(a); render(); };
window.doWebInlineTransfer = () => {
  if (state.payTab === 'between') {
    doBetweenAccountsTransfer(webState.payAmount);
    return;
  }
  const rec = (webState.payRecipient || '').trim() || 'Получатель СБП';
  const amt = parseInt(webState.payAmount, 10) || 0;
  if (amt <= 0) { showToast('Введите сумму перевода'); return; }
  if (amt > state.debitBalance) { showToast('Недостаточно средств на основной карте'); return; }
  state.debitBalance -= amt;
  state.transactions.unshift({
    icon: '→',
    title: `Перевод: ${rec}`,
    cat: 'Переводы',
    time: 'Только что',
    amount: -amt,
  });
  showToast(`Переведено ${fmtRub(amt)} → ${rec} ★`);
  render();
};

window.selectWebThread = (idx) => {
  webState.activeThreadIdx = idx;
  const filtered = state.chatFilter === 'all'
    ? state.threads
    : state.threads.filter(t => t.cat === state.chatFilter);
  if (filtered[idx]) filtered[idx].unread = 0;
  render();
};

window.sendWebChatMsg = (title) => {
  const inp = document.getElementById('webChatInput');
  if (!inp) return;
  const text = inp.value.trim();
  if (!text) return;
  if (!webState.threadMessages[title]) {
    const th = state.threads.find(t => t.title === title);
    webState.threadMessages[title] = [{ from: 'in', text: th ? th.msg : 'Здравствуйте! Чем помочь?' }];
  }
  webState.threadMessages[title].push({ from: 'out', text });
  webState.threadMessages[title].push({ from: 'in', text: 'Принято ★ Мы уже обрабатываем ваше обращение!' });
  render();
  requestAnimationFrame(() => {
    const body = document.getElementById('webChatBody');
    if (body) body.scrollTop = body.scrollHeight;
  });
};

// Support optional direct URL hash (#web or #mobile), otherwise stay on Start Page
const _initHash = (window.location.hash || '').replace('#', '');
if (_initHash === 'web' || _initHash === 'mobile') {
  setAppMode(_initHash);
}
