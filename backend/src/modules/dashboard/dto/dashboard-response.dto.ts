
import { ApiProperty } from '@nestjs/swagger';
import { TaskPriority, TaskStatus } from '@prisma/client';

export class DashboardUserDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'Mike Johnson' })
  fullName!: string;
}

export class DashboardProjectDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'Website Redesign' })
  name!: string;
}

export class DashboardTaskDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'Design homepage' })
  title!: string;

  @ApiProperty({ example: 'Create the homepage design', nullable: true })
  description!: string | null;

  @ApiProperty({ enum: TaskStatus, example: TaskStatus.TODO })
  status!: TaskStatus;

  @ApiProperty({ enum: TaskPriority, example: TaskPriority.HIGH })
  priority!: TaskPriority;

  @ApiProperty({ example: '2026-12-20', nullable: true })
  dueDate!: string | null;

  @ApiProperty({ type: DashboardProjectDto })
  project!: DashboardProjectDto;

  @ApiProperty({ type: DashboardUserDto, nullable: true })
  assignee!: DashboardUserDto | null;

  @ApiProperty({ type: DashboardUserDto })
  createdBy!: DashboardUserDto;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: string;
}

export class DashboardTotalsDto {
  @ApiProperty({ example: 3 })
  projects!: number;

  @ApiProperty({ example: 12 })
  tasks!: number;

  @ApiProperty({ example: 8 })
  openTasks!: number;

  @ApiProperty({ example: 4 })
  assignedToMe!: number;
}

export class DashboardTasksByStatusDto {
  @ApiProperty({ example: 3 })
  TODO!: number;

  @ApiProperty({ example: 2 })
  IN_PROGRESS!: number;

  @ApiProperty({ example: 1 })
  IN_REVIEW!: number;

  @ApiProperty({ example: 6 })
  DONE!: number;
}

export class DashboardResponseDto {
  @ApiProperty({ type: DashboardTotalsDto })
  totals!: DashboardTotalsDto;

  @ApiProperty({ type: DashboardTasksByStatusDto })
  tasksByStatus!: DashboardTasksByStatusDto;

  @ApiProperty({ type: [DashboardTaskDto] })
  recentTasks!: DashboardTaskDto[];
}
