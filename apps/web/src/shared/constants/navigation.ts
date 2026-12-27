import { FileText, LayoutDashboard, MessageCircleQuestion, User } from 'lucide-react';

export const NAVIGATION = [
  { label: '공고 관리', href: '/jobs', icon: LayoutDashboard },
  { label: '자기소개서', href: '/cover-letters', icon: FileText },
  { label: '면접 질문', href: '/questions', icon: MessageCircleQuestion },
  { label: '마이페이지', href: '/mypage', icon: User },
];

// 공고 상세(/jobs/...)도 공고 관리 메뉴에 속한다.
export const getIsActivePath = (pathname: string, href: string) => pathname.startsWith(href);
