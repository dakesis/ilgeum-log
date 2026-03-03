import { Book, Post, User, Comment } from '@/types';

export const mockUsers: User[] = [
  {
    id: 'u1',
    nickname: '책갈피',
    avatarUrl: 'https://api.dicebear.com/7.x/thumbs/svg?seed=bookmarker',
    bio: '읽는 것이 곧 사는 것',
    totalBooks: 48,
    badges: [
      { type: '1st', bookId: 'b1', bookTitle: '채식주의자', bookCover: 'https://picsum.photos/seed/book1/200/280', earnedAt: '2025-01-10' },
      { type: '1st', bookId: 'b3', bookTitle: '아몬드', bookCover: 'https://picsum.photos/seed/book3/200/280', earnedAt: '2025-02-03' },
      { type: 'early', bookId: 'b2', bookTitle: '82년생 김지영', bookCover: 'https://picsum.photos/seed/book2/200/280', earnedAt: '2025-01-22' },
    ],
  },
  {
    id: 'u2',
    nickname: '밤독서',
    avatarUrl: 'https://api.dicebear.com/7.x/thumbs/svg?seed=nightreader',
    bio: '밤마다 한 챕터씩',
    totalBooks: 32,
    badges: [
      { type: '1st', bookId: 'b2', bookTitle: '82년생 김지영', bookCover: 'https://picsum.photos/seed/book2/200/280', earnedAt: '2025-01-15' },
    ],
  },
  {
    id: 'u3',
    nickname: '페이지터너',
    avatarUrl: 'https://api.dicebear.com/7.x/thumbs/svg?seed=pageturner',
    bio: '완독이 목표',
    totalBooks: 17,
    badges: [],
  },
  {
    id: 'u4',
    nickname: '서재지기',
    avatarUrl: 'https://api.dicebear.com/7.x/thumbs/svg?seed=librarian',
    bio: '책 추천은 저한테 물어보세요',
    totalBooks: 124,
    badges: [
      { type: '1st', bookId: 'b4', bookTitle: '파친코', bookCover: 'https://picsum.photos/seed/book4/200/280', earnedAt: '2024-12-01' },
      { type: '1st', bookId: 'b5', bookTitle: '클라라와 태양', bookCover: 'https://picsum.photos/seed/book5/200/280', earnedAt: '2025-01-05' },
    ],
  },
];

export const mockBooks: Book[] = [
  {
    id: 'b1', isbn: '9788936434120', title: '채식주의자', author: '한강', publisher: '창비',
    publishedAt: '2007-10-30', coverUrl: 'https://picsum.photos/seed/book1/200/280',
    genre: '소설', postCount: 234, avgRating: 4.3, readerCount: 198, logCount: 234, talkCount: 87,
  },
  {
    id: 'b2', isbn: '9788934972464', title: '82년생 김지영', author: '조남주', publisher: '민음사',
    publishedAt: '2016-10-14', coverUrl: 'https://picsum.photos/seed/book2/200/280',
    genre: '소설', postCount: 412, avgRating: 4.1, readerCount: 375, logCount: 412, talkCount: 143,
  },
  {
    id: 'b3', isbn: '9788954651370', title: '아몬드', author: '손원평', publisher: '창비',
    publishedAt: '2017-03-31', coverUrl: 'https://picsum.photos/seed/book3/200/280',
    genre: '소설', postCount: 189, avgRating: 4.5, readerCount: 162, logCount: 189, talkCount: 62,
  },
  {
    id: 'b4', isbn: '9791191043556', title: '파친코', author: '이민진', publisher: '인플루엔셜',
    publishedAt: '2022-01-20', coverUrl: 'https://picsum.photos/seed/book4/200/280',
    genre: '소설', postCount: 98, avgRating: 4.7, readerCount: 87, logCount: 98, talkCount: 41,
  },
  {
    id: 'b5', isbn: '9788937473418', title: '클라라와 태양', author: '가즈오 이시구로', publisher: '민음사',
    publishedAt: '2021-06-25', coverUrl: 'https://picsum.photos/seed/book5/200/280',
    genre: '소설', postCount: 67, avgRating: 4.2, readerCount: 61, logCount: 67, talkCount: 28,
  },
  {
    id: 'b6', isbn: '9788936434021', title: '소년이 온다', author: '한강', publisher: '창비',
    publishedAt: '2014-05-19', coverUrl: 'https://picsum.photos/seed/book6/200/280',
    genre: '소설', postCount: 143, avgRating: 4.6, readerCount: 128, logCount: 143, talkCount: 59,
  },
  {
    id: 'b7', isbn: '9788901270937', title: '트렌드 코리아 2026', author: '김난도', publisher: '미래의창',
    publishedAt: '2025-10-01', coverUrl: 'https://picsum.photos/seed/book7/200/280',
    genre: '경제경영', postCount: 311, avgRating: 3.8, readerCount: 289, logCount: 311, talkCount: 94,
  },
  {
    id: 'b8', isbn: '9788982818684', title: '어떻게 살 것인가', author: '유시민', publisher: '생각의길',
    publishedAt: '2013-08-05', coverUrl: 'https://picsum.photos/seed/book8/200/280',
    genre: '인문', postCount: 176, avgRating: 4.0, readerCount: 159, logCount: 176, talkCount: 71,
  },
];

