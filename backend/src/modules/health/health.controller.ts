
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @Public()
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
