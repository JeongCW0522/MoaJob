import { useRef, useState, type ChangeEvent } from 'react';

const SAVE_DELAY = 800;

interface AutoSaveFieldOptions {
  value: string;
  // 비우면 저장하지 않고, 칸을 벗어날 때 저장된 값으로 되돌린다.
  isRequired?: boolean;
  onSave: (value: string) => void;
}

// 입력을 멈추거나 칸을 벗어나면 저장한다. 저장에 실패해도 입력한 글은 화면에 남긴다.
export const useAutoSaveField = ({ value, isRequired = false, onSave }: AutoSaveFieldOptions) => {
  const [draft, setDraft] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const save = (next: string) => {
    const saved = isRequired ? next.trim() : next;
    if (saved !== value && (saved || !isRequired)) onSave(saved);
  };

  // 입력 직후 화면을 떠나도 저장되도록 언마운트 때 타이머를 지우지 않는다.
  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = event.target.value;
    setDraft(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save(next), SAVE_DELAY);
  };

  const handleBlur = () => {
    clearTimeout(timer.current);
    if (draft === undefined) return;
    save(draft);
    if (isRequired && !draft.trim()) setDraft(undefined);
  };

  return { value: draft ?? value, onChange: handleChange, onBlur: handleBlur };
};
