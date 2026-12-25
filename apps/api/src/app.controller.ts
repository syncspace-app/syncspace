import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';

const healthResponseSchema = z.object({
  status: z.literal('ok'),
});

type HealthResponse = z.infer<typeof healthResponseSchema>;

@ApiTags('Health')
@Controller()
export class AppController {
  @Get('health')
  @ApiOperation({ summary: 'Check whether the API process is running' })
  @ApiOkResponse({
    description: 'The API process is up.',
    standardSchema: healthResponseSchema,
  })
  getHealth(): HealthResponse {
    return { status: 'ok' };
  }
}
