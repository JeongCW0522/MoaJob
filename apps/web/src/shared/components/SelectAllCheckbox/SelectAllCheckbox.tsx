import { Checkbox } from '@/shared/components/Checkbox/Checkbox';

interface SelectAllCheckboxProps {
  // 지금 목록에 보이는 항목. 보이지 않는 항목의 선택은 그대로 둔다.
  ids: number[];
  selectedIds: number[];
  onSelectedIdsChange: (selectedIds: number[]) => void;
}

export const SelectAllCheckbox = ({
  ids,
  selectedIds,
  onSelectedIdsChange,
}: SelectAllCheckboxProps) => {
  const otherIds = selectedIds.filter((id) => !ids.includes(id));

  return (
    <Checkbox
      checked={ids.length > 0 && ids.every((id) => selectedIds.includes(id))}
      disabled={ids.length === 0}
      onChange={(event) =>
        onSelectedIdsChange(event.target.checked ? [...otherIds, ...ids] : otherIds)
      }
      // 아래 질문 상자(테두리 1px + 안쪽 여백 12px)의 체크박스와 왼쪽을 맞춘다.
      className='shrink-0 gap-2 self-start py-1 pl-[13px]'
    >
      전체 선택
    </Checkbox>
  );
};
