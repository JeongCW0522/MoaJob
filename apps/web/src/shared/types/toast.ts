export type ToastType = 'Success' | 'Error' | 'Info' | 'Warning';

export type ToastItem = {
  id: number;
  type: ToastType;
  message: string;
  action?: { label: string; onClick: () => void };
  // 액션을 누르지 않고 시간이 지나 사라질 때만 부른다.
  onExpire?: () => void;
};
