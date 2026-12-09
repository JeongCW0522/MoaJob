const ACCESS_TOKEN_KEY = 'accessToken';

// 리프레시 토큰은 HttpOnly 쿠키라 웹이 다루지 않는다(docs/api/README.md 토큰 보관).
export const useLocalStorage = () => {
  const getAccessToken = () => localStorage.getItem(ACCESS_TOKEN_KEY);

  const updateAccessToken = (accessToken: string) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  };

  const deleteAccessToken = () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  };

  return { getAccessToken, updateAccessToken, deleteAccessToken };
};
