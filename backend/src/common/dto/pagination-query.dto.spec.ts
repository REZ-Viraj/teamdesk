
import 'reflect-metadata';

import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  PaginationQueryDto,
} from './pagination-query.dto';

describe('PaginationQueryDto', () => {
  it('should use default page and limit', () => {
    const query = plainToInstance(PaginationQueryDto, {});

    expect(query.page).toBe(DEFAULT_PAGE);
    expect(query.limit).toBe(DEFAULT_PAGE_SIZE);
  });

  it('should transform string values into numbers', () => {
    const query = plainToInstance(PaginationQueryDto, {
      page: '2',
      limit: '20',
    });

    expect(query.page).toBe(2);
    expect(query.limit).toBe(20);
  });

  it('should accept valid pagination values', async () => {
    const query = plainToInstance(PaginationQueryDto, {
      page: '2',
      limit: '20',
    });

    const errors = await validate(query);

    expect(errors).toHaveLength(0);
  });

  it('should reject page values below 1', async () => {
    const query = plainToInstance(PaginationQueryDto, {
      page: '0',
    });

    const errors = await validate(query);

    expect(errors.some((error) => error.property === 'page')).toBe(true);
  });

  it('should reject limit values below 1', async () => {
    const query = plainToInstance(PaginationQueryDto, {
      limit: '0',
    });

    const errors = await validate(query);

    expect(errors.some((error) => error.property === 'limit')).toBe(true);
  });

  it('should reject limit values above the maximum', async () => {
    const query = plainToInstance(PaginationQueryDto, {
      limit: String(MAX_PAGE_SIZE + 1),
    });

    const errors = await validate(query);

    expect(errors.some((error) => error.property === 'limit')).toBe(true);
  });
});
