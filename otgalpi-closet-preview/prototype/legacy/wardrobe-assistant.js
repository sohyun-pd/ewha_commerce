const wardrobeProfileKey = 'otgalpi.wardrobe.profile.v1';
const wardrobeOnboardingKey = 'otgalpi.wardrobe.onboarding.v1';
const wardrobePersonalColors = ['봄 웜', '여름 쿨', '가을 웜', '겨울 쿨', '뉴트럴'];
const wardrobeBodyShapes = ['직선형', '곡선형', '균형형', '상체 중심', '하체 중심'];
const wardrobeStyles = ['청순힙', '미니멀', '캐주얼', '오피스', '빈티지', '스트리트', '페미닌'];
const wardrobeAdvisor = {results: []};

function wardrobeEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function normalizeWardrobeProfile(profile = {}) {
  const validNumber = (value, min, max) => {
    const number = Number(value);
    return number >= min && number <= max ? number : '';
  };
  return {
    personalColor: wardrobePersonalColors.includes(profile.personalColor) ? profile.personalColor : '',
    bodyShape: wardrobeBodyShapes.includes(profile.bodyShape) ? profile.bodyShape : '',
    height: validNumber(profile.height, 50, 280),
    weight: validNumber(profile.weight, 15, 500),
    styles: wardrobeStyles.filter(style => Array.isArray(profile.styles) && profile.styles.includes(style))
  };
}

let wardrobeProfile = normalizeWardrobeProfile();
let wardrobeOnboarded = false;
try {
  const saved = localStorage.getItem(wardrobeProfileKey);
  wardrobeProfile = normalizeWardrobeProfile(JSON.parse(saved) ?? {});
  wardrobeOnboarded = Boolean(saved) || localStorage.getItem(wardrobeOnboardingKey) === 'done';
} catch {
  // Local storage may be disabled.
}

function readWardrobeProfile() {
  return {...wardrobeProfile, styles: [...wardrobeProfile.styles]};
}

function wardrobeSelect(name, label, options, selected) {
  return `<label class="wa-field">
    <span>${label}</span>
    <select name="${name}"><option value="">선택 안 함</option>
      ${options.map(option => `<option${option === selected ? ' selected' : ''}>${option}</option>`).join('')}
    </select>
  </label>`;
}

function profileView() {
  const profile = readWardrobeProfile();
  const onboarding = state.route.view === 'onboarding';
  return `${onboarding ? '' : viewHeader('스타일 프로필')}
    <div class="view-content wa-page wa-profile-page">
      ${onboarding ? '<div class="wa-setup-top"><span class="brand">OTGALPI</span><button class="secondary" type="button" onclick="finishWardrobeOnboarding(\'home\')">건너뛰고 둘러보기</button></div>' : ''}
      <header class="heading wa-heading">
        <h2>${onboarding ? '어떤 옷을 즐겨 입어요?' : '내 스타일'}</h2>
        <p>${onboarding ? '컬러와 스타일을 고르면 첫 코디를 추천해요. 아는 항목만 골라도 돼요.' : '좋아하는 스타일과 컬러를 코디 추천에 반영해요.'}</p>
      </header>
      <form class="wa-profile" onsubmit="saveWardrobeProfile(event)">
        <fieldset>
          <legend>취향</legend>
          ${wardrobeSelect('personalColor', '퍼스널 컬러', wardrobePersonalColors, profile.personalColor)}
          <p class="wa-label" id="wa-style-label">즐겨 입는 스타일</p>
          <div class="wa-style-options" role="group" aria-labelledby="wa-style-label">
            ${wardrobeStyles.map(style => `<label><input type="checkbox" name="styles" value="${style}" ${profile.styles.includes(style) ? 'checked' : ''}><span>${style}</span></label>`).join('')}
          </div>
        </fieldset>
        <fieldset>
          <legend>체형 기록 <small>선택</small></legend>
          ${wardrobeSelect('bodyShape', '체형', wardrobeBodyShapes, profile.bodyShape)}
          <div class="wa-measurements">
            <label class="wa-field"><span>키 (cm)</span><input type="number" name="height" min="50" max="280" step="0.1" inputmode="decimal" value="${profile.height}" placeholder="입력 안 함"></label>
            <label class="wa-field"><span>몸무게 (kg)</span><input type="number" name="weight" min="15" max="500" step="0.1" inputmode="decimal" value="${profile.weight}" placeholder="입력 안 함"></label>
          </div>
          <p class="wa-caption">체형과 수치는 내 기록으로 보관돼요. 입력은 모두 선택이에요.</p>
        </fieldset>
        <div class="wa-profile-actions">
          <button class="cta wa-primary" type="submit">${onboarding ? '저장하고 첫 코디 받기' : '프로필 저장'}</button>
          <p class="wa-caption wa-profile-status" role="status">프로필은 이 브라우저에 저장돼요.</p>
        </div>
      </form>
    </div>`;
}

