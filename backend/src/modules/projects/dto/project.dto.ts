import { ApiProperty } from '@nestjs/swagger';
import { ProjectStatus } from '@prisma/client';

export class ProjectCreatorDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'Mike Johnson' })
  fullName!: string;
}

export class ProjectDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'Website Redesign' })
  name!: string;

  @ApiProperty({
    example: 'Redesign the company website',
    nullable: true,
  })
  description!: string | null;

  @ApiProperty({ enum: ProjectStatus, example: ProjectStatus.ACTIVE })
  status!: ProjectStatus;

  @ApiProperty({ example: 12 })
  taskCount!: number;

  @ApiProperty({ type: ProjectCreatorDto })
  createdBy!: ProjectCreatorDto;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: string;
}
