import { PartialType } from '@nestjs/mapped-types';
import { CreateServisDto } from './create-servis.dto';

export class UpdateServisDto extends PartialType(CreateServisDto) {}
