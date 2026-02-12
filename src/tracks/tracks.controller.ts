import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  UseGuards,
  Request,
  BadRequestException,
  Response,
} from '@nestjs/common';
import { Response as ExpressResponse } from 'express';
import { TracksService } from './tracks.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('tracks')
export class TracksController {
  constructor(private tracksService: TracksService) {}

  // 모든 음원 조회
  @Get()
  async findAll(
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.tracksService.findAll(parseInt(skip), parseInt(take));
  }

  // 음원 상세 조회
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const track = await this.tracksService.findOne(id);
    if (!track) {
      throw new BadRequestException('음원을 찾을 수 없습니다.');
    }
    return track;
  }

  // 카테고리별 음원 조회
  @Get('category/:categoryId')
  async findByCategory(
    @Param('categoryId') categoryId: string,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.tracksService.findByCategory(categoryId, parseInt(skip), parseInt(take));
  }

  // 아티스트별 음원 조회
  @Get('artist/:artistId')
  async findByArtist(
    @Param('artistId') artistId: string,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.tracksService.findByArtist(artistId, parseInt(skip), parseInt(take));
  }

  // 음원 검색
  @Get('search/:query')
  async search(
    @Param('query') query: string,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    if (!query || query.length < 2) {
      throw new BadRequestException('검색어는 최소 2글자 이상이어야 합니다.');
    }
    return this.tracksService.search(query, parseInt(skip), parseInt(take));
  }

  // 인기 음원 조회
  @Get('trending/all')
  async findTrending(
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.tracksService.findTrending(parseInt(skip), parseInt(take));
  }

  // 음원 재생 (재생 횟수 증가)
  @Post(':id/play')
  async play(@Param('id') id: string) {
    const track = await this.tracksService.findOne(id);
    if (!track) {
      throw new BadRequestException('음원을 찾을 수 없습니다.');
    }
    await this.tracksService.incrementPlayCount(id);
    return { message: '재생이 기록되었습니다.' };
  }

  // 음원 좋아요 추가
  @Post(':id/like')
  @UseGuards(JwtGuard)
  async addLike(@Param('id') id: string, @Request() req) {
    try {
      return await this.tracksService.addLike(id, req.user.userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 음원 좋아요 제거
  @Delete(':id/like')
  @UseGuards(JwtGuard)
  async removeLike(@Param('id') id: string, @Request() req) {
    try {
      return await this.tracksService.removeLike(id, req.user.userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 사용자의 좋아요 음원 조회
  @Get('user/liked/all')
  @UseGuards(JwtGuard)
  async getUserLikedTracks(
    @Request() req,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.tracksService.getUserLikedTracks(req.user.userId, parseInt(skip), parseInt(take));
  }

  // 음원 스트리밍
  @Get(':id/stream')
  async streamTrack(
    @Param('id') id: string,
    @Response() res: ExpressResponse,
  ) {
    try {
      const stream = await this.tracksService.getTrackStream(id);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      stream.pipe(res);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 음원 다운로드
  @Get(':id/download')
  @UseGuards(JwtGuard)
  async downloadTrack(
    @Param('id') id: string,
    @Request() req,
    @Response() res: ExpressResponse,
  ) {
    try {
      const result = await this.tracksService.downloadTrack(id, req.user.userId);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
      res.setHeader('Content-Length', result.size);
      result.stream.pipe(res);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 음원 프리뷰
  @Get(':id/preview')
  async previewTrack(
    @Param('id') id: string,
    @Response() res: ExpressResponse,
  ) {
    try {
      const preview = await this.tracksService.getTrackPreview(id);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      preview.pipe(res);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
