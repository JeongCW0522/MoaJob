export type ToastType = 'Success' | 'Error' | 'Info' | 'Warning';

export type ToastItem = {
  id: number;
  type: ToastType;
  message: string;
  action?: { label: string; onClick: () => void };
};
