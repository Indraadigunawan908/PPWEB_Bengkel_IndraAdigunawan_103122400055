import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { ServisService } from './servis.service';
import { CreateServisDto } from './dto/create-servis.dto';
import { UpdateServisDto } from './dto/update-servis.dto';

@UseGuards(AuthGuard)
@Controller('servis')
export class ServisController {
  constructor(private readonly servisService: ServisService) {}

  @Post()
  create(@Body() dto: CreateServisDto) {
    return this.servisService.create(dto);
  }

  @Get()
  findAll(@Query('status') status?: string) {
    return this.servisService.findAll(status);
  }

  // Harus di atas ':id' supaya "statistik" tidak dianggap id
  @Get('statistik')
  statistik() {
    return this.servisService.statistik();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.servisService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateServisDto) {
    return this.servisService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.servisService.remove(id);
  }
}
