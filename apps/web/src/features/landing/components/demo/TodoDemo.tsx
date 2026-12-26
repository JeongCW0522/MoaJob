import { TodoPanel } from '@/features/dash/components/todo/TodoPanel';
import { DEMO_TODOS } from '@/features/landing/mocks/demo';
import { NotificationItem } from '@/shared/components/Notification/NotificationItem';

export const TodoDemo = () => {
  return (
    <div inert className='flex gap-5 max-lg:flex-col lg:shrink-0 lg:items-start'>
      <div className='scroll-reveal lg:w-74'>
        <TodoPanel todos={DEMO_TODOS} />
      </div>
      <div className='scroll-reveal flex flex-col gap-3 lg:w-75 lg:pt-10'>
        <NotificationItem
          read={false}
          message='[바다소프트] 프론트엔드 개발자 공고 마감이 하루 남았어요'
          time='방금 전'
          className='rounded-2xl shadow-sm'
        />
        <NotificationItem
          read
          message='[여행노트] 주니어 개발자 공고가 마감되었어요'
          time='1일 전'
          className='rounded-2xl shadow-sm max-lg:hidden'
        />
      </div>
    </div>
  );
};
