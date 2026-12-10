import { LogOut } from 'lucide-react';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { useLogout } from '@/shared/hooks/useLogout';

interface LogoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Figma 마이페이지 > 로그아웃 확인. 헤더 프로필 메뉴와 마이페이지가 같이 쓴다.
export const LogoutModal = ({ open, onOpenChange }: LogoutModalProps) => {
  const { mutate: logout, isPending } = useLogout();

  return (
    <ConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      icon={<LogOut aria-hidden='true' />}
      title='로그아웃할까요?'
      description='다시 로그인하면 저장된 공고와 질문을 그대로 볼 수 있어요.'
      confirmLabel='로그아웃'
      isPending={isPending}
      onConfirm={() => logout()}
    />
  );
};
