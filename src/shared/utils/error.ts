import { isAxiosError } from 'axios';

// 서버가 준 에러 메시지를 쓰고, 없으면(네트워크 오류 등) 화면의 기본 문구를 쓴다.
export const getServerMessage = (error: Error, fallback: string) =>
  (isAxiosError<{ message?: string }>(error) && error.response?.data?.message) || fallback;