export const mockPosts: Post[] = [
  {
    id: 'p1', author: mockUsers[0], book: mockBooks[0], rating: 4.5, logType: 'long',
    summary: '한강의 문장은 살처럼 파고든다. 폭력과 침묵 사이에서.',
    content: `채식주의자를 처음 읽은 건 3년 전이었다. 그때는 그냥 '이상한 소설'이라고 생각했는데, 지금 다시 읽으니 모든 페이지가 다르게 보인다.\n\n영혜의 선택은 단순한 채식이 아니다. 그것은 인간의 폭력성에 대한 거부이자, 자신이 식물이 되고 싶다는 열망이다.\n\n노벨문학상 수상 이후 다시 읽는 이 소설은 더욱 빛난다.`,
    tags: ['한강', '노벨문학상', '한국문학'], badge: '1st', readStatus: '읽음',
    isSpoiler: false, likes: 247, commentCount: 38, createdAt: '2025-01-10T09:23:00Z',
  },
  {
    id: 'p2', author: mockUsers[1], book: mockBooks[1], rating: 4.0, logType: 'short',
    summary: '평범한 이야기처럼 읽히는데 끝나고 나면 가슴이 먹먹하다.',
    content: '평범한 이야기처럼 읽히는데 끝나고 나면 가슴이 먹먹하다.',
    tags: ['82년생김지영', '조남주'], badge: '1st', readStatus: '읽음',
    isSpoiler: false, likes: 312, commentCount: 67, createdAt: '2025-01-15T14:10:00Z',
  },
  {
    id: 'p3', author: mockUsers[2], book: mockBooks[2], rating: 5.0, logType: 'short',
    summary: '감정을 모르는 소년이 가르쳐준 감정의 의미.',
    content: '감정을 모르는 소년이 가르쳐준 감정의 의미. 역설적으로 이 소설을 읽는 독자는 윤재 덕분에 감정을 더 크게 느끼게 된다.',
    tags: ['아몬드', '손원평'], badge: 'early', readStatus: '읽음',
    isSpoiler: false, likes: 189, commentCount: 29, createdAt: '2025-02-03T18:45:00Z',
  },
  {
    id: 'p4', author: mockUsers[3], book: mockBooks[3], rating: 4.5, logType: 'long',
    summary: '재일 조선인 4대의 서사시. 역사의 무게가 페이지마다.',
    content: `파친코는 단순한 가족 소설이 아니다. 일제강점기부터 현대까지, 재일 조선인 4대의 이야기를 통해 정체성, 차별, 생존이라는 주제를 파고든다.\n\n이민진 작가가 영어로 썼다는 사실이 놀랍다.`,
    tags: ['파친코', '이민진'], badge: '1st', readStatus: '읽음',
    isSpoiler: false, likes: 423, commentCount: 54, createdAt: '2024-12-01T10:00:00Z',
  },
  {
    id: 'p5', author: mockUsers[0], book: mockBooks[4], rating: 4.0, logType: 'short',
    summary: 'AI의 눈으로 본 인간의 사랑. 클라라의 시선이 아름답다.',
    content: 'AI의 눈으로 본 인간의 사랑. 클라라의 시선이 아름답다.',
    tags: ['클라라와태양', 'SF'], badge: 'early', readStatus: '읽음',
    isSpoiler: false, likes: 134, commentCount: 21, createdAt: '2025-01-20T11:30:00Z',
  },
  {
    id: 'p6', author: mockUsers[2], book: mockBooks[5], rating: 5.0, logType: 'long',
    summary: '5.18을 이렇게 써낼 수 있다니. 눈물 없이 못 읽는 책.',
    content: `소년이 온다를 읽으며 여러 번 멈췄다. 1980년 5월 광주의 이야기는 교과서에서 배웠지만, 한강의 소설로 읽으면 그게 '역사'가 아니라 '사람'으로 느껴진다.`,
    tags: ['소년이온다', '한강'], badge: 'reader', readStatus: '읽음',
    isSpoiler: false, likes: 289, commentCount: 45, createdAt: '2025-01-28T16:20:00Z',
  },
  {
    id: 'p7', author: mockUsers[1], book: mockBooks[0], rating: 4.0, logType: 'short',
    summary: '노벨상 이후 다시 읽으니 모든 문장이 다르게 보였다.',
    content: '노벨상 이후 다시 읽으니 모든 문장이 다르게 보였다. 처음엔 넘겼던 장면들이 이제는 심장을 찌른다.',
    tags: ['채식주의자', '재독'], badge: 'early', readStatus: '읽음',
    isSpoiler: false, likes: 97, commentCount: 12, createdAt: '2025-01-12T20:00:00Z',
  },
];

