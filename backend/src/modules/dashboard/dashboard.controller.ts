
import { Controller, Get } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../common/types/auth-user.type';

import { DashboardService } from './dashboard.service';
import { DashboardResponseDto } from './dto/dashboard-response.dto';

@ApiTags('Dashboard')
@ApiCookieAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
  ) {}

  // GET /api/v1/dashboard
  @Get()
  @ApiOperation({ summary: 'Get dashboard summary' })
  @ApiOkResponse({
    description: 'Dashboard summary',
    type: DashboardResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  getDashboard(
    @CurrentUser() user: AuthUser,
  ): Promise<DashboardResponseDto> {
    return this.dashboardService.getDashboard(user);
  }
}
