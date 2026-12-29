import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AuthGuard } from '../auth/auth.guard';
import { AiService } from './ai.service';
import { DraftServisDto } from './draft-servis.dto';

@Controller('ai')
@UseGuards(AuthGuard, ThrottlerGuard)
export class AiController {
  constructor(private ai: AiService) {}

  // Hanya mengembalikan draf, TIDAK menyimpan apa pun ke database
  @Post('draft-servis')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  draft(@Body() dto: DraftServisDto) {
    return this.ai.draftServis(dto.teks);
  }
}
