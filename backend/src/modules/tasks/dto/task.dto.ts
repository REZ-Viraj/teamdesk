import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskPriority, TaskStatus } from '@prisma/client';

export class TaskUserDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  fullName!: string;
}

export class TaskProjectDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;
}

export class TaskDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  title!: string;

  @ApiPropertyOptional({ nullable: true })
  description!: string | null;

  @ApiProperty({ enum: TaskStatus })
  status!: TaskStatus;

  @ApiProperty({ enum: TaskPriority })
  priority!: TaskPriority;

  @ApiPropertyOptional({
    example: '2026-12-31',
    nullable: true,
    description: 'Due date in YYYY-MM-DD format',
  })
  dueDate!: string | null;

  @ApiPropertyOptional({ type: TaskUserDto, nullable: true })
  assignee!: TaskUserDto | null;

  @ApiProperty({ type: TaskUserDto })
  createdBy!: TaskUserDto;

  @ApiProperty({ type: TaskProjectDto })
  project!: TaskProjectDto;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;
}