export const mockComments: Comment[] = [
  {
    id: 'c1', postId: null, bookId: 'b1', author: mockUsers[1],
    content: '저도 노벨상 수상 후 다시 읽었는데 처음과 완전히 다르게 느껴졌어요.',
    readStatus: '읽음', isSpoiler: false, likes: 24, createdAt: '2025-01-10T10:00:00Z',
    replies: [
      {
        id: 'c1-1', postId: null, bookId: 'b1', author: mockUsers[0],
        content: '맞아요! 2부는 읽을 때마다 새로운 것들이 보이는 것 같아요.',
        readStatus: '읽음', isSpoiler: false, likes: 8, createdAt: '2025-01-10T10:30:00Z',
      },
    ],
  },
  {
    id: 'c2', postId: null, bookId: 'b1', author: mockUsers[3],
    content: '아직 못 읽었는데 이 책 대화 보고 바로 주문했습니다!',
    readStatus: '읽고 싶음', isSpoiler: false, likes: 12, createdAt: '2025-01-11T09:00:00Z',
  },
  {
    id: 'c3', postId: null, bookId: 'b1', author: mockUsers[2],
    content: '스포일러 포함한 이야기인데... 결말이 너무 충격적이었어요.',
    readStatus: '읽음', isSpoiler: true, likes: 5, createdAt: '2025-01-12T14:00:00Z',
  },
];

export const GENRES = ['전체', '소설', '에세이', '시', '인문', '자기계발', '과학', '경제경영', '만화', '어린이'] as const;
export type Genre = typeof GENRES[number];

export const hotTopicBooks = mockBooks.slice(0, 3);
export const hotSwipeBooks = [...mockBooks].sort((a, b) => b.logCount - a.logCount).slice(0, 6);

export const currentUser: User = mockUsers[0];

// Legacy exports (used by old Sidebar component)
export const trendingTags = ['한강', '노벨문학상', '한국문학', '성장소설', '페미니즘', 'SF', '역사소설', '추리소설', '에세이', '자기계발'];
export const trendingBooks = mockBooks.slice(0, 4);

