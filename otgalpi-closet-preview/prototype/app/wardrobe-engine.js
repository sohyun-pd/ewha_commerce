(() => {
  'use strict';

  const slots = Object.freeze([
    Object.freeze({id: 'top', label: '상의'}),
    Object.freeze({id: 'bottom', label: '하의'}),
    Object.freeze({id: 'shoes', label: '신발'}),
    Object.freeze({id: 'bag', label: '가방'})
  ]);
  const slotIds = new Set(slots.map(slot => slot.id));
  const storageKey = 'otgalpi.wardrobe.v1';

  const catalog = Object.freeze([
    {id: 'knit', name: '리본 케이블 니트', slot: 'top', price: 49000, shop: '무신사', photo: 'knit', style: '청순힙', color: '아이보리', kind: '니트', sold: true},
    /* 실제 무신사 상품 1개 테스트(발표용, 2026-11-30 기준). 이미지는 assets/gen/item-ms-2122566.jpg */
    {id: 'ms-2122566', name: '레이어드 크루 넥 티셔츠 2팩', slot: 'top', price: 14990, shop: '무신사', brand: '무신사 스탠다드', style: '미니멀', color: '화이트', kind: '티셔츠',
      real: {url: 'https://www.musinsa.com/products/2122566', normalPrice: 31800, discount: 53, reviews: 36889, score: 4.9, category: '상의 > 반소매 티셔츠', asOf: '2026-11-30',
      colors: ['화이트/블랙', '화이트/화이트'], sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], fit: '레귤러', length: '일반 기장', touch: '부드러움'}},
    {id: 'denim', name: '워싱 세미와이드 데님', slot: 'bottom', price: 72000, shop: '29CM', photo: 'denim', style: '빈티지', color: '차콜', kind: '데님'},
    {id: 'bag', name: '빈티지 숄더백', slot: 'bag', price: 43000, shop: '에이블리', photo: 'bag', style: '빈티지', color: '블랙', kind: '숄더백'},
    {id: 'shoes', name: '미니멀 롱부츠', slot: 'shoes', price: 89000, shop: '무신사', photo: 'shoes', style: '미니멀', color: '블랙', kind: '부츠'},
    {id: 'blazer', name: '블랙 테일러드 재킷', slot: 'top', price: 119000, shop: '29CM', photo: 'blazer', style: '클래식', color: '블랙', kind: '재킷'},
    {id: 'hood', name: '오버핏 집업 후디', slot: 'top', price: 54000, shop: '무신사', photo: 'hood', style: '캐주얼', color: '블랙', kind: '후디'},
    {id: 'slacks', name: '핀턱 스트레이트 슬랙스', slot: 'bottom', price: 69000, shop: '29CM', style: '클래식', color: '블랙', kind: '슬랙스'},
    {id: 'blue-jeans', name: '중청 스트레이트 진', slot: 'bottom', price: 56000, shop: '무신사', style: '캐주얼', color: '블루', kind: '데님'},
    {id: 'midi-skirt', name: '차콜 플리츠 미디 스커트', slot: 'bottom', price: 62000, shop: '에이블리', style: '청순힙', color: '차콜', kind: '스커트', lengthCm: 78},
    {id: 'loafers', name: '페니 로퍼', slot: 'shoes', price: 76000, shop: '29CM', style: '클래식', color: '블랙', kind: '로퍼'},
    {id: 'sneakers', name: '오프화이트 코트 스니커즈', slot: 'shoes', price: 63000, shop: '무신사', style: '캐주얼', color: '아이보리', kind: '스니커즈'},
    {id: 'mary-janes', name: '스퀘어 메리제인', slot: 'shoes', price: 51000, shop: '에이블리', style: '청순힙', color: '블랙', kind: '플랫'},
    {id: 'tote', name: '와이드 레더 토트', slot: 'bag', price: 78000, shop: '29CM', style: '클래식', color: '블랙', kind: '토트백'},
    {id: 'crossbody', name: '나일론 미니 크로스백', slot: 'bag', price: 36000, shop: '무신사', style: '캐주얼', color: '네이비', kind: '크로스백'},
    {id: 'pouch', name: '브라운 셔링 숄더백', slot: 'bag', price: 48000, shop: '에이블리', style: '청순힙', color: '브라운', kind: '숄더백'},
    /* 비슷한 상품용: 같은 종류(kind)끼리 짝을 지은 예시 상품. 사진은 생성 이미지(assets/gen/item-<id>.jpg, assets/cut/<id>.png)이고 실제 판매 상품이 아니다. */
    {id: 'knit-2', name: '크림 골지 라운드 니트', slot: 'top', price: 45000, shop: '무신사', style: '청순힙', color: '아이보리', kind: '니트'},
    {id: 'knit-3', name: '차콜 케이블 크루넥 니트', slot: 'top', price: 52000, shop: '29CM', style: '미니멀', color: '차콜', kind: '니트'},
    {id: 'blazer-2', name: '차콜 싱글 테일러드 재킷', slot: 'top', price: 99000, shop: '29CM', style: '클래식', color: '차콜', kind: '재킷'},
    {id: 'hood-2', name: '차콜 오버핏 후드 집업', slot: 'top', price: 49000, shop: '무신사', style: '캐주얼', color: '차콜', kind: '후디'},
    {id: 'tee-2', name: '화이트 베이식 반소매 티셔츠', slot: 'top', price: 19900, shop: '무신사', style: '미니멀', color: '화이트', kind: '티셔츠'},
    {id: 'tee-3', name: '블랙 베이식 반소매 티셔츠', slot: 'top', price: 19900, shop: '29CM', style: '미니멀', color: '블랙', kind: '티셔츠'},
    {id: 'slacks-2', name: '차콜 와이드 슬랙스', slot: 'bottom', price: 64000, shop: '29CM', style: '클래식', color: '차콜', kind: '슬랙스'},
    {id: 'slacks-3', name: '네이비 스트레이트 슬랙스', slot: 'bottom', price: 59000, shop: '무신사', style: '클래식', color: '네이비', kind: '슬랙스'},
    {id: 'denim-2', name: '라이트 블루 와이드 진', slot: 'bottom', price: 58000, shop: '무신사', style: '캐주얼', color: '블루', kind: '데님'},
    {id: 'skirt-2', name: '블랙 플리츠 미디 스커트', slot: 'bottom', price: 58000, shop: '에이블리', style: '청순힙', color: '블랙', kind: '스커트'},
    {id: 'loafers-2', name: '브라운 페니 로퍼', slot: 'shoes', price: 72000, shop: '29CM', style: '클래식', color: '브라운', kind: '로퍼'},
    {id: 'sneakers-2', name: '화이트 레더 스니커즈', slot: 'shoes', price: 59000, shop: '무신사', style: '캐주얼', color: '화이트', kind: '스니커즈'},
    {id: 'shoes-2', name: '블랙 앵클 부츠', slot: 'shoes', price: 79000, shop: '무신사', style: '미니멀', color: '블랙', kind: '부츠'},
    {id: 'mary-janes-2', name: '블랙 발레 플랫', slot: 'shoes', price: 46000, shop: '에이블리', style: '청순힙', color: '블랙', kind: '플랫'},
    {id: 'bag-2', name: '블랙 미니 숄더백', slot: 'bag', price: 41000, shop: '에이블리', style: '빈티지', color: '블랙', kind: '숄더백'},
    {id: 'tote-2', name: '브라운 레더 토트', slot: 'bag', price: 74000, shop: '29CM', style: '클래식', color: '브라운', kind: '토트백'},
    {id: 'crossbody-2', name: '블랙 나일론 크로스백', slot: 'bag', price: 39000, shop: '무신사', style: '캐주얼', color: '블랙', kind: '크로스백'},
    {id: 'blazer-3', name: '네이비 싱글 테일러드 재킷', slot: 'top', price: 89000, shop: '무신사', style: '클래식', color: '네이비', kind: '재킷'},
    {id: 'hood-3', name: '크림 후드 집업', slot: 'top', price: 52000, shop: '29CM', style: '캐주얼', color: '아이보리', kind: '후디'},
    {id: 'skirt-3', name: '아이보리 플리츠 미디 스커트', slot: 'bottom', price: 56000, shop: '에이블리', style: '청순힙', color: '아이보리', kind: '스커트'},
    {id: 'loafers-3', name: '블랙 청키 로퍼', slot: 'shoes', price: 82000, shop: '29CM', style: '미니멀', color: '블랙', kind: '로퍼'},
    {id: 'sneakers-3', name: '블랙 캔버스 스니커즈', slot: 'shoes', price: 49000, shop: '무신사', style: '캐주얼', color: '블랙', kind: '스니커즈'},
    {id: 'shoes-3', name: '브라운 스웨이드 앵클 부츠', slot: 'shoes', price: 85000, shop: '29CM', style: '빈티지', color: '브라운', kind: '부츠'},
    {id: 'mary-janes-3', name: '화이트 발레 플랫', slot: 'shoes', price: 48000, shop: '에이블리', style: '청순힙', color: '화이트', kind: '플랫'},
    {id: 'tote-3', name: '아이보리 캔버스 토트', slot: 'bag', price: 32000, shop: '무신사', style: '캐주얼', color: '아이보리', kind: '토트백'},
    {id: 'crossbody-3', name: '브라운 레더 미니 크로스백', slot: 'bag', price: 59000, shop: '29CM', style: '클래식', color: '브라운', kind: '크로스백'}
  ].map(entry => Object.freeze({photo: null, sold: false, ...entry})));

  const starters = [
    {id: 'owned-knit', name: '아이보리 골지 니트', slot: 'top', style: '청순힙', color: '아이보리', kind: '니트'},
    {id: 'owned-shirt', name: '흰색 코튼 셔츠', slot: 'top', style: '클래식', color: '화이트', kind: '셔츠'},
    {id: 'owned-denim', name: '차콜 와이드 진', slot: 'bottom', style: '빈티지', color: '차콜', kind: '데님'},
    {id: 'owned-skirt', name: '블랙 플리츠 스커트', slot: 'bottom', style: '청순힙', color: '블랙', kind: '스커트', lengthCm: 83},
    {id: 'owned-slacks', name: '블랙 슬랙스', slot: 'bottom', style: '클래식', color: '블랙', kind: '슬랙스'},
    {id: 'owned-boots', name: '검정 앵클 부츠', slot: 'shoes', style: '미니멀', color: '블랙', kind: '부츠'},
    {id: 'owned-sneakers', name: '크림 스니커즈', slot: 'shoes', style: '캐주얼', color: '아이보리', kind: '스니커즈'},
    {id: 'owned-bag', name: '블랙 숄더백', slot: 'bag', style: '빈티지', color: '블랙', kind: '숄더백'},
    {id: 'owned-tote', name: '캔버스 토트', slot: 'bag', style: '캐주얼', color: '아이보리', kind: '토트백'}
  ].map(entry => Object.freeze(asOwned({...entry, sample: true})));

  const publicLooks = {
    muse: [
      {id: 'muse-afternoon', name: '리본과 차콜 데님', slots: {top: 'knit', bottom: 'denim', shoes: 'shoes', bag: 'bag'}},
      {id: 'muse-gallery', name: '전시 보러 가는 날', slots: {top: 'blazer', bottom: 'midi-skirt', shoes: 'mary-janes', bag: 'pouch'}}
    ],
    work: [
      {id: 'work-weekday', name: '월요일엔 테일러링', slots: {top: 'blazer', bottom: 'slacks', shoes: 'loafers', bag: 'tote'}},
      {id: 'work-friday', name: '가볍게 입는 금요일', slots: {top: 'hood', bottom: 'blue-jeans', shoes: 'sneakers', bag: 'crossbody'}}
    ],
    senior: [
      {id: 'senior-vintage', name: '빈티지 숍 산책', slots: {top: 'blazer', bottom: 'denim', shoes: 'shoes', bag: 'bag'}},
      {id: 'senior-books', name: '일요일의 책방', slots: {top: 'knit', bottom: 'slacks', shoes: 'loafers', bag: 'pouch'}}
    ]
  };

  function asOwned(entry) {
    return {price: 0, shop: '', photo: null, sold: false, ...entry};
  }

  function cleanText(value, max) {
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
  }

  function cleanOwned(value) {
    if (!value || !slotIds.has(value.slot) || !/^owned-[a-z0-9-]+$/.test(value.id)) return null;
    const name = cleanText(value.name, 48);
    if (!name) return null;
    return asOwned({
      id: value.id,
      name,
      slot: value.slot,
      style: cleanText(value.style, 32),
      color: cleanText(value.color, 24)
    });
  }

  function readData() {
    try {
      const data = JSON.parse(window.localStorage.getItem(storageKey));
      return data && typeof data === 'object' ? data : {};
    } catch {
      return {};
    }
  }

  const data = readData();
  const items = new Map([...catalog, ...starters].map(entry => [entry.id, entry]));
  const custom = [];
  if (Array.isArray(data.custom)) {
    for (const entry of data.custom) {
      const garment = cleanOwned(entry);
      if (garment && !items.has(garment.id)) {
        Object.freeze(garment);
        items.set(garment.id, garment);
        custom.push(garment);
      }
    }
  }
  const ownedIds = new Set(Array.isArray(data.owned) ? data.owned.filter(id => items.has(id)) : starters.map(entry => entry.id));
  const outfitsStore = Array.isArray(data.outfits) ? data.outfits.flatMap(entry => {
    if (!entry || !cleanText(entry.id, 100) || !cleanText(entry.name, 64)) return [];
    const selection = cleanSlots(entry.slots);
    return [{
      id: cleanText(entry.id, 100),
      name: cleanText(entry.name, 64),
      personId: personKey(entry.personId),
      slots: selection,
      original: cleanSlots(entry.original || selection),
      heldIds: cleanHeldIds(entry.heldIds, selection)
    }];
  }) : [];

  function writeData() {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({custom, owned: [...ownedIds], outfits: outfitsStore}));
    } catch {
      // Session state is kept when browser storage is unavailable.
    }
  }

  function item(id) {
    return items.get(id);
  }

  function owned() {
    return [...ownedIds];
  }

  function toggleOwned(id) {
    if (!items.has(id)) return false;
    const next = !ownedIds.has(id);
    if (next) ownedIds.add(id);
    else ownedIds.delete(id);
    writeData();
    return next;
  }

  function uniqueId(prefix) {
    return prefix + (window.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
  }

  function addOwned(details = {}) {
    const garment = cleanOwned({...details, id: uniqueId('owned-')});
    if (!garment) return null;
    Object.freeze(garment);
    items.set(garment.id, garment);
    custom.push(garment);
    ownedIds.add(garment.id);
    writeData();
    return garment;
  }

  function personKey(id) {
    return Object.hasOwn(publicLooks, id) ? id : null;
  }

  function outfits(personId) {
    const key = personKey(personId);
    return key ? publicLooks[key].map(look => ({...look, slots: {...look.slots}})) : [];
  }

  function pool(slot, savedIds = []) {
    const saved = Array.isArray(savedIds) ? savedIds : [];
    return [...new Set([...saved, ...ownedIds])].filter(id => {
      const garment = item(id);
      return garment?.slot === slot && (!garment.sold || ownedIds.has(id));
    });
  }

  function cleanSlots(selection) {
    return Object.fromEntries(slots.map(({id}) => {
      const selected = selection?.[id];
      return [id, item(selected)?.slot === id ? selected : null];
    }));
  }

  function cleanHeldIds(heldIds, selection) {
    if (!Array.isArray(heldIds)) return [];
    const selected = new Set(Object.values(selection).filter(Boolean));
    return [...new Set(heldIds.filter(id => selected.has(id)))];
  }

  function mix({current = {}, locks = [], savedIds = [], random = Math.random} = {}) {
    const next = cleanSlots(current);
    const locked = new Set(Array.isArray(locks) ? locks : []);
    for (const {id} of slots) {
      if (locked.has(id)) continue;
      const candidates = pool(id, savedIds);
      const alternatives = candidates.filter(candidate => candidate !== next[id]);
      if (alternatives.length) next[id] = alternatives[Math.floor(random() * alternatives.length)];
      else if (candidates.length) next[id] = candidates[0];
    }
    return next;
  }

  function similarity(base, other) {
    const sameKind = base.kind && base.kind === other.kind;
    const sameColor = base.color && base.color === other.color;
    const sameStyle = base.style && base.style === other.style;
    return (sameKind ? 4 : 0) + (sameColor ? 2 : 0) + (sameStyle ? 1 : 0);
  }

  function similar(id) {
    const base = item(id);
    if (!base || ownedIds.has(id)) return [];
    return owned().flatMap(candidate => {
      const garment = item(candidate);
      if (garment.slot !== base.slot) return [];
      const score = similarity(base, garment);
      return score ? [{candidate, score}] : [];
    }).sort((left, right) => right.score - left.score).map(match => match.candidate);
  }

  function totals(current, original) {
    const selected = Object.values(cleanSlots(current)).filter(Boolean);
    const baseline = Object.values(cleanSlots(original || current)).filter(Boolean);
    const originalTotal = baseline.reduce((sum, id) => sum + item(id).price, 0);
    let total = 0;
    let excluded = 0;
    let sold = 0;
    for (const id of selected) {
      if (ownedIds.has(id)) {
        excluded++;
      } else {
        const garment = item(id);
        total += garment.price;
        if (garment.sold) sold++;
      }
    }
    return {total, original: originalTotal, saved: originalTotal - total, excluded, sold};
  }

  function copySaved(look) {
    return {...look, slots: {...look.slots}, original: {...look.original}, heldIds: [...look.heldIds]};
  }

  function saveOutfit({name, slots: selection, personId, original, heldIds} = {}) {
    const choices = cleanSlots(selection);
    if (!Object.values(choices).some(Boolean)) return null;
    const saved = {
      id: uniqueId('outfit-'),
      name: cleanText(name, 64) || '내 MIX',
      slots: choices,
      original: cleanSlots(original || selection),
      personId: personKey(personId),
      heldIds: cleanHeldIds(heldIds, choices)
    };
    outfitsStore.unshift(saved);
    writeData();
    return copySaved(saved);
  }

  function deleteOutfit(id) {
    const i = outfitsStore.findIndex(o => o.id === id); if (i < 0) return false;
    outfitsStore.splice(i, 1); writeData(); return true;
  }

  function savedOutfits() {
    return outfitsStore.map(copySaved);
  }

  window.OtgalpiWardrobe = Object.freeze({slots, catalog, item, owned, toggleOwned, addOwned, outfits, pool, mix, similar, totals, saveOutfit, savedOutfits, deleteOutfit});
})();
