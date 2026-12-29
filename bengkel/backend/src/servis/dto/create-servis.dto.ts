import { IsBoolean, IsDateString, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateServisDto {
  @IsString() @IsNotEmpty()
  namaPelanggan: string;

  @IsString() @IsNotEmpty()
  platNomor: string;

  @IsIn(['motor', 'mobil'])
  jenisKendaraan: string;

  @IsString() @IsNotEmpty()
  keluhan: string;

  @IsInt() @Min(0)
  biaya: number;

  @IsDateString()
  tanggalMasuk: string;

  @IsIn(['antri', 'dikerjakan', 'selesai'])
  status: string;

  @IsBoolean()
  sudahDibayar: boolean;

  @IsOptional() @IsString()
  catatan?: string;
}
