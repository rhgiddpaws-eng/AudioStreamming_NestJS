import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SubscriptionsService {
  constructor(private prisma: PrismaService) {}

  // 모든 구독 플랜 조회
  async findAllPlans() {
    return this.prisma.subscriptionPlan.findMany({
      orderBy: { price: 'asc' },
    });
  }

  // 구독 플랜 상세 조회
  async findPlanById(id: string) {
    return this.prisma.subscriptionPlan.findUnique({
      where: { id },
    });
  }

  // 사용자의 현재 구독 조회
  async getUserSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
      include: {
        plan: true,
      },
    });

    if (!subscription) {
      return null;
    }

    // 구독 만료 여부 확인
    const isExpired = subscription.endDate < new Date();

    return {
      ...subscription,
      isExpired,
      isActive: subscription.status === 'active' && !isExpired,
    };
  }

  // 구독 생성
  async createSubscription(userId: string, planId: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      throw new Error('구독 플랜을 찾을 수 없습니다.');
    }

    // 기존 구독이 있으면 취소
    const existingSubscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (existingSubscription) {
      await this.prisma.subscription.update({
        where: { userId },
        data: { status: 'cancelled' },
      });
    }

    // 새 구독 생성
    const endDate = new Date();
    if (plan.billingCycle === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else if (plan.billingCycle === 'yearly') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    return this.prisma.subscription.create({
      data: {
        userId,
        planId,
        endDate,
        status: 'active',
      },
      include: {
        plan: true,
      },
    });
  }

  // 구독 갱신
  async renewSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
      include: {
        plan: true,
      },
    });

    if (!subscription) {
      throw new Error('활성 구독이 없습니다.');
    }

    const endDate = new Date();
    if (subscription.plan.billingCycle === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else if (subscription.plan.billingCycle === 'yearly') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    return this.prisma.subscription.update({
      where: { userId },
      data: {
        endDate,
        status: 'active',
      },
      include: {
        plan: true,
      },
    });
  }

  // 구독 취소
  async cancelSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      throw new Error('활성 구독이 없습니다.');
    }

    return this.prisma.subscription.update({
      where: { userId },
      data: {
        status: 'cancelled',
        autoRenew: false,
      },
    });
  }

  // 구독 상태 확인
  async checkSubscriptionStatus(userId: string) {
    const subscription = await this.getUserSubscription(userId);

    if (!subscription) {
      return {
        hasSubscription: false,
        plan: null,
        isActive: false,
      };
    }

    return {
      hasSubscription: true,
      plan: subscription.plan.name,
      isActive: subscription.isActive,
      endDate: subscription.endDate,
      autoRenew: subscription.autoRenew,
    };
  }

  // 구독 플랜 기능 확인
  async getPlanFeatures(planId: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      throw new Error('구독 플랜을 찾을 수 없습니다.');
    }

    return {
      planName: plan.name,
      features: JSON.parse(plan.features),
    };
  }

  // 사용자의 구독 기능 확인
  async getUserFeatures(userId: string) {
    const subscription = await this.getUserSubscription(userId);

    if (!subscription || !subscription.isActive) {
      // Free 플랜 기능
      return {
        plan: 'Free',
        features: {
          adSupported: true,
          streamingQuality: '128kbps',
          downloads: false,
          offlineListening: false,
          purchaseDiscount: 0,
        },
      };
    }

    const features = JSON.parse(subscription.plan.features);
    return {
      plan: subscription.plan.name,
      features,
    };
  }
}
