'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@/shared/components/Button/Button';
import { Modal } from '@/shared/components/Modal/Modal';
import { ModalFooter } from '@/shared/components/Modal/ModalFooter';
import type { Policy } from '@/shared/types/policy';

interface PolicyModalProps {
  policy?: Policy;
  onClose: () => void;
}

// Figma 마이페이지 > 서비스 이용약관. 개인정보 처리방침도 같은 모달로 보여 준다.
export const PolicyModal = ({ policy, onClose }: PolicyModalProps) => {
  return (
    <Modal
      open={!!policy}
      onOpenChange={(open) => !open && onClose()}
      title={policy?.title ?? ''}
      description={policy && `시행일 ${policy.effectiveDate}`}
      className='w-160'
    >
      {policy && (
        <>
          <div className='flex min-h-0 flex-col px-6 pt-4 pb-6 max-lg:px-4'>
            <div className='flex h-120 min-h-0 flex-col gap-4 overflow-y-auto pr-2 max-lg:h-140.5'>
              {policy.clauses.map((clause) => (
                <section key={clause.title} className='flex flex-col gap-1.5'>
                  <h3 className='typo-body-medium text-neutral-default'>{clause.title}</h3>
                  <p className='typo-caption-regular whitespace-pre-line text-neutral-700'>
                    {clause.content}
                  </p>
                </section>
              ))}
            </div>
          </div>
          <ModalFooter>
            <Dialog.Close asChild>
              <Button>확인</Button>
            </Dialog.Close>
          </ModalFooter>
        </>
      )}
    </Modal>
  );
};
