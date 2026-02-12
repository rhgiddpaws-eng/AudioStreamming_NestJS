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
import { ArtistsService } from './artists.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('artists')
export class ArtistsController {
  constructor(private artistsService: ArtistsService) {}

  // 모든 아티스트 조회
  @Get()
  async findAll(
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.artistsService.findAll(parseInt(skip), parseInt(take));
  }

  // 아티스트 상세 조회
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const artist = await this.artistsService.findOne(id);
    if (!artist) {
      throw new BadRequestException('아티스트를 찾을 수 없습니다.');
    }
    return artist;
  }

  // 아티스트 검색
  @Get('search/:query')
  async search(
    @Param('query') query: string,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    if (!query || query.length < 2) {
      throw new BadRequestException('검색어는 최소 2글자 이상이어야 합니다.');
    }
    return this.artistsService.search(query, parseInt(skip), parseInt(take));
  }

  // 인기 아티스트 조회
  @Get('trending/all')
  async findTrending(@Query('take') take: string = '10') {
    return this.artistsService.findTrending(parseInt(take));
  }

  // 아티스트 팔로우
  @Post(':id/follow')
  @UseGuards(JwtGuard)
  async follow(@Param('id') id: string, @Request() req) {
    try {
      return await this.artistsService.follow(id, req.user.userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 아티스트 언팔로우
  @Delete(':id/follow')
  @UseGuards(JwtGuard)
  async unfollow(@Param('id') id: string, @Request() req) {
    try {
      return await this.artistsService.unfollow(id, req.user.userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
