import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  // 모든 카테고리 조회
  async findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
  }

  // 카테고리 상세 조회
  async findOne(id: string) {
    return this.prisma.category.findUnique({
      where: { id },
      include: {
        tracks: {
          include: {
            artist: true,
            album: true,
          },
        },
        albums: {
          include: {
            artist: true,
          },
        },
      },
    });
  }

  // 카테고리별 음원 수 조회
  async getCategoryStats() {
    const categories = await this.prisma.category.findMany();

    const stats = await Promise.all(
      categories.map(async (category) => {
        const trackCount = await this.prisma.track.count({
          where: { categoryId: category.id },
        });

        const albumCount = await this.prisma.album.count({
          where: { categoryId: category.id },
        });

        return {
          ...category,
          trackCount,
          albumCount,
        };
      }),
    );

    return stats;
  }
}