export const myLogDates: Record<string, string[]> = {
  '2026-03-01': ['p1'], '2026-03-05': ['p5'],
  '2026-03-10': ['p2', 'p3'], '2026-03-15': ['p6'],
  '2026-03-22': ['p4'], '2026-03-28': ['p7'],
};

// 책 사이드바 데이터 (독서 현황 N명, 담아간 문장, 분위기 태그, 같이 읽힌 책)
export const bookSidebarData: Record<string, {
  readCount: number;
  readingCount: number;
  wantCount: number;
  savedQuotes: string[];
  moodTags: string[];
  coReadBookIds: string[];
}> = {
  'b1': {
    readCount: 198, readingCount: 43, wantCount: 67,
    savedQuotes: [
      '한강의 문장은 살처럼 파고든다. 폭력과 침묵 사이에서.',
      '영혜의 선택은 단순한 채식이 아니다.',
      '노벨문학상 수상 이후 다시 읽는 이 소설은 더욱 빛난다.',
    ],
    moodTags: ['묵직한', '섬세한', '충격적인', '시적인', '어두운', '페미니즘'],
    coReadBookIds: ['b6', 'b2', 'b3'],
  },
  'b2': {
    readCount: 375, readingCount: 89, wantCount: 142,
    savedQuotes: [
      '평범한 이야기처럼 읽히는데 끝나고 나면 가슴이 먹먹하다.',
      '평범함이 결국 폭력이었다는 걸 알게 됐다.',
    ],
    moodTags: ['공감되는', '먹먹한', '사회적', '현실적', '페미니즘'],
    coReadBookIds: ['b1', 'b3', 'b6'],
  },
  'b3': {
    readCount: 162, readingCount: 28, wantCount: 55,
    savedQuotes: [
      '감정을 모르는 소년이 가르쳐준 감정의 의미.',
      '감정 없는 소년에게서 감정을 배웠다.',
    ],
    moodTags: ['따뜻한', '성장', '감동적인', '청소년', '희망적인'],
    coReadBookIds: ['b1', 'b4', 'b5'],
  },
  'b4': {
    readCount: 87, readingCount: 21, wantCount: 44,
    savedQuotes: [
      '역사의 무게를 온몸으로 버텼다.',
      '재일 조선인 4대의 서사시. 역사의 무게가 페이지마다.',
    ],
    moodTags: ['묵직한', '역사적', '서사적', '감동적인', '긴 여운'],
    coReadBookIds: ['b2', 'b6', 'b1'],
  },
  'b5': {
    readCount: 61, readingCount: 18, wantCount: 39,
    savedQuotes: [
      'AI의 눈으로 본 인간의 사랑. 클라라의 시선이 아름답다.',
    ],
    moodTags: ['SF', '철학적', '잔잔한', '미래적', '감성적'],
    coReadBookIds: ['b4', 'b3', 'b8'],
  },
  'b6': {
    readCount: 128, readingCount: 31, wantCount: 72,
    savedQuotes: [
      '5.18을 이렇게 써낼 수 있다니. 눈물 없이 못 읽는 책.',
      '그날의 기억은 끝나지 않았다.',
    ],
    moodTags: ['슬픈', '역사적', '묵직한', '충격적인', '한국문학'],
    coReadBookIds: ['b1', 'b4', 'b2'],
  },
  'b7': {
    readCount: 289, readingCount: 67, wantCount: 98,
    savedQuotes: [
      '2026년을 읽는 가장 빠른 방법.',
    ],
    moodTags: ['정보적', '트렌드', '실용적', '비즈니스'],
    coReadBookIds: ['b8', 'b5', 'b3'],
  },
  'b8': {
    readCount: 159, readingCount: 44, wantCount: 61,
    savedQuotes: [
      '꼭 한번 읽어볼 만한 책이다.',
    ],
    moodTags: ['철학적', '인문학', '성찰적', '고전'],
    coReadBookIds: ['b7', 'b5', 'b4'],
  },
};
