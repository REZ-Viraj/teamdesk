import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOkResponse({
    description: 'Health check successful',
    schema: {
      example: {
        status: 'ok',
      },
    },
  })
  checkHealth(): { status: string } {
    return { status: 'ok' };
  }
}
