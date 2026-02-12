import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TracksService {
  constructor(private prisma: PrismaService) {}

  // 모든 음원 조회
  async findAll(skip: number = 0, take: number = 20) {
    const tracks = await this.prisma.track.findMany({
      skip,
      take,
      include: {
        artist: true,
        album: true,
        category: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const total = await this.prisma.track.count();

    return {
      data: tracks,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 음원 상세 조회
  async findOne(id: string) {
    return this.prisma.track.findUnique({
      where: { id },
      include: {
        artist: true,
        album: true,
        category: true,
        likedBy: {
          select: { id: true },
        },
      },
    });
  }

  // 카테고리별 음원 조회
  async findByCategory(categoryId: string, skip: number = 0, take: number = 20) {
    const tracks = await this.prisma.track.findMany({
      where: { categoryId },
      skip,
      take,
      include: {
        artist: true,
        album: true,
        category: true,
      },
      orderBy: { playCount: 'desc' },
    });

    const total = await this.prisma.track.count({
      where: { categoryId },
    });

    return {
      data: tracks,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 아티스트별 음원 조회
  async findByArtist(artistId: string, skip: number = 0, take: number = 20) {
    const tracks = await this.prisma.track.findMany({
      where: { artistId },
      skip,
      take,
      include: {
        artist: true,
        album: true,
        category: true,
      },
      orderBy: { playCount: 'desc' },
    });

    const total = await this.prisma.track.count({
      where: { artistId },
    });

    return {
      data: tracks,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 음원 검색
  async search(query: string, skip: number = 0, take: number = 20) {
    const tracks = await this.prisma.track.findMany({
      where: {
        OR: [
          { title: { contains: query } },
          { artist: { name: { contains: query } } },
          { album: { title: { contains: query } } },
        ],
      },
      skip,
      take,
      include: {
        artist: true,
        album: true,
        category: true,
      },
    });

    const total = await this.prisma.track.count({
      where: {
        OR: [
          { title: { contains: query } },
          { artist: { name: { contains: query } } },
          { album: { title: { contains: query } } },
        ],
      },
    });

    return {
      data: tracks,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 인기 음원 조회
  async findTrending(skip: number = 0, take: number = 20) {
    const tracks = await this.prisma.track.findMany({
      skip,
      take,
      include: {
        artist: true,
        album: true,
        category: true,
      },
      orderBy: { playCount: 'desc' },
    });

    return tracks;
  }

  // 음원 재생 횟수 증가
  async incrementPlayCount(id: string) {
    return this.prisma.track.update({
      where: { id },
      data: { playCount: { increment: 1 } },
    });
  }

  // 음원 좋아요 추가
  async addLike(trackId: string, userId: string) {
    const track = await this.prisma.track.findUnique({
      where: { id: trackId },
      include: { likedBy: true },
    });

    if (!track) {
      throw new Error('음원을 찾을 수 없습니다.');
    }

    // 이미 좋아요한 경우
    if (track.likedBy.some((user) => user.id === userId)) {
      throw new Error('이미 좋아요한 음원입니다.');
    }

    await this.prisma.track.update({
      where: { id: trackId },
      data: {
        likeCount: { increment: 1 },
        likedBy: {
          connect: { id: userId },
        },
      },
    });

    return { message: '좋아요가 추가되었습니다.' };
  }

  // 음원 좋아요 제거
  async removeLike(trackId: string, userId: string) {
    const track = await this.prisma.track.findUnique({
      where: { id: trackId },
      include: { likedBy: true },
    });

    if (!track) {
      throw new Error('음원을 찾을 수 없습니다.');
    }

    // 좋아요하지 않은 경우
    if (!track.likedBy.some((user) => user.id === userId)) {
      throw new Error('좋아요하지 않은 음원입니다.');
    }

    await this.prisma.track.update({
      where: { id: trackId },
      data: {
        likeCount: { decrement: 1 },
        likedBy: {
          disconnect: { id: userId },
        },
      },
    });

    return { message: '좋아요가 제거되었습니다.' };
  }

  // 사용자의 좋아요 음원 조회
  async getUserLikedTracks(userId: string, skip: number = 0, take: number = 20) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        likedTracks: {
          skip,
          take,
          include: {
            artist: true,
            album: true,
            category: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error('사용자를 찾을 수 없습니다.');
    }

    const total = user.likedTracks.length;

    return {
      data: user.likedTracks,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 음원 스트리밍 (전체 음원)
  async getTrackStream(trackId: string) {
    const track = await this.prisma.track.findUnique({
      where: { id: trackId },
    });

    if (!track) {
      throw new Error('음원을 찾을 수 없습니다.');
    }

    // 실제 구현에서는 S3나 다른 스토리지에서 가져옴
    // 여기서는 스트림 객체 반환 (실제 환경에서는 S3 스트림)
    return {
      pipe: (res: any) => {
        res.json({ message: '스트리밍 시작', trackId, url: `/uploads/tracks/${trackId}.mp3` });
      }
    };
  }

  // 음원 다운로드 (인증된 사용자만)
  async downloadTrack(trackId: string, userId: string) {
    const track = await this.prisma.track.findUnique({
      where: { id: trackId },
    });

    if (!track) {
      throw new Error('음원을 찾을 수 없습니다.');
    }

    // 사용자가 구독 중이거나 구매했는지 확인
    const userSubscription = await this.prisma.subscription.findFirst({
      where: {
        userId,
        status: 'active',
        endDate: { gt: new Date() },
      },
    });

    const userPurchase = await this.prisma.purchase.findFirst({
      where: {
        userId,
        trackId,
        paymentStatus: 'completed',
      },
    });

    if (!userSubscription && !userPurchase) {
      throw new Error('이 음원에 접근할 권한이 없습니다.');
    }

    return {
      stream: {
        pipe: (res: any) => {
          res.json({ message: '다운로드 시작', trackId, url: `/uploads/tracks/${trackId}.mp3` });
        }
      },
      filename: `${track.title}.mp3`,
      size: 5000000,
    };
  }

  // 음원 프리뷰 (30초)
  async getTrackPreview(trackId: string) {
    const track = await this.prisma.track.findUnique({
      where: { id: trackId },
    });

    if (!track) {
      throw new Error('음원을 찾을 수 없습니다.');
    }

    // 프리뷰 반환 (실제 환경에서는 S3에서 30초 프리뷰 가져옴)
    return {
      pipe: (res: any) => {
        res.json({ message: '프리뷰 시작 (30초)', trackId, url: `/uploads/previews/${trackId}-preview.mp3` });
      }
    };
  }
}
