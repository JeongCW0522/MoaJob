import { SessionExpiredModal } from '@/shared/components/Modal/SessionExpiredModal';

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      {children}
      <SessionExpiredModal />
    </>
  );
};

export default layout;
