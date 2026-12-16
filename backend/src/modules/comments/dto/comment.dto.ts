import { ApiProperty } from '@nestjs/swagger';

export class CommentAuthorDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-4789-8123-123456789abc' })
  id: string;

  @ApiProperty({ example: 'John Doe' })
  fullName: string;
}

export class CommentDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-4789-8123-123456789abc' })
  id: string;

  @ApiProperty({ example: 'b2c3d4e5-f6a7-4890-9234-234567890bcd' })
  taskId: string;

  @ApiProperty({ example: 'Please review this task.' })
  body: string;

  @ApiProperty({ type: CommentAuthorDto })
  author: CommentAuthorDto;

  @ApiProperty({ example: '2026-12-16T10:30:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2026-12-16T10:30:00.000Z' })
  updatedAt: string;
}
