(() => {
  const won = new Intl.NumberFormat('ko-KR');
  const labels = {
    mix: ['MIX', '찜한 옷과 내 옷을 섞고, 마음에 드는 슬롯은 고정해요.'],
    clone: ['CLONE', '한 벌씩 바꿔도 가져온 LOOK의 원본을 볼 수 있어요.']
  };
  const iconPaths = {
    shuffle: '<path d="M3 6h3c4 0 7 12 11 12h4m-4-4 4 4-4 4M3 18h3c1.5 0 2.7-1.4 4-4m4-4c1-2.4 2-4 4-4h3m-4-4 4 4-4 4"/>',
    locked: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    unlocked: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.2-2.4M12 15v2"/>',
    top: '<path d="M8 3 3 6l-2 5 4 2 2-4v12h10V9l2 4 4-2-2-5-5-3a4 4 0 0 1-8 0Z"/>',
    bottom: '<path d="M6 3h12l2 18h-6l-2-12-2 12H4L6 3Zm0 4h12"/>',
    shoes: '<path d="M2 17c1-1 4-1 6-4l4-6 4 3-1 4 5 2c2 1 2 2 2 4H2v-3Z"/><path d="m10 10 3 2m-5 1 3 2M2 17h19"/>',
    bag: '<path d="M5 8h14l2 13H3L5 8Zm4 2V6a3 3 0 0 1 6 0v4"/>'
  };
  let session;

  const wardrobe = () => window.OtgalpiWardrobe;
  const savedIds = () => state.look.map(entry => entry.id);
  const formatWon = amount => won.format(amount) + '원';

  function escapeHtml(text) {
    return String(text ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function studioIcon(name) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24">' + iconPaths[name] + '</svg>';
  }

  function startStudio({slots, original = slots, personId = null, name = '', mode = 'mix', heldIds = [], saved = false}) {
    session = {
      slots: {...slots},
      original: {...original},
      personId,
      name,
      mode,
      locks: new Set(),
      held: new Set(heldIds),
      rolling: false,
      saved,
      round: 0,
      version: 0
    };
    go({view: 'studio'});
  }

  function enterStudio(personId = null, outfitIndex = 0) {
    const engine = wardrobe();
    if (personId) {
      const outfit = engine.outfits(personId)[outfitIndex];
      if (!outfit) return;
      startStudio({slots: outfit.slots, personId, name: outfit.name, mode: 'clone'});
      return;
    }
    const slots = engine.mix({savedIds: savedIds()});
    startStudio({slots});
  }

  function enterSuggestedStudio(slots, name) {
    startStudio({slots, name});
  }

  function enterSavedStudio(outfit) {
    if (!outfit?.slots) return;
    startStudio({...outfit, mode: outfit.personId ? 'clone' : 'mix', saved: true});
  }

  function sourceText(item, slotId, owned) {
    if (owned.has(item.id)) {
      return {
        type: 'owned',
        name: session.original[slotId] === item.id ? '내 옷장' : '내 옷으로 대체'
      };
    }
    if (item.sold) return {type: 'sold', name: session.personId ? '가져온 LOOK · 품절' : '품절'};
    if (session.personId && session.original[slotId] === item.id) {
      return {type: '', name: '가져온 LOOK'};
    }
    return {type: '', name: '내가 찜한 옷'};
  }

  function studioVisual(item) {
    if (!item) return '<span class="studio-empty-photo">비어 있음</span>';
    if (item.photo) return '<img alt="" src="' + image(item.photo) + '">';
    return `<span class="studio-garment">${studioIcon(item.slot)}${item.color ? `<small>${escapeHtml(item.color)}</small>` : ''}</span>`;
  }

  function studioSlot(slot) {
    const engine = wardrobe();
    const {id, label} = slot;
    const item = engine.item(session.slots[id]);
    const owned = new Set(engine.owned());
    const locked = session.locks.has(id);
    const source = item ? sourceText(item, id, owned) : null;
    const replace = item && !owned.has(item.id) && engine.similar(item.id).length;
    const restore = session.original[id] && session.original[id] !== session.slots[id];
    const change = engine.pool(id, savedIds()).some(pieceId => pieceId !== session.slots[id]);
    const disabled = locked || session.rolling ? ' disabled' : '';
    const lockIcon = locked ? 'locked' : 'unlocked';
    const lockLabel = locked ? '고정 해제' : '고정';
    return `<article class="studio-slot" data-slot="${id}" data-locked="${locked}">
      <h3 class="studio-slot-title">${label}<button type="button" class="studio-lock" data-studio-focus="lock-${id}" aria-label="${label} ${lockLabel}" aria-pressed="${locked}" onclick="lockStudioSlot('${id}')"${item && !session.rolling ? '' : ' disabled'}>${studioIcon(lockIcon)}</button></h3>
      <div class="studio-slot-photo">${studioVisual(item)}</div>
      <div class="studio-slot-copy">
        ${item ? `<span class="studio-source ${source.type}">${source.name}</span><strong>${escapeHtml(item.name)}</strong><small>${owned.has(item.id) ? '추가 비용 0원' : formatWon(item.price)}</small>
          ${!owned.has(item.id) && !item.sold ? `<label class="studio-purchase"><input type="checkbox" data-studio-focus="buy-${item.id}" data-item="${item.id}" aria-label="${escapeHtml(item.name)} 구매할 옷에 포함" onchange="selectStudioPurchase(this.dataset.item, this.checked)" ${session.held.has(item.id) ? '' : 'checked'}${session.rolling ? ' disabled' : ''}> 구매할 옷</label>` : ''}` : `<small>담아둔 ${label}이 없어요.</small>`}
      </div>
      <div class="studio-slot-actions">
        ${change ? `<button type="button" data-studio-focus="cycle-${id}" aria-label="${label} 바꾸기" onclick="changeStudioSlot('${id}')"${disabled}>바꾸기</button>` : ''}
        ${replace ? `<button type="button" class="studio-apply" data-studio-focus="replace-${id}" aria-label="${label}을 내 옷으로 대체" onclick="replaceStudioSlot('${id}')"${disabled}>내 옷으로</button>` : ''}
        ${restore && session.mode === 'clone' ? `<button type="button" data-studio-focus="restore-${id}" aria-label="${label} 원래 옷으로" onclick="restoreStudioSlot('${id}')"${disabled}>원본</button>` : ''}
      </div>
    </article>`;
  }

  function studio() {
    const engine = wardrobe();
    if (!session) {
      const slots = engine.mix({savedIds: savedIds()});
      session = {slots, original: {...slots}, personId: null, name: '', mode: 'mix',
        locks: new Set(), held: new Set(), rolling: false, saved: false, round: 0, version: 0};
    }
    const [title, intro] = labels[session.mode];
    const source = session.personId && people[session.personId];
    const totals = engine.totals(session.slots, session.original);
    const owned = new Set(engine.owned());
    const selected = Object.values(session.slots).filter(id => id && !owned.has(id))
      .map(id => engine.item(id)).filter(item => !item.sold && !session.held.has(item.id));
    const purchaseTotal = selected.reduce((total, item) => total + item.price, 0);
    const replaceCount = engine.slots.filter(({id}) => {
      const itemId = session.slots[id];
      return itemId && !owned.has(itemId) && !session.locks.has(id) && engine.similar(itemId).length;
    }).length;
    const hasClothes = Object.values(session.slots).some(Boolean);
    const canRoll = engine.slots.some(({id}) =>
      !session.locks.has(id) && engine.pool(id, savedIds()).some(itemId => itemId !== session.slots[id]));
    const originalLabel = session.mode === 'clone' ? '원본 금액' : '옷 가격 합계';
    const delta = totals.original - purchaseTotal;
    const deltaLabel = delta < 0 ? '원본보다 더' : '원본보다 적게';
    const disableRoll = !canRoll || session.rolling ? ' disabled' : '';
    const mixButton = `<button type="button" class="${session.mode === 'mix' ? 'cta' : 'secondary'} studio-main" data-studio-focus="mix" onclick="rollStudio()"${disableRoll}>${studioIcon('shuffle')}${session.rolling ? '섞는 중…' : 'MIX 돌리기'}</button>`;
    const replacement = `<button type="button" class="${session.mode === 'clone' ? 'cta' : 'secondary'} studio-main" data-studio-focus="replace-all" onclick="replaceAllStudio()"${replaceCount && !session.rolling ? '' : ' disabled'}>내 옷으로 대체${replaceCount ? ' · ' + replaceCount + '개' : ''}</button>`;
    const status = session.rolling ? '슬롯을 섞고 있어요.' : session.round ? '새로운 조합이 나왔어요.' : '';
    return `${viewHeader(title)}<section class="view-content look-studio">
      <header class="heading studio-heading">
        <h2>${escapeHtml(session.name || '내 옷으로 조합하기')}</h2><p>${intro}</p>
        ${source ? `<div class="studio-origin"><img src="${image(source.image)}" alt=""><span><strong>${escapeHtml(source.label)}</strong>의 공개 LOOK</span></div>` : ''}
      </header>
      <div class="studio-sidebar">
        <dl class="studio-totals" aria-live="polite">
          <div><dt>${originalLabel}</dt><dd data-studio-total="original">${formatWon(totals.original)}</dd></div>
          <div class="studio-current"><dt>구매 예정 ${selected.length}개</dt><dd data-studio-total="current">${formatWon(purchaseTotal)}</dd></div>
          <div><dt>${deltaLabel}</dt><dd data-studio-total="saved">${formatWon(Math.abs(delta))}</dd></div>
        </dl>
        ${totals.sold ? '<p class="studio-spend-note">품절 상품은 구매 예정 금액에서 제외돼요.</p>' : ''}
        <div class="studio-actions">${session.mode === 'clone' ? replacement + mixButton : mixButton + (replaceCount ? replacement : '')}</div>
        <p class="studio-sr-only" aria-live="polite">${status}</p>
        ${!canRoll && !session.rolling ? '<p class="studio-prompt">고정을 풀거나 같은 종류의 옷을 더 담으면 다시 섞을 수 있어요.</p>' : ''}
      </div>
      <section class="studio-slots" aria-label="LOOK 슬롯" aria-busy="${session.rolling}">${engine.slots.map(studioSlot).join('')}</section>
      <div class="studio-footer">
        <button type="button" class="secondary" data-studio-focus="save" onclick="saveStudio()"${hasClothes && !session.rolling && !session.saved ? '' : ' disabled'}>${session.saved ? 'LOOK 저장됨' : '이 조합 저장하기'}</button>
        <button type="button" class="secondary" onclick="go({view:'wardrobe'})">내 옷장으로</button>
      </div>
    </section>`;
  }

  function repaint(focusId) {
    if (state.route.view !== 'studio') return;
    render();
    if (focusId) {
      const button = document.querySelector('[data-studio-focus="' + focusId + '"]');
      if (button && !button.disabled) button.focus({preventScroll: true});
      else document.querySelector('[data-slot="' + focusId.split('-').at(-1) + '"] .studio-lock')?.focus({preventScroll: true});
    }
  }

  function lockStudioSlot(id) {
    if (session.rolling || !session.slots[id]) return;
    if (session.locks.has(id)) session.locks.delete(id);
    else session.locks.add(id);
    repaint('lock-' + id);
  }

  function selectStudioPurchase(itemId, checked) {
    if (session.rolling || !Object.values(session.slots).includes(itemId) || wardrobe().item(itemId)?.sold || wardrobe().owned().includes(itemId)) return;
    if (checked) session.held.delete(itemId);
    else session.held.add(itemId);
    session.saved = false;
    repaint('buy-' + itemId);
  }

  function changeStudioSlot(id) {
    if (session.rolling || session.locks.has(id)) return;
    const pool = wardrobe().pool(id, savedIds());
    const index = pool.indexOf(session.slots[id]);
    const next = pool[(index + 1) % pool.length];
    if (!next || next === session.slots[id]) return;
    const original = {...session.original};
    if (session.mode === 'mix') original[id] = next;
    settleStudio({...session.slots, [id]: next}, original, 'cycle-' + id);
  }

  function replaceStudioSlot(id) {
    if (session.rolling || session.locks.has(id)) return;
    const replacement = wardrobe().similar(session.slots[id])[0];
    if (replacement) settleStudio({...session.slots, [id]: replacement}, session.original, 'replace-' + id);
  }

  function replaceAllStudio() {
    if (session.rolling) return;
    const engine = wardrobe();
    const owned = new Set(engine.owned());
    const next = {...session.slots};
    for (const {id} of engine.slots) {
      if (!session.locks.has(id) && next[id] && !owned.has(next[id])) {
        next[id] = engine.similar(next[id])[0] || next[id];
      }
    }
    settleStudio(next, session.original, 'replace-all');
  }

  function restoreStudioSlot(id) {
    if (session.rolling || session.locks.has(id) || !session.original[id]) return;
    settleStudio({...session.slots, [id]: session.original[id]}, session.original, 'restore-' + id);
  }

  function settleStudio(next, original, focusId) {
    session.slots = next;
    session.original = original;
    session.saved = false;
    repaint(focusId);
  }

  function rollStudio() {
    if (session.rolling) return;
    const engine = wardrobe();
    const current = session;
    const saved = savedIds();
    const next = engine.mix({current: current.slots, locks: [...current.locks], savedIds: saved});
    const slots = engine.slots.filter(({id}) => !current.locks.has(id) && next[id] && next[id] !== current.slots[id]);
    if (!slots.length) return;
    const original = {...current.original};
    if (current.mode === 'mix') {
      for (const {id} of slots) original[id] = next[id];
    }
    current.round += 1;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      settleStudio(next, original, 'mix');
      return;
    }

    current.rolling = true;
    const version = ++current.version;
    repaint();
    slots.forEach(({id}, index) => {
      const card = document.querySelector('[data-slot="' + id + '"]');
      const reel = card.querySelector('.studio-slot-photo');
      const candidates = engine.pool(id, saved).map(piece => engine.item(piece));
      let frame = 0;
      function showFrame() {
        if (candidates.length && card.isConnected) {
          reel.innerHTML = studioVisual(candidates[frame++ % candidates.length]);
        }
      }
      showFrame();
      card.dataset.rolling = 'true';
      const timer = setInterval(showFrame, 90 + index * 18);
      setTimeout(() => {
        clearInterval(timer);
        if (session !== current || current.version !== version) return;
        current.slots[id] = next[id];
        if (card.isConnected) {
          card.outerHTML = studioSlot(engine.slots.find(slot => slot.id === id));
          document.querySelector('[data-slot="' + id + '"]').dataset.settled = 'true';
        }
        if (index === slots.length - 1) {
          current.rolling = false;
          settleStudio(next, original, 'mix');
          if (state.route.view === 'studio') document.querySelector('[data-slot="' + id + '"]').dataset.settled = 'true';
        }
      }, 360 + index * 210);
    });
  }

  function saveStudio() {
    if (session.saved || session.rolling || !Object.values(session.slots).some(Boolean)) return;
    const name = session.name || '내 MIX ' + (wardrobe().savedOutfits().length + 1);
    const saved = wardrobe().saveOutfit({
      name, slots: session.slots, personId: session.personId, original: session.original, heldIds: [...session.held]
    });
    if (saved === false || saved === null) {
      toast('조합을 저장하지 못했어요.');
      return;
    }
    session.saved = true;
    repaint('save');
    toast('내 LOOK에 조합을 저장했어요.');
  }

  Object.assign(window, {
    studio, enterStudio, enterSuggestedStudio, enterSavedStudio, lockStudioSlot,
    changeStudioSlot, replaceStudioSlot, replaceAllStudio, restoreStudioSlot, rollStudio, saveStudio,
    selectStudioPurchase
  });
})();
