import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private subscriptionsService: SubscriptionsService) {}

  // 모든 구독 플랜 조회
  @Get('plans')
  async findAllPlans() {
    return this.subscriptionsService.findAllPlans();
  }

  // 구독 플랜 상세 조회
  @Get('plans/:id')
  async findPlanById(@Param('id') id: string) {
    const plan = await this.subscriptionsService.findPlanById(id);
    if (!plan) {
      throw new BadRequestException('구독 플랜을 찾을 수 없습니다.');
    }
    return plan;
  }

  // 사용자의 현재 구독 조회
  @Get('me')
  @UseGuards(JwtGuard)
  async getUserSubscription(@Request() req) {
    return this.subscriptionsService.getUserSubscription(req.user.userId);
  }

  // 구독 상태 확인
  @Get('status')
  @UseGuards(JwtGuard)
  async checkSubscriptionStatus(@Request() req) {
    return this.subscriptionsService.checkSubscriptionStatus(req.user.userId);
  }

  // 사용자의 구독 기능 확인
  @Get('features')
  @UseGuards(JwtGuard)
  async getUserFeatures(@Request() req) {
    return this.subscriptionsService.getUserFeatures(req.user.userId);
  }

  // 구독 플랜 기능 확인
  @Get('plans/:id/features')
  async getPlanFeatures(@Param('id') id: string) {
    try {
      return await this.subscriptionsService.getPlanFeatures(id);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 구독 생성 (결제 후 호출)
  @Post('create')
  @UseGuards(JwtGuard)
  async createSubscription(
    @Request() req,
    @Body() body: { planId: string },
  ) {
    try {
      return await this.subscriptionsService.createSubscription(
        req.user.userId,
        body.planId,
      );
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 구독 갱신
  @Post('renew')
  @UseGuards(JwtGuard)
  async renewSubscription(@Request() req) {
    try {
      return await this.subscriptionsService.renewSubscription(req.user.userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 구독 취소
  @Delete('cancel')
  @UseGuards(JwtGuard)
  async cancelSubscription(@Request() req) {
    try {
      return await this.subscriptionsService.cancelSubscription(req.user.userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
