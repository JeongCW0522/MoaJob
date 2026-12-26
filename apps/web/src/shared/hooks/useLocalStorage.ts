export const ACCESS_TOKEN_KEY = 'accessToken';
const POLICY_AGREED_KEY = 'policyAgreed';

// 리프레시 토큰은 HttpOnly 쿠키라 웹이 다루지 않는다(docs/api/README.md 토큰 보관).
export const useLocalStorage = () => {
  const getAccessToken = () => localStorage.getItem(ACCESS_TOKEN_KEY);

  const updateAccessToken = (accessToken: string) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  };

  const deleteAccessToken = () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  };

  // shortcut: 동의 여부가 이 브라우저에만 남는다. 동의 기록을 보관해야 하면 서버(User)에 저장한다.
  const getIsPolicyAgreed = () => localStorage.getItem(POLICY_AGREED_KEY) === 'true';

  const updatePolicyAgreed = () => {
    localStorage.setItem(POLICY_AGREED_KEY, 'true');
  };

  const deletePolicyAgreed = () => {
    localStorage.removeItem(POLICY_AGREED_KEY);
  };

  return {
    getAccessToken,
    updateAccessToken,
    deleteAccessToken,
    getIsPolicyAgreed,
    updatePolicyAgreed,
    deletePolicyAgreed,
  };
};
