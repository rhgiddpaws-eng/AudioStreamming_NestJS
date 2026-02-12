import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ArtistsService {
  constructor(private prisma: PrismaService) {}

  // 모든 아티스트 조회
  async findAll(skip: number = 0, take: number = 20) {
    const artists = await this.prisma.artist.findMany({
      skip,
      take,
      orderBy: { followerCount: 'desc' },
    });

    const total = await this.prisma.artist.count();

    return {
      data: artists,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 아티스트 상세 조회
  async findOne(id: string) {
    return this.prisma.artist.findUnique({
      where: { id },
      include: {
        tracks: {
          include: {
            album: true,
            category: true,
          },
        },
        albums: {
          include: {
            category: true,
          },
        },
      },
    });
  }

  // 아티스트 검색
  async search(query: string, skip: number = 0, take: number = 20) {
    const artists = await this.prisma.artist.findMany({
      where: {
        name: { contains: query },
      },
      skip,
      take,
      orderBy: { followerCount: 'desc' },
    });

    const total = await this.prisma.artist.count({
      where: {
        name: { contains: query },
      },
    });

    return {
      data: artists,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 인기 아티스트 조회
  async findTrending(take: number = 10) {
    return this.prisma.artist.findMany({
      take,
      orderBy: { followerCount: 'desc' },
    });
  }

  // 아티스트 팔로우
  async follow(artistId: string, userId: string) {
    const artist = await this.prisma.artist.findUnique({
      where: { id: artistId },
    });

    if (!artist) {
      throw new Error('아티스트를 찾을 수 없습니다.');
    }

    // 팔로워 수 증가 (실제로는 User-Artist 관계 테이블이 필요)
    // 현재는 간단히 구현
    await this.prisma.artist.update({
      where: { id: artistId },
      data: { followerCount: { increment: 1 } },
    });

    return { message: '아티스트를 팔로우했습니다.' };
  }

  // 아티스트 언팔로우
  async unfollow(artistId: string, userId: string) {
    const artist = await this.prisma.artist.findUnique({
      where: { id: artistId },
    });

    if (!artist) {
      throw new Error('아티스트를 찾을 수 없습니다.');
    }

    await this.prisma.artist.update({
      where: { id: artistId },
      data: { followerCount: { decrement: 1 } },
    });

    return { message: '아티스트를 언팔로우했습니다.' };
  }
}
