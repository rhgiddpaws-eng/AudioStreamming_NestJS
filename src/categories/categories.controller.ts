import { Controller, Get, Param, BadRequestException } from '@nestjs/common';
import { CategoriesService } from './categories.service';

@Controller('categories')
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  // 모든 카테고리 조회
  @Get()
  async findAll() {
    return this.categoriesService.findAll();
  }

  // 카테고리 상세 조회
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const category = await this.categoriesService.findOne(id);
    if (!category) {
      throw new BadRequestException('카테고리를 찾을 수 없습니다.');
    }
    return category;
  }

  // 카테고리 통계 조회
  @Get('stats/all')
  async getCategoryStats() {
    return this.categoriesService.getCategoryStats();
  }
}
