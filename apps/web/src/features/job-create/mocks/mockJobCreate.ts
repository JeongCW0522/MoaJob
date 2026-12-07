import type { CreateJobRequest, JobPreview } from '@/features/job-create/types/jobCreate';

// TODO(mock): 공고 크롤링·추가 API가 생기면 features/job-create/api 에서 axios 로 부르고 이 파일을 지운다.
const addedJobs = [
  {
    id: 1,
    url: 'https://www.wanted.co.kr/wd/100000',
    company: '토스',
    position: 'Frontend Developer (Web Platform)',
  },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const getSource = (hostname: string) => {
  if (hostname.endsWith('wanted.co.kr')) return '원티드';
  if (hostname.endsWith('saramin.co.kr')) return '사람인';
  if (hostname.endsWith('jobkorea.co.kr')) return '잡코리아';
  if (hostname.endsWith('linkareer.com')) return '링커리어';
  return '자사 홈페이지';
};

// 원티드 링크는 크롤링 성공, 당근 링크는 상시 채용, 그 밖의 링크는 크롤링 실패로 돌려준다.
export const getMockJobPreview = async (url: string): Promise<JobPreview> => {
  await wait(1500);
  const duplicate = addedJobs.find((job) => job.url === url);
  if (duplicate) {
    return { result: 'duplicate', jobId: duplicate.id, company: duplicate.company, position: duplicate.position };
  }

  const { hostname } = new URL(url);
  if (hostname.endsWith('wanted.co.kr')) {
    return {
      result: 'success',
      job: {
        company: '토스',
        position: 'Frontend Developer (Web Platform)',
        source: '원티드',
        employmentType: '정규직',
        dueDate: '2026-12-06',
      },
    };
  }
  if (hostname.endsWith('daangn.com')) {
    return {
      result: 'success',
      job: {
        company: '당근',
        position: 'Frontend Engineer',
        source: '자사 홈페이지',
        employmentType: '정규직',
        dueDate: null,
      },
    };
  }
  return { result: 'failed', source: getSource(hostname) };
};

export const createMockJob = async (request: CreateJobRequest) => {
  await wait(800);
  addedJobs.push({ id: addedJobs.length + 1, ...request });
};
