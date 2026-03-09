// Kakao JavaScript SDK 타입 선언
interface KakaoShareLink {
  mobileWebUrl?: string;
  webUrl?: string;
}

interface KakaoShareContent {
  title: string;
  description?: string;
  imageUrl?: string;
  link: KakaoShareLink;
}

interface KakaoShareButton {
  title: string;
  link: KakaoShareLink;
}

interface KakaoShareOptions {
  objectType: 'feed' | 'list' | 'commerce' | 'text';
  content?: KakaoShareContent;
  buttons?: KakaoShareButton[];
}

interface KakaoSDK {
  init: (key: string) => void;
  isInitialized: () => boolean;
  Share: {
    sendDefault: (options: KakaoShareOptions) => void;
  };
}

declare global {
  interface Window {
    Kakao: KakaoSDK;
  }
}

export {};