function finishWardrobeOnboarding(destination) {
  wardrobeOnboarded = true;
  try {
    localStorage.setItem(wardrobeOnboardingKey, 'done');
  } catch {
    // The setup remains dismissed in this session.
  }
  state.route = {view: 'home'};
  if (destination === 'advisor') {
    go({view: 'advisor'});
    requestWardrobeOutfit('내 취향에 맞춰 첫 코디를 추천해줘', false);
  } else {
    render({resetScroll: true, focus: true});
  }
}

function saveWardrobeProfile(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  wardrobeProfile = normalizeWardrobeProfile({
    personalColor: values.get('personalColor'),
    bodyShape: values.get('bodyShape'),
    height: values.get('height'),
    weight: values.get('weight'),
    styles: values.getAll('styles')
  });
  let message = '프로필을 이 브라우저에 저장했어요.';
  try {
    localStorage.setItem(wardrobeProfileKey, JSON.stringify(wardrobeProfile));
  } catch {
    message = '프로필을 현재 세션에 적용했어요.';
  }
  form.querySelector('.wa-profile-status').textContent = message;
  if (state.route.view === 'onboarding') {
    finishWardrobeOnboarding('advisor');
    return;
  }
  toast(message);
}

const wardrobeStyleAliases = {
  청순힙: /청순|로맨틱|soft|romantic/i,
  미니멀: /미니멀|심플|단정|깔끔|minimal|clean/i,
  캐주얼: /캐주얼|데일리|편한|casual|daily/i,
  오피스: /오피스|출근|회사|일잘러|클래식|office|work|classic/i,
  빈티지: /빈티지|레트로|vintage|retro/i,
  스트리트: /스트리트|힙한|street/i,
  페미닌: /페미닌|데이트|feminine/i
};
const wardrobeToneAliases = {
  '봄 웜': /봄 웜|아이보리|크림|베이지|피치|코랄|ivory|cream|beige|peach|coral/i,
  '여름 쿨': /여름 쿨|라벤더|회색|하늘|그레이|차콜|연보라|블루|lavender|gr[ae]y|blue/i,
  '가을 웜': /가을 웜|갈색|카키|브라운|올리브|베이지|brown|khaki|olive|beige/i,
  '겨울 쿨': /겨울 쿨|검정|블랙|백색|화이트|네이비|black|white|navy/i,
  뉴트럴: /뉴트럴|흰색|회색|검정|화이트|블랙|그레이|black|white|gr[ae]y|neutral/i
};

function wardrobeRequest(question, profile) {
  const normalized = question.replace(/,/g, '');
  const match = normalized.match(/(\d+(?:\.\d+)?)\s*(만\s*원?|천\s*원?|원|k\b)/i)
    ?? normalized.match(/(?:예산|budget|under)\s*(?:은|을)?\s*(\d+(?:\.\d+)?)/i)
    ?? normalized.match(/(\d+(?:\.\d+)?)\s*(?:이내|이하|미만)/i);
  const unit = match?.[2]?.replace(/\s+/g, '');
  const multiplier = unit?.startsWith('만') ? 10000 : /^(천|k)/i.test(unit ?? '') ? 1000 : 1;
  const parsedBudget = match ? Math.round(Number(match[1]) * multiplier) : null;
  const budget = parsedBudget !== null && Number.isFinite(parsedBudget) ? Math.max(0, parsedBudget - (/미만/.test(normalized) ? 1 : 0)) : null;
  const requested = wardrobeStyles.filter(style => wardrobeStyleAliases[style].test(question));
  const ownedOnly = /내 옷만|내 옷으로만|보유.*만|있는 옷만|새로.*없이|사지 않|구매 없이|무지출|0원/i.test(question);
  const lowCost = ownedOnly || /제일 저렴|최저|절약|가성비|저렴하게|돈 적|싸게/i.test(question);
  return {budget, ownedOnly, lowCost, requested: requested.length ? requested : profile.styles, personalColor: profile.personalColor};
}

function wardrobeMoney(amount) {
  return new Intl.NumberFormat('ko-KR').format(amount) + '원';
}

