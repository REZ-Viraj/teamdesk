import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class CurrentUserOrganizationDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Acme Technologies' })
  name!: string;
}

export class CurrentUserDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'anagha@example.com' })
  email!: string;

  @ApiProperty({ example: 'Anagha Vichare' })
  fullName!: string;

  @ApiProperty({ type: CurrentUserOrganizationDto })
  organization!: CurrentUserOrganizationDto;

  @ApiProperty({ enum: Role, example: Role.ADMIN })
  role!: Role;
}
