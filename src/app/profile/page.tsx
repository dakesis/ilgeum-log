'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, ChevronLeft, Check, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface KakaoUser {
  id: string;
  nickname: string;
  avatarUrl: string;
}

function readKakaoUser(): KakaoUser | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/kakao_user=([^;]+)/);
  if (!match) return null;
  const raw = match[1];
  try { return JSON.parse(decodeURIComponent(raw)); } catch { /* 다음 */ }
  try { return JSON.parse(raw); } catch { return null; }
}

export default function ProfilePage() {
  const router = useRouter();
  const [kakaoUser, setKakaoUser] = useState<KakaoUser | null>(null);
  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [joinedAt, setJoinedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const user = readKakaoUser();
    if (!user) { router.replace('/'); return; }
    setKakaoUser(user);

    fetch('/api/profile', { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (data.profile) {
          setNickname(data.profile.nickname ?? user.nickname);
          setBio(data.profile.bio ?? '');
          setJoinedAt(data.profile.created_at ?? null);
        }
      })
      .catch(() => {
        setNickname(user.nickname);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleSave = async () => {
    if (!nickname.trim()) { setErrorMsg('닉네임을 입력해주세요'); setStatus('error'); return; }
    if (nickname.trim().length < 2) { setErrorMsg('닉네임은 2자 이상이어야 해요'); setStatus('error'); return; }
    if (nickname.trim().length > 20) { setErrorMsg('닉네임은 20자 이하로 입력해주세요'); setStatus('error'); return; }

    setSaving(true);
    setStatus('idle');
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ nickname: nickname.trim(), bio: bio.trim() }),
      });
      if (res.ok) {
        setStatus('success');
        setTimeout(() => setStatus('idle'), 3000);
      } else {
        const d = await res.json();
        setErrorMsg(d.error ?? '저장에 실패했어요');
        setStatus('error');
      }
    } catch {
      setErrorMsg('네트워크 오류가 발생했어요');
      setStatus('error');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (iso: string | null) => {
    if (!iso) return '알 수 없음';
    return new Date(iso).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      {/* 헤더 */}
      <div className="flex items-center gap-3 mb-8">
        <Link href="/my-log" className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-bold text-gray-900">나의 프로필</h1>
      </div>

      {/* 아바타 */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative mb-3">
          {kakaoUser?.avatarUrl ? (
            <img
              src={kakaoUser.avatarUrl}
              alt={kakaoUser.nickname}
              className="w-24 h-24 rounded-full object-cover border-2 border-gray-100 shadow-sm"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-3xl font-bold text-gray-500 border-2 border-gray-100 shadow-sm">
              {nickname[0] ?? '?'}
            </div>
          )}
          <div className="absolute bottom-0 right-0 w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center border-2 border-white">
            <Camera className="w-3.5 h-3.5 text-white" />
          </div>
        </div>
        <p className="text-xs text-gray-400">프로필 사진은 카카오 계정 사진이 사용돼요</p>
      </div>

      {/* 프로필 정보 편집 */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-4">
        <h2 className="text-sm font-bold text-gray-700 mb-4">기본 정보</h2>

        <div className="space-y-5">
          {/* 닉네임 */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">닉네임 <span className="text-red-400">*</span></label>
            <input
              type="text"
              value={nickname}
              onChange={e => { setNickname(e.target.value); setStatus('idle'); }}
              maxLength={20}
              placeholder="닉네임을 입력해주세요"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-400 transition-colors"
            />
            <p className="text-right text-xs text-gray-300 mt-1">{nickname.length}/20</p>
          </div>

          {/* 한 줄 소개 */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">한 줄 소개</label>
            <textarea
              value={bio}
              onChange={e => { setBio(e.target.value); setStatus('idle'); }}
              maxLength={100}
              rows={3}
              placeholder="나를 한 줄로 소개해보세요 (선택)"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-400 transition-colors resize-none"
            />
            <p className="text-right text-xs text-gray-300 mt-1">{bio.length}/100</p>
          </div>
        </div>
      </div>

      {/* 계정 정보 */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
        <h2 className="text-sm font-bold text-gray-700 mb-4">계정 정보</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <span className="text-xs text-gray-400">연동 계정</span>
            <div className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 18 17" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                <path fillRule="evenodd" clipRule="evenodd" d="M9 0C4.029 0 0 2.988 0 6.675c0 2.387 1.537 4.477 3.864 5.677L2.893 16.38l4.733-3.159c.44.063.896.1 1.374.1 4.971 0 9-2.988 9-6.646C18 2.988 13.971 0 9 0z" fill="#3C1E1E"/>
              </svg>
              <span className="text-xs font-medium text-gray-700">카카오</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <span className="text-xs text-gray-400">카카오 ID</span>
            <span className="text-xs font-mono text-gray-600">{kakaoUser?.id}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-xs text-gray-400">가입일</span>
            <span className="text-xs text-gray-600">{formatDate(joinedAt)}</span>
          </div>
        </div>
      </div>

      {/* 저장 피드백 */}
      {status === 'error' && (
        <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600 mb-4">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {errorMsg}
        </div>
      )}
      {status === 'success' && (
        <div className="flex items-center gap-2 px-4 py-3 bg-green-50 border border-green-100 rounded-xl text-sm text-green-600 mb-4">
          <Check className="w-4 h-4 shrink-0" />
          프로필이 저장됐어요!
        </div>
      )}

      {/* 저장 버튼 */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-3.5 bg-gray-900 text-white text-sm font-bold rounded-2xl hover:bg-gray-800 transition-colors disabled:opacity-50"
      >
        {saving ? '저장 중...' : '저장하기'}
      </button>
    </div>
  );
}
