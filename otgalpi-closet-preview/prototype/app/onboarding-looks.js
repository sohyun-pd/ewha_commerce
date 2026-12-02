/* 온보딩 "룩 위젯" 내용. 여기만 고치면 화면의 글자와 사진이 바뀐다.
   - gender: 'f'(여성) · 'm'(남성). 온보딩에서 고른 성별에 맞는 룩만 보인다('상관없어요'는 모두 보인다).
   - id는 app.js의 추구미 id(clean · senior · office · minimal · vintage)와 같아야 한다. 같은 id는 성별이 달라도 같은 추구미다.
   - 사진은 [가운데 x, 가운데 y, 확대] 로 자른다. x·y는 사진 전체에서 0~1, 확대는 칸 너비의 배수(1.5 = 150%).
     정사각형 사진은 ratio: 1, 9:16 사진은 ratio: 1.7684를 같이 쓴다(없으면 3:4 사진으로 본다).
   - 큰 사진·Favorites는 아이폰 6s 셀카/룩북 느낌(assets/daily)이다.
   - song은 'Now playing' 칸에 나오는 룩에 어울리는 노래다(앨범 커버는 Favorites 사진을 쓴다).
   - 스티커(sticker)는 이모지 한 개(emoji)다. */
window.OTG_LOOKS = [
  {
    id: 'clean', gender: 'f', persona: 'Yuna', title: 'Clean Girl',
    photo: {src: 'assets/daily/clean.jpg', focus: [0.5, 0.5, 1.0], ratio: 1.7708},
    note: {to: 'For', who: 'you', body: '화이트 티 한 장이면 충분해요. 군더더기 없이 단정하게, 오늘도 가볍게.'},
    song: {title: 'Good Days', artist: 'SZA', year: 2020},
    sticker: {emoji: '👜', label: 'Little', value: 'canvas tote'},
    fav: {src: 'assets/daily/fav-f-clean.jpg', focus: [0.5, 0.5, 1.05], ratio: 1.25, label: 'Favorites'}
  },
  {
    id: 'senior', gender: 'f', persona: 'Mina', title: 'Eclectic Grandpa',
    photo: {src: 'assets/daily/f-senior.jpg', focus: [0.5, 0.5, 1.0], ratio: 1.7708},
    note: {to: 'For', who: 'you', body: '할아버지 옷장에서 꺼낸 니트와 코듀로이. 낡은 게 아니라 오래 멋있는 거예요.'},
    song: {title: 'Dreams', artist: 'Fleetwood Mac', year: 1977},
    sticker: {emoji: '🥾', label: 'Little', value: 'boots'},
    fav: {src: 'assets/daily/fav-f-senior.jpg', focus: [0.5, 0.5, 1.05], ratio: 1.25, label: 'Favorites'}
  },
  {
    id: 'office', gender: 'f', persona: 'Hana', title: 'Office Core',
    photo: {src: 'assets/daily/office.jpg', focus: [0.5, 0.5, 1.0], ratio: 1.7708},
    note: {to: 'For', who: 'you', body: '9시부터 6시까지 단정하게. 블레이저 하나로 하루가 정리돼요.'},
    song: {title: 'Espresso', artist: 'Sabrina Carpenter', year: 2024},
    sticker: {emoji: '👞', label: 'Little', value: 'loafers'},
    fav: {src: 'assets/daily/fav-f-office.jpg', focus: [0.5, 0.5, 1.05], ratio: 1.25, label: 'Favorites'}
  },
  {
    id: 'minimal', gender: 'f', persona: 'Sora', title: 'Demure',
    photo: {src: 'assets/daily/minimal.jpg', focus: [0.5, 0.5, 1.0], ratio: 1.7708},
    note: {to: 'For', who: 'you', body: '조용하지만 분명한 사람. 톤을 맞추고 덜어내면 오히려 더 눈에 띄어요.'},
    song: {title: 'Sailor Song', artist: 'Gigi Perez', year: 2024},
    sticker: {emoji: '🎀', label: 'Little', value: 'ribbon'},
    fav: {src: 'assets/daily/fav-f-minimal.jpg', focus: [0.5, 0.5, 1.05], ratio: 1.25, label: 'Favorites'}
  },
  {
    id: 'vintage', gender: 'f', persona: 'Min', title: 'Granola Core',
    photo: {src: 'assets/daily/vintage.jpg', focus: [0.5, 0.5, 1.0], ratio: 1.7708},
    note: {to: 'For', who: 'you', body: '자연 속에서도 편한 옷. 걷기 좋은 신발과 포근한 후디면 어디든 가요.'},
    song: {title: 'Riptide', artist: 'Vance Joy', year: 2013},
    sticker: {emoji: '👟', label: 'Little', value: 'sneakers'},
    fav: {src: 'assets/daily/fav-f-vintage.jpg', focus: [0.5, 0.5, 1.05], ratio: 1.25, label: 'Favorites'}
  },
  {
    id: 'clean', gender: 'm', persona: 'Jihu', title: 'Clean Boy',
    photo: {src: 'assets/daily/m-clean.jpg', focus: [0.5, 0.5, 1.0], ratio: 1.7708},
    note: {to: 'For', who: 'you', body: '흰 티에 청바지면 끝. 깨끗하고 편안하게, 꾸민 듯 안 꾸민 듯.'},
    song: {title: 'Sunday Best', artist: 'Surfaces', year: 2019},
    sticker: {emoji: '👕', label: 'Little', value: 'white tee'},
    fav: {src: 'assets/daily/fav-m-clean.jpg', focus: [0.5, 0.5, 1.05], ratio: 1.25, label: 'Favorites'}
  },
  {
    id: 'senior', gender: 'm', persona: 'Jun', title: 'Eclectic Grandpa',
    photo: {src: 'assets/daily/m-senior.jpg', focus: [0.5, 0.5, 1.0], ratio: 1.7708},
    note: {to: 'For', who: 'you', body: '할아버지 옷장에서 꺼낸 니트와 코듀로이. 낡은 게 아니라 오래 멋있는 거예요.'},
    song: {title: 'Pink + White', artist: 'Frank Ocean', year: 2016},
    sticker: {emoji: '🥾', label: 'Little', value: 'boots'},
    fav: {src: 'assets/daily/fav-m-senior.jpg', focus: [0.5, 0.5, 1.05], ratio: 1.25, label: 'Favorites'}
  },
  {
    id: 'office', gender: 'm', persona: 'Hyun', title: 'Office Core',
    photo: {src: 'assets/daily/m-office.jpg', focus: [0.5, 0.5, 1.0], ratio: 1.7708},
    note: {to: 'For', who: 'you', body: '출근길엔 블레이저 하나. 단정한데 힘 주지 않은 느낌이면 충분해요.'},
    song: {title: 'Redbone', artist: 'Childish Gambino', year: 2016},
    sticker: {emoji: '👞', label: 'Little', value: 'loafers'},
    fav: {src: 'assets/daily/fav-m-office.jpg', focus: [0.5, 0.5, 1.05], ratio: 1.25, label: 'Favorites'}
  },
  {
    id: 'minimal', gender: 'm', persona: 'Ro', title: 'Demure',
    photo: {src: 'assets/daily/m-minimal.jpg', focus: [0.5, 0.5, 1.0], ratio: 1.7708},
    note: {to: 'For', who: 'you', body: '조용한 베이지 톤에 니트 한 장. 덜어낼수록 분위기가 남아요.'},
    song: {title: 'Slow Dancing in the Dark', artist: 'Joji', year: 2018},
    sticker: {emoji: '☕', label: 'Little', value: 'coffee'},
    fav: {src: 'assets/daily/fav-m-minimal.jpg', focus: [0.5, 0.5, 1.05], ratio: 1.25, label: 'Favorites'}
  },
  {
    id: 'vintage', gender: 'm', persona: 'Dan', title: 'Granola Core',
    photo: {src: 'assets/daily/m-vintage.jpg', focus: [0.5, 0.5, 1.0], ratio: 1.7708},
    note: {to: 'For', who: 'you', body: '주말엔 플리스에 비니. 걷다가 물 한 모금이면 기분이 좋아져요.'},
    song: {title: 'Home', artist: 'Edward Sharpe & The Magnetic Zeros', year: 2009},
    sticker: {emoji: '🎒', label: 'Little', value: 'backpack'},
    fav: {src: 'assets/daily/fav-m-vintage.jpg', focus: [0.5, 0.5, 1.05], ratio: 1.25, label: 'Favorites'}
  }
];