function wardrobeRecommendation(question) {
  const wardrobe = window.OtgalpiWardrobe;
  const request = wardrobeRequest(question, readWardrobeProfile());
  const owned = new Set(wardrobe.owned());
  const saved = state.look.map(entry => entry.id);
  const ids = [...new Set([...owned, ...saved])];
  const styleMatches = item => request.requested.some(style => wardrobeStyleAliases[style].test(String(item.style ?? '')));
  const toneMatches = item => Boolean(wardrobeToneAliases[request.personalColor]?.test(String(item.color ?? '')));
  const slotOptions = wardrobe.slots.map(slot => {
    const available = ids.map(id => wardrobe.item(id)).filter(item => item?.slot === slot.id &&
      (owned.has(item.id) || (!request.ownedOnly && !item.sold)));
    const options = available.map(item => ({
      id: item.id,
      spend: owned.has(item.id) ? 0 : item.price,
      score: (owned.has(item.id) ? 2 : 0) + (styleMatches(item) ? 6 : 0) + (toneMatches(item) ? 3 : 0)
    }));
    const byScore = [...options].sort((a, b) => b.score - a.score || a.spend - b.spend);
    const byCost = [...options].sort((a, b) => a.spend - b.spend || b.score - a.score);
    return {slot, options: [...new Set([...byScore.slice(0, 6), ...byCost.slice(0, 3)])]};
  });

  let best;
  const prefer = (candidate, previous) => {
    if (!previous) return true;
    if (candidate.count !== previous.count) return candidate.count > previous.count;
    if (request.lowCost && candidate.spend !== previous.spend) return candidate.spend < previous.spend;
    return candidate.score > previous.score || (candidate.score === previous.score && candidate.spend < previous.spend);
  };
  function visit(index, slots, spend, score, count) {
    if (index === slotOptions.length) {
      const candidate = {slots: {...slots}, spend, score, count};
      if (prefer(candidate, best)) best = candidate;
      return;
    }
    const {slot, options} = slotOptions[index];
    for (const option of options) {
      const next = spend + option.spend;
      if (request.budget !== null && next > request.budget) continue;
      slots[slot.id] = option.id;
      visit(index + 1, slots, next, score + option.score, count + 1);
      delete slots[slot.id];
    }
    if (!options.length || (request.budget !== null && !['top', 'bottom'].includes(slot.id))) {
      visit(index + 1, slots, spend, score, count);
    }
  }
  visit(0, {}, 0, 0, 0);
  const chosen = best?.slots ?? {};
  const items = Object.values(chosen).map(id => wardrobe.item(id));
  const reuse = items.filter(item => owned.has(item.id)).length;
  const matchesStyle = items.filter(styleMatches).length;
  const matchesTone = items.filter(toneMatches).length;
  const complete = Boolean(chosen.top && chosen.bottom);
  const criteria = [
    request.ownedOnly ? '내 옷만' : request.budget !== null ? `예산 ${wardrobeMoney(request.budget)}` : request.lowCost ? '추가 지출 최소' : '',
    ...request.requested,
    request.personalColor
  ].filter(Boolean);
  const explanation = [];
  if (reuse) explanation.push(`이미 있는 옷 ${reuse}개는 추가 비용에서 뺐어요.`);
  if (matchesStyle) explanation.push(`${request.requested.join(' · ')} 무드와 맞는 옷 ${matchesStyle}개를 골랐어요.`);
  if (matchesTone) explanation.push(`${request.personalColor} 컬러에 어울리는 후보 ${matchesTone}개를 반영했어요.`);
  if (!complete) {
    explanation.unshift(request.budget !== null
      ? '이 예산에서 상의와 하의를 함께 맞출 수 없어요. 예산을 조정하거나 내 옷을 더 등록해 보세요.'
      : '지금 목록에 조합할 수 있는 상의나 하의가 부족해요. 다른 옷을 찜하거나 내 옷을 더 등록해 보세요.');
  } else if (!explanation.length) {
    explanation.push('찜한 옷에서 품절을 제외하고 함께 입을 수 있는 옷을 골랐어요.');
  }
  return {question, slots: chosen, spend: best?.spend ?? 0, criteria, explanation, complete};
}

