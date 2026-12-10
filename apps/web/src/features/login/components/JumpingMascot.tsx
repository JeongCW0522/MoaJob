import { MascotHappyIcon, MascotLoadingIcon } from '@/assets';

// 높이 뛰기, 기울기, 눌림은 기준점과 박자가 서로 달라 요소를 나눠 움직인다. 동작 줄이기를 켜면 기다리는 얼굴로 멈춰 있는다.
export const JumpingMascot = () => {
  return (
    <div aria-hidden='true' className='relative h-51 w-45'>
      <div className='absolute bottom-1 left-10.5 h-3 w-24 rounded-[50%] bg-primary-200 motion-safe:animate-mascot-shadow' />
      <div className='absolute inset-x-0 top-11.5 h-37.5 motion-safe:animate-mascot-jump'>
        <div className='size-full motion-safe:animate-mascot-tilt'>
          <div className='relative size-full origin-bottom motion-safe:animate-mascot-squash'>
            <MascotLoadingIcon className='absolute top-0 left-0 motion-safe:animate-mascot-wait' />
            <MascotHappyIcon className='absolute top-0 left-0 opacity-0 motion-safe:animate-mascot-smile' />
          </div>
        </div>
      </div>
    </div>
  );
};
