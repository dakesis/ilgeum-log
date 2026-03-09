export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          nickname: string;
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          nickname: string;
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          nickname?: string;
          avatar_url?: string | null;
          bio?: string | null;
          updated_at?: string;
        };
      };
      books: {
        Row: {
          isbn: string;
          title: string;
          author: string;
          publisher: string | null;
          published_at: string | null;
          cover_url: string | null;
          description: string | null;
          created_at: string;
        };
        Insert: {
          isbn: string;
          title: string;
          author: string;
          publisher?: string | null;
          published_at?: string | null;
          cover_url?: string | null;
          description?: string | null;
        };
        Update: {
          title?: string;
          author?: string;
          publisher?: string | null;
          published_at?: string | null;
          cover_url?: string | null;
          description?: string | null;
        };
      };
      posts: {
        Row: {
          id: string;
          user_id: string;
          book_isbn: string;
          post_type: 'posting' | 'memo';
          content: string;
          title: string | null;
          rating: number | null;
          read_status: '읽는 중' | '다 읽음' | '여러번 읽음';
          tags: string[];
          is_spoiler: boolean;
          is_public: boolean;
          is_first_reader: boolean;
          like_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          book_isbn: string;
          post_type: 'posting' | 'memo';
          content: string;
          title?: string | null;
          rating?: number | null;
          read_status?: '읽는 중' | '다 읽음' | '여러번 읽음';
          tags?: string[];
          is_spoiler?: boolean;
          is_public?: boolean;
          is_first_reader?: boolean;
          like_count?: number;
        };
        Update: {
          content?: string;
          title?: string | null;
          rating?: number | null;
          read_status?: '읽는 중' | '다 읽음' | '여러번 읽음';
          tags?: string[];
          is_spoiler?: boolean;
          is_public?: boolean;
          updated_at?: string;
        };
      };
      shelf_books: {
        Row: {
          id: string;
          user_id: string;
          isbn: string;
          read_status: '읽는 중' | '다 읽음' | '여러번 읽음';
          memo: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          isbn: string;
          read_status?: '읽는 중' | '다 읽음' | '여러번 읽음';
          memo?: string | null;
        };
        Update: {
          read_status?: '읽는 중' | '다 읽음' | '여러번 읽음';
          memo?: string | null;
          updated_at?: string;
        };
      };
      discussions: {
        Row: {
          id: string;
          user_id: string;
          isbn: string;
          parent_id: string | null;
          content: string;
          is_spoiler: boolean;
          read_status: '읽는 중' | '다 읽음' | '여러번 읽음' | null;
          like_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          isbn: string;
          parent_id?: string | null;
          content: string;
          is_spoiler?: boolean;
          read_status?: '읽는 중' | '다 읽음' | '여러번 읽음' | null;
          like_count?: number;
        };
        Update: {
          content?: string;
          is_spoiler?: boolean;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
