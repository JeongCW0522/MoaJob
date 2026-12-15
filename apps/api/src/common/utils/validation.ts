import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client.js';

export const invalid = (label: string) =>
  new BadRequestException({ code: 'VALIDATION_ERROR', message: `${label} 확인해주세요` });

export const notFound = (label: string) =>
  new NotFoundException({ code: 'NOT_FOUND', message: `${label} 찾을 수 없어요` });

/** Prisma 에러 코드 확인. P2002 는 unique 위반, P2025 는 바꿀 행이 없음이다. */
export const isPrismaError = (error: unknown, code: string) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

export const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== '';

// 13월처럼 읽지 못하는 날짜와 2월 30일처럼 다른 날로 넘어가는 날짜를 모두 거른다.
export const isDate = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value);

// 숫자가 아닌 id 도 없는 데이터와 같이 404 로 답하도록 0 으로 바꾼다.
export const toId = (id: string) => (/^\d{1,9}$/.test(id) ? Number(id) : 0);

export const isId = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) > 0 && Number(value) < 1e9;

/** 겹치지 않는 id 목록. 비어 있어도 된다. */
export const isIds = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every(isId) && new Set(value).size === value.length;
