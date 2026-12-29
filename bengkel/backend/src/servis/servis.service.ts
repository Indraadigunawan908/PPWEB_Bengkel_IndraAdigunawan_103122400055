import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServisDto } from './dto/create-servis.dto';
import { UpdateServisDto } from './dto/update-servis.dto';

@Injectable()
export class ServisService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateServisDto) {
    return this.prisma.servis.create({
      data: { ...dto, tanggalMasuk: new Date(dto.tanggalMasuk) },
    });
  }

  findAll(status?: string) {
    return this.prisma.servis.findMany({
      where: status ? { status: { equals: status, mode: 'insensitive' } } : undefined,
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const servis = await this.prisma.servis.findUnique({ where: { id } });
    if (!servis) throw new NotFoundException(`Servis #${id} tidak ditemukan`);
    return servis;
  }

  async update(id: number, dto: UpdateServisDto) {
    await this.findOne(id);
    const data: any = { ...dto };
    if (dto.tanggalMasuk) data.tanggalMasuk = new Date(dto.tanggalMasuk);
    return this.prisma.servis.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.servis.delete({ where: { id } });
    return { message: `Servis #${id} berhasil dihapus` };
  }

  // Endpoint lanjutan: statistik (count, aggregate, groupBy)
  async statistik() {
    const [total, perStatus, pendapatan, belumDibayar] = await Promise.all([
      this.prisma.servis.count(),
      this.prisma.servis.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.servis.aggregate({ where: { sudahDibayar: true }, _sum: { biaya: true } }),
      this.prisma.servis.count({ where: { sudahDibayar: false } }),
    ]);
    return {
      totalServis: total,
      belumDibayar,
      totalPendapatan: pendapatan._sum.biaya ?? 0,
      perStatus: perStatus.map((s) => ({ status: s.status, jumlah: s._count._all })),
    };
  }
}
