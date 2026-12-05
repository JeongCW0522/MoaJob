import { LayoutDashboard, MessageCircleQuestion, User } from 'lucide-react';

export const NAVIGATION = [
  { label: '공고 관리', href: '/', icon: LayoutDashboard },
  { label: '면접 질문', href: '/questions', icon: MessageCircleQuestion },
  { label: '마이페이지', href: '/mypage', icon: User },
];

export const getIsActivePath = (pathname: string, href: string) => {
  // 공고 상세(/jobs/...)도 공고 관리 메뉴에 속한다.
  return href === '/' ? pathname === '/' || pathname.startsWith('/jobs') : pathname.startsWith(href);
};
