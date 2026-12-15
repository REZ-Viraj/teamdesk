import 'reflect-metadata';

import {
    createPaginatedResponse,
    getPaginationOptions,
} from './paginate';
import { PaginationQueryDto } from './pagination-query.dto';

describe('Pagination helpers', () => {
    describe('getPaginationOptions', () => {
        it('should calculate skip and take correctly', () => {
            const query = new PaginationQueryDto();
            query.page = 3;
            query.limit = 10;

            expect(getPaginationOptions(query)).toEqual({
                skip: 20,
                take: 10,
            });
        });

        it('should return skip 0 for the first page', () => {
            const query = new PaginationQueryDto();

            expect(getPaginationOptions(query)).toEqual({
                skip: 0,
                take: 10,
            });
        });
    });

    describe('createPaginatedResponse', () => {
        it('should return data and pagination metadata', () => {
            const query = new PaginationQueryDto();
            query.page = 2;
            query.limit = 10;

            const data = [{ id: '1' }, { id: '2' }];

            expect(createPaginatedResponse(data, 25, query)).toEqual({
                data,
                meta: {
                    page: 2,
                    limit: 10,
                    total: 25,
                    totalPages: 3,
                },
            });
        });

        it('should return zero totalPages when there is no data', () => {
            const query = new PaginationQueryDto();

            expect(createPaginatedResponse([], 0, query)).toEqual({
                data: [],
                meta: {
                    page: 1,
                    limit: 10,
                    total: 0,
                    totalPages: 0,
                },
            });
        });
    });
});
