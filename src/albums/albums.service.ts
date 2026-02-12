import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AlbumsService {
  constructor(private prisma: PrismaService) {}

  // 모든 앨범 조회
  async findAll(skip: number = 0, take: number = 20) {
    const albums = await this.prisma.album.findMany({
      skip,
      take,
      include: {
        artist: true,
        category: true,
        tracks: true,
      },
      orderBy: { releaseDate: 'desc' },
    });

    const total = await this.prisma.album.count();

    return {
      data: albums,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 앨범 상세 조회
  async findOne(id: string) {
    return this.prisma.album.findUnique({
      where: { id },
      include: {
        artist: true,
        category: true,
        tracks: {
          include: {
            artist: true,
          },
        },
        likedBy: {
          select: { id: true },
        },
      },
    });
  }

  // 아티스트별 앨범 조회
  async findByArtist(artistId: string, skip: number = 0, take: number = 20) {
    const albums = await this.prisma.album.findMany({
      where: { artistId },
      skip,
      take,
      include: {
        artist: true,
        category: true,
        tracks: true,
      },
      orderBy: { releaseDate: 'desc' },
    });

    const total = await this.prisma.album.count({
      where: { artistId },
    });

    return {
      data: albums,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 카테고리별 앨범 조회
  async findByCategory(categoryId: string, skip: number = 0, take: number = 20) {
    const albums = await this.prisma.album.findMany({
      where: { categoryId },
      skip,
      take,
      include: {
        artist: true,
        category: true,
        tracks: true,
      },
      orderBy: { releaseDate: 'desc' },
    });

    const total = await this.prisma.album.count({
      where: { categoryId },
    });

    return {
      data: albums,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 앨범 검색
  async search(query: string, skip: number = 0, take: number = 20) {
    const albums = await this.prisma.album.findMany({
      where: {
        OR: [
          { title: { contains: query } },
          { artist: { name: { contains: query } } },
        ],
      },
      skip,
      take,
      include: {
        artist: true,
        category: true,
        tracks: true,
      },
    });

    const total = await this.prisma.album.count({
      where: {
        OR: [
          { title: { contains: query } },
          { artist: { name: { contains: query } } },
        ],
      },
    });

    return {
      data: albums,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 신작 앨범 조회
  async findNewReleases(take: number = 10) {
    return this.prisma.album.findMany({
      take,
      include: {
        artist: true,
        category: true,
        tracks: true,
      },
      orderBy: { releaseDate: 'desc' },
    });
  }

  // 앨범 좋아요 추가
  async addLike(albumId: string, userId: string) {
    const album = await this.prisma.album.findUnique({
      where: { id: albumId },
      include: { likedBy: true },
    });

    if (!album) {
      throw new Error('앨범을 찾을 수 없습니다.');
    }

    if (album.likedBy.some((user) => user.id === userId)) {
      throw new Error('이미 좋아요한 앨범입니다.');
    }

    await this.prisma.album.update({
      where: { id: albumId },
      data: {
        likedBy: {
          connect: { id: userId },
        },
      },
    });

    return { message: '좋아요가 추가되었습니다.' };
  }

  // 앨범 좋아요 제거
  async removeLike(albumId: string, userId: string) {
    const album = await this.prisma.album.findUnique({
      where: { id: albumId },
      include: { likedBy: true },
    });

    if (!album) {
      throw new Error('앨범을 찾을 수 없습니다.');
    }

    if (!album.likedBy.some((user) => user.id === userId)) {
      throw new Error('좋아요하지 않은 앨범입니다.');
    }

    await this.prisma.album.update({
      where: { id: albumId },
      data: {
        likedBy: {
          disconnect: { id: userId },
        },
      },
    });

    return { message: '좋아요가 제거되었습니다.' };
  }

  // 사용자의 좋아요 앨범 조회
  async getUserLikedAlbums(userId: string, skip: number = 0, take: number = 20) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        likedAlbums: {
          skip,
          take,
          include: {
            artist: true,
            category: true,
            tracks: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error('사용자를 찾을 수 없습니다.');
    }

    const total = user.likedAlbums.length;

    return {
      data: user.likedAlbums,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }
}
