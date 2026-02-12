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
} from '@nestjs/common';
import { AlbumsService } from './albums.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('albums')
export class AlbumsController {
  constructor(private albumsService: AlbumsService) {}

  // 모든 앨범 조회
  @Get()
  async findAll(
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.albumsService.findAll(parseInt(skip), parseInt(take));
  }

  // 앨범 상세 조회
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const album = await this.albumsService.findOne(id);
    if (!album) {
      throw new BadRequestException('앨범을 찾을 수 없습니다.');
    }
    return album;
  }

  // 아티스트별 앨범 조회
  @Get('artist/:artistId')
  async findByArtist(
    @Param('artistId') artistId: string,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.albumsService.findByArtist(artistId, parseInt(skip), parseInt(take));
  }

  // 카테고리별 앨범 조회
  @Get('category/:categoryId')
  async findByCategory(
    @Param('categoryId') categoryId: string,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.albumsService.findByCategory(categoryId, parseInt(skip), parseInt(take));
  }

  // 앨범 검색
  @Get('search/:query')
  async search(
    @Param('query') query: string,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    if (!query || query.length < 2) {
      throw new BadRequestException('검색어는 최소 2글자 이상이어야 합니다.');
    }
    return this.albumsService.search(query, parseInt(skip), parseInt(take));
  }

  // 신작 앨범 조회
  @Get('new/releases')
  async findNewReleases(@Query('take') take: string = '10') {
    return this.albumsService.findNewReleases(parseInt(take));
  }

  // 앨범 좋아요 추가
  @Post(':id/like')
  @UseGuards(JwtGuard)
  async addLike(@Param('id') id: string, @Request() req) {
    try {
      return await this.albumsService.addLike(id, req.user.userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 앨범 좋아요 제거
  @Delete(':id/like')
  @UseGuards(JwtGuard)
  async removeLike(@Param('id') id: string, @Request() req) {
    try {
      return await this.albumsService.removeLike(id, req.user.userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 사용자의 좋아요 앨범 조회
  @Get('user/liked/all')
  @UseGuards(JwtGuard)
  async getUserLikedAlbums(
    @Request() req,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.albumsService.getUserLikedAlbums(req.user.userId, parseInt(skip), parseInt(take));
  }
}
