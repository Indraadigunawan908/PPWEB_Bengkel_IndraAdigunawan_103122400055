-- CreateTable
CREATE TABLE "Servis" (
    "id" SERIAL NOT NULL,
    "namaPelanggan" TEXT NOT NULL,
    "platNomor" TEXT NOT NULL,
    "jenisKendaraan" TEXT NOT NULL DEFAULT 'motor',
    "keluhan" TEXT NOT NULL,
    "biaya" INTEGER NOT NULL DEFAULT 0,
    "tanggalMasuk" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'antri',
    "sudahDibayar" BOOLEAN NOT NULL DEFAULT false,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Servis_pkey" PRIMARY KEY ("id")
);
