export type BadgeType = '1st' | 'early' | 'reader';
export type ReadStatus = '읽는 중' | '다 읽음' | '여러번 읽음';
export type LogType = 'short' | 'long';
export type PostType = 'posting' | 'memo';
export type Genre = '전체' | '소설' | '에세이' | '시' | '인문' | '자기계발' | '과학' | '경제경영' | '만화' | '어린이';

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  publishedAt: string;
  coverUrl: string;
  genre: string;
  postCount: number;
  avgRating: number;
  readerCount: number;
  logCount: number;
  talkCount: number;
}

export interface Badge {
  type: BadgeType;
  bookId: string;
  bookTitle: string;
  bookCover: string;
  earnedAt: string;
}

export interface User {
  id: string;
  nickname: string;
  avatarUrl: string;
  bio: string;
  totalBooks: number;
  badges: Badge[];
}

export interface Comment {
  id: string;
  postId: string | null;
  bookId: string;
  author: User;
  content: string;
  readStatus: ReadStatus;
  isSpoiler: boolean;
  likes: number;
  createdAt: string;
  replies?: Comment[];
}

export interface Post {
  id: string;
  author: User;
  book: Book;
  postType: PostType;    // 'posting' | 'memo'
  isPublic: boolean;     // 광장 공개 여부
  title?: string;        // 포스팅만: 제목 (선택)
  rating: number;        // 포스팅만: 별점 (메모는 0)
  logType: LogType;
  summary: string;
  content: string;
  tags: string[];
  badge?: BadgeType;
  readStatus: ReadStatus;
  isSpoiler: boolean;
  likes: number;
  commentCount: number;
  createdAt: string;
}

// 내서재용 책 상태 타입
export interface ShelfBook {
  book: Book;
  readStatus: ReadStatus;
  memo?: string;        // 개인 메모
  addedAt: string;
}
