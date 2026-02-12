import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Request,
  BadRequestException,
  Query,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  // 구독 결제 승인
  @Post('subscription/approve')
  @UseGuards(JwtGuard)
  async approveSubscriptionPayment(
    @Request() req,
    @Body() body: {
      planId: string;
      paymentKey: string;
      orderId: string;
      amount: number;
    },
  ) {
    try {
      return await this.paymentsService.processSubscriptionPayment(
        req.user.userId,
        body.planId,
        body.paymentKey,
        body.orderId,
        body.amount,
      );
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 음원 구매 승인
  @Post('track/approve')
  @UseGuards(JwtGuard)
  async approveTrackPurchase(
    @Request() req,
    @Body() body: {
      trackId: string;
      paymentKey: string;
      orderId: string;
      amount: number;
    },
  ) {
    try {
      return await this.paymentsService.processTrackPurchase(
        req.user.userId,
        body.trackId,
        body.paymentKey,
        body.orderId,
        body.amount,
      );
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 앨범 구매 승인
  @Post('album/approve')
  @UseGuards(JwtGuard)
  async approveAlbumPurchase(
    @Request() req,
    @Body() body: {
      albumId: string;
      paymentKey: string;
      orderId: string;
      amount: number;
    },
  ) {
    try {
      return await this.paymentsService.processAlbumPurchase(
        req.user.userId,
        body.albumId,
        body.paymentKey,
        body.orderId,
        body.amount,
      );
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 결제 취소
  @Post('cancel/:paymentKey')
  @UseGuards(JwtGuard)
  async cancelPayment(
    @Param('paymentKey') paymentKey: string,
    @Body() body: { cancelReason: string },
  ) {
    try {
      return await this.paymentsService.cancelPayment(
        paymentKey,
        body.cancelReason,
      );
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 결제 조회
  @Get(':paymentKey')
  async getPaymentDetails(@Param('paymentKey') paymentKey: string) {
    try {
      return await this.paymentsService.getPaymentDetails(paymentKey);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 사용자의 결제 이력 조회
  @Get('history/all')
  @UseGuards(JwtGuard)
  async getUserPurchaseHistory(
    @Request() req,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.paymentsService.getUserPurchaseHistory(
      req.user.userId,
      parseInt(skip),
      parseInt(take),
    );
  }

  // 결제 통계 (관리자용)
  @Get('stats/all')
  async getPaymentStats() {
    return this.paymentsService.getPaymentStats();
  }
}
