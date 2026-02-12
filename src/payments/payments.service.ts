import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@Injectable()
export class PaymentsService {
  private tossPaymentsUrl = 'https://api.tosspayments.com/v1';
  private clientKey: string;
  private secretKey: string;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    private subscriptionsService: SubscriptionsService,
  ) {
    this.clientKey = this.configService.get<string>('TOSS_PAYMENTS_CLIENT_KEY');
    this.secretKey = this.configService.get<string>('TOSS_PAYMENTS_SECRET_KEY');
  }

  // 결제 승인 요청
  async approvePayment(
    paymentKey: string,
    orderId: string,
    amount: number,
  ) {
    try {
      const response = await axios.post(
        `${this.tossPaymentsUrl}/payments/${paymentKey}`,
        {
          orderId,
          amount,
        },
        {
          headers: {
            Authorization: `Basic ${Buffer.from(
              `${this.secretKey}:`,
            ).toString('base64')}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(
        `결제 승인 실패: ${error.response?.data?.message || error.message}`,
      );
    }
  }

  // 구독 결제 처리
  async processSubscriptionPayment(
    userId: string,
    planId: string,
    paymentKey: string,
    orderId: string,
    amount: number,
  ) {
    try {
      // Toss Payments 승인
      const paymentResult = await this.approvePayment(paymentKey, orderId, amount);

      // 결제 기록 저장
      const purchase = await this.prisma.purchase.create({
        data: {
          userId,
          type: 'subscription',
          price: amount,
          paymentMethod: 'toss_payments',
          paymentStatus: 'completed',
          transactionId: paymentResult.paymentKey,
        },
      });

      // 구독 생성
      await this.subscriptionsService.createSubscription(userId, planId);

      return {
        success: true,
        message: '구독이 완료되었습니다.',
        purchase,
        paymentResult,
      };
    } catch (error) {
      // 결제 실패 기록
      await this.prisma.purchase.create({
        data: {
          userId,
          type: 'subscription',
          price: amount,
          paymentMethod: 'toss_payments',
          paymentStatus: 'failed',
          transactionId: paymentKey,
        },
      });

      throw new BadRequestException(error.message);
    }
  }

  // 음원 구매 결제 처리
  async processTrackPurchase(
    userId: string,
    trackId: string,
    paymentKey: string,
    orderId: string,
    amount: number,
  ) {
    try {
      // Toss Payments 승인
      const paymentResult = await this.approvePayment(paymentKey, orderId, amount);

      // 결제 기록 저장
      const purchase = await this.prisma.purchase.create({
        data: {
          userId,
          trackId,
          type: 'track',
          price: amount,
          paymentMethod: 'toss_payments',
          paymentStatus: 'completed',
          transactionId: paymentResult.paymentKey,
        },
      });

      return {
        success: true,
        message: '음원 구매가 완료되었습니다.',
        purchase,
        paymentResult,
      };
    } catch (error) {
      // 결제 실패 기록
      await this.prisma.purchase.create({
        data: {
          userId,
          trackId,
          type: 'track',
          price: amount,
          paymentMethod: 'toss_payments',
          paymentStatus: 'failed',
          transactionId: paymentKey,
        },
      });

      throw new BadRequestException(error.message);
    }
  }

  // 앨범 구매 결제 처리
  async processAlbumPurchase(
    userId: string,
    albumId: string,
    paymentKey: string,
    orderId: string,
    amount: number,
  ) {
    try {
      // Toss Payments 승인
      const paymentResult = await this.approvePayment(paymentKey, orderId, amount);

      // 결제 기록 저장
      const purchase = await this.prisma.purchase.create({
        data: {
          userId,
          albumId,
          type: 'album',
          price: amount,
          paymentMethod: 'toss_payments',
          paymentStatus: 'completed',
          transactionId: paymentResult.paymentKey,
        },
      });

      return {
        success: true,
        message: '앨범 구매가 완료되었습니다.',
        purchase,
        paymentResult,
      };
    } catch (error) {
      // 결제 실패 기록
      await this.prisma.purchase.create({
        data: {
          userId,
          albumId,
          type: 'album',
          price: amount,
          paymentMethod: 'toss_payments',
          paymentStatus: 'failed',
          transactionId: paymentKey,
        },
      });

      throw new BadRequestException(error.message);
    }
  }

  // 결제 취소
  async cancelPayment(paymentKey: string, cancelReason: string) {
    try {
      const response = await axios.post(
        `${this.tossPaymentsUrl}/payments/${paymentKey}/cancel`,
        {
          cancelReason,
        },
        {
          headers: {
            Authorization: `Basic ${Buffer.from(
              `${this.secretKey}:`,
            ).toString('base64')}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(
        `결제 취소 실패: ${error.response?.data?.message || error.message}`,
      );
    }
  }

  // 결제 조회
  async getPaymentDetails(paymentKey: string) {
    try {
      const response = await axios.get(
        `${this.tossPaymentsUrl}/payments/${paymentKey}`,
        {
          headers: {
            Authorization: `Basic ${Buffer.from(
              `${this.secretKey}:`,
            ).toString('base64')}`,
          },
        },
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(
        `결제 조회 실패: ${error.response?.data?.message || error.message}`,
      );
    }
  }

  // 사용자의 결제 이력 조회
  async getUserPurchaseHistory(userId: string, skip: number = 0, take: number = 20) {
    const purchases = await this.prisma.purchase.findMany({
      where: { userId },
      skip,
      take,
      include: {
        track: true,
        album: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const total = await this.prisma.purchase.count({
      where: { userId },
    });

    return {
      data: purchases,
      pagination: {
        total,
        skip,
        take,
        pages: Math.ceil(total / take),
      },
    };
  }

  // 결제 통계
  async getPaymentStats() {
    const totalRevenue = await this.prisma.purchase.aggregate({
      where: { paymentStatus: 'completed' },
      _sum: {
        price: true,
      },
    });

    const totalPurchases = await this.prisma.purchase.count({
      where: { paymentStatus: 'completed' },
    });

    const failedPurchases = await this.prisma.purchase.count({
      where: { paymentStatus: 'failed' },
    });

    return {
      totalRevenue: totalRevenue._sum.price || 0,
      totalPurchases,
      failedPurchases,
      successRate: totalPurchases > 0 
        ? ((totalPurchases / (totalPurchases + failedPurchases)) * 100).toFixed(2)
        : 0,
    };
  }
}
