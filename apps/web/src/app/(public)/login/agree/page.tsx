import { redirect } from 'next/navigation';
import { PolicyAgreeContainer } from '@/features/login/components/PolicyAgreeContainer';

// 어떤 소셜 로그인으로 이어갈지 요청 때 정해지므로, 요청 시점에 한 번에 그린다.
export const instant = false;

const PolicyAgreePage = async ({ searchParams }: PageProps<'/login/agree'>) => {
  const { provider } = await searchParams;
  if (provider !== 'Kakao' && provider !== 'Google') redirect('/login');

  return <PolicyAgreeContainer provider={provider} />;
};

export default PolicyAgreePage;