function wardrobeAdvisorAnswer(result, index) {
  const wardrobe = window.OtgalpiWardrobe;
  const owned = new Set(wardrobe.owned());
  const slots = wardrobe.slots.filter(slot => wardrobe.item(result.slots[slot.id]));
  const photos = slots.map(slot => {
    const item = wardrobe.item(result.slots[slot.id]);
    return `<li>
      <div class="wa-item-photo">${item.photo ? `<img src="${image(item.photo)}" alt="">` : `<span class="wa-photo-label">${slot.label}${item.color ? `<small>${wardrobeEscape(item.color)}</small>` : ''}</span>`}</div>
      <strong>${wardrobeEscape(item.name)}</strong>
      <small>${owned.has(item.id) ? '내 옷' : wardrobeMoney(item.price)}</small>
    </li>`;
  });
  return `<section class="wa-answer">
    <p class="wa-question">${wardrobeEscape(result.question)}</p>
    <div class="wa-result">
      <header><h3>${result.complete ? '추천 코디' : '조합을 더 채워봐요'}</h3>
        ${result.complete ? `<p class="wa-spend"><span>추가 지출</span> <strong>${wardrobeMoney(result.spend)}</strong></p>` : ''}
      </header>
      ${result.criteria.length ? `<p class="wa-criteria">${result.criteria.map(wardrobeEscape).join(' · ')}</p>` : ''}
      <p class="wa-explanation">${result.explanation.map(wardrobeEscape).join(' ')}</p>
      ${photos.length ? `<ul class="wa-outfit">${photos.join('')}</ul>` : ''}
      ${result.complete
        ? `<button class="cta wa-primary" type="button" onclick="openWardrobeSuggestion(${index})">MIX에서 이 조합 보기</button>`
        : `<button class="secondary wa-secondary" type="button" onclick="go({view:'wardrobe'})">내 옷 등록하기</button>`}
    </div>
  </section>`;
}

function advisorView() {
  const wardrobe = window.OtgalpiWardrobe;
  const profile = readWardrobeProfile();
  const styled = profile.personalColor || profile.styles.length;
  return `${viewHeader('스타일 에이전트')}
    <div class="view-content wa-page wa-advisor-page">
      <header class="heading wa-heading">
        <h2>오늘 뭐 입지?</h2>
        <p>찜한 옷과 가지고 있는 옷에서, 예산과 취향에 맞는 조합을 찾아요.</p>
      </header>
      <div class="wa-advisor-workspace">
      <div class="wa-advisor-input">
      <div class="wa-context">
        <div><strong>찜 ${state.look.length}개 <span>·</span> 내 옷 ${wardrobe.owned().length}개</strong>
        <small>${styled ? '저장한 취향 반영' : '옷 분류와 가격 기준으로 추천'}</small></div>
        <button class="secondary wa-secondary" type="button" onclick="go({view:'profile'})">스타일 프로필</button>
      </div>
      <form class="wa-ask" onsubmit="askWardrobeAdvisor(event)">
        <label for="wa-prompt">어떤 코디를 찾고 있어요?</label>
        <div class="wa-composer">
          <input id="wa-prompt" name="prompt" type="text" autocomplete="off" maxlength="160" placeholder="예: 7만원 이내로 출근룩 추천해줘" required>
          <button class="cta wa-send" type="submit">추천</button>
        </div>
        <div class="wa-presets">
          <button type="button" onclick="requestWardrobeOutfit('내 옷만으로 코디해줘')">내 옷만</button>
          <button type="button" onclick="requestWardrobeOutfit('5만원 이내로 코디해줘')">5만원 이내</button>
          <button type="button" onclick="requestWardrobeOutfit('내 프로필에 맞춰 코디해줘')">내 취향에 맞춰</button>
        </div>
        <p class="wa-caption">이 브라우저에 저장된 옷과 취향을 바탕으로 추천해요.</p>
      </form>
      </div>
      <div id="wa-results" class="wa-results" aria-live="polite">${wardrobeAdvisor.results.map(wardrobeAdvisorAnswer).reverse().join('')}</div>
      </div>
    </div>`;
}

function askWardrobeAdvisor(event) {
  event.preventDefault();
  const prompt = event.currentTarget.elements.prompt;
  const question = prompt.value.trim();
  if (!question) {
    prompt.focus();
    return;
  }
  prompt.value = '';
  requestWardrobeOutfit(question);
}

function requestWardrobeOutfit(question, scrollToResult = true) {
  wardrobeAdvisor.results.push(wardrobeRecommendation(question));
  if (wardrobeAdvisor.results.length > 4) wardrobeAdvisor.results.shift();
  const results = document.getElementById('wa-results');
  results.innerHTML = wardrobeAdvisor.results.map(wardrobeAdvisorAnswer).reverse().join('');
  if (scrollToResult) results.firstElementChild.scrollIntoView({block: 'nearest'});
}

function openWardrobeSuggestion(index) {
  const result = wardrobeAdvisor.results[index];
  if (result?.complete) enterSuggestedStudio(result.slots, '에이전트 추천 코디');
}
