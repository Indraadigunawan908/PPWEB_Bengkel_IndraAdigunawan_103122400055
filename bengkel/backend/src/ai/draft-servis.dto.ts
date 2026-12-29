import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class DraftServisDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(10, { message: 'Teks minimal 10 karakter' })
  @MaxLength(500, { message: 'Teks maksimal 500 karakter' })
  teks: string;
}
