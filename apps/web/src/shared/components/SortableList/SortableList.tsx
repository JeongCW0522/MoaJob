'use client';

import { useId, type ReactNode } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type Modifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

// dnd-kit 의 기본 화면 낭독기 안내는 영어라 한국어로 바꾼다.
const getScreenReaderInstructions = (itemLabel: string) => ({
  draggable: `스페이스바로 ${itemLabel} 들고 방향키로 옮긴 뒤 스페이스바로 내려놓아요.`,
});
const getAnnouncements = (itemLabel: string): Announcements => ({
  onDragStart: () => `${itemLabel} 들었어요.`,
  onDragOver: () => `${itemLabel} 옮기고 있어요.`,
  onDragEnd: ({ over }) =>
    over ? `${itemLabel} 내려놓았어요.` : `${itemLabel} 제자리에 두었어요.`,
  onDragCancel: () => '옮기기를 취소했어요.',
});

// 끄는 항목이 목록 밖으로 나가면 페이지가 계속 늘어나므로 목록의 위아래 끝에서 멈춘다.
export const restrictToList: Modifier = ({ transform, draggingNodeRect, containerNodeRect }) => {
  if (!draggingNodeRect || !containerNodeRect) return transform;
  const minX = containerNodeRect.left - draggingNodeRect.left;
  const maxX = containerNodeRect.right - draggingNodeRect.right;
  const minY = containerNodeRect.top - draggingNodeRect.top;
  const maxY = containerNodeRect.bottom - draggingNodeRect.bottom;
  return {
    ...transform,
    x: Math.min(Math.max(transform.x, minX), maxX),
    y: Math.min(Math.max(transform.y, minY), maxY),
  };
};

interface SortableListProps {
  // 화면 낭독기가 읽는 항목 이름
  itemLabel?: '질문을' | '문항을' | '공고를' | '카테고리를';
  // 여러 열로 놓인 카드 목록
  isGrid?: boolean;
  // 끌 수 있는 항목의 id. 항목은 useSortable 로 같은 id 를 쓴다.
  ids: number[];
  onReorder: (activeId: number, overId: number) => void;
  className?: string;
  children: ReactNode;
}

// 손잡이를 끌거나 키보드로 순서를 바꾸는 목록
export const SortableList = ({
  itemLabel = '질문을',
  isGrid = false,
  ids,
  onReorder,
  className,
  children,
}: SortableListProps) => {
  // 서버와 브라우저의 접근성 id 가 달라 생기는 hydration 경고를 막는다.
  const dndId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onReorder(Number(active.id), Number(over.id));
  };

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToList]}
      accessibility={{
        screenReaderInstructions: getScreenReaderInstructions(itemLabel),
        announcements: getAnnouncements(itemLabel),
      }}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={ids}
        strategy={isGrid ? rectSortingStrategy : verticalListSortingStrategy}
      >
        <ul className={className}>{children}</ul>
      </SortableContext>
    </DndContext>
  );
};
