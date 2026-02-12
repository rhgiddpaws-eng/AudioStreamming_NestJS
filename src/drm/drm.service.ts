import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DrmService {
  private encryptionKey: string;
  private algorithm = 'aes-256-cbc';

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    this.encryptionKey = this.configService.get<string>('DRM_ENCRYPTION_KEY');
    // 키 길이가 32바이트(256비트)가 되도록 조정
    if (this.encryptionKey.length < 32) {
      this.encryptionKey = this.encryptionKey.padEnd(32, '0');
    } else if (this.encryptionKey.length > 32) {
      this.encryptionKey = this.encryptionKey.substring(0, 32);
    }
  }

  // 음원 파일 암호화
  encryptAudio(audioBuffer: Buffer): { encrypted: string; iv: string } {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, Buffer.from(this.encryptionKey), iv);

    let encrypted = cipher.update(audioBuffer, 'binary', 'hex');
    encrypted += cipher.final('hex');

    return {
      encrypted,
      iv: iv.toString('hex'),
    };
  }

  // 음원 파일 복호화
  decryptAudio(encryptedData: string, iv: string): Buffer {
    const decipher = crypto.createDecipheriv(
      this.algorithm,
      Buffer.from(this.encryptionKey),
      Buffer.from(iv, 'hex'),
    );

    let decrypted = decipher.update(encryptedData, 'hex', 'binary');
    decrypted += decipher.final('binary');

    return Buffer.from(decrypted, 'binary');
  }

  // DRM 라이선스 생성
  async generateDrmLicense(trackId: string) {
    const existingLicense = await this.prisma.dRMLicense.findUnique({
      where: { trackId },
    });

    if (existingLicense) {
      return existingLicense;
    }

    // 라이선스 키 생성 (UUID 형식)
    const licenseKey = this.generateLicenseKey();
    const encryptionKey = this.generateEncryptionKey();

    return this.prisma.dRMLicense.create({
      data: {
        trackId,
        encryptionKey,
        licenseKey,
        maxDevices: 5,
        maxPlays: null, // 무제한
      },
    });
  }

  // 라이선스 키 생성
  private generateLicenseKey(): string {
    return crypto.randomUUID();
  }

  // 암호화 키 생성
  private generateEncryptionKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  // 라이선스 검증
  async validateLicense(trackId: string, userId: string): Promise<boolean> {
    const license = await this.prisma.dRMLicense.findUnique({
      where: { trackId },
    });

    if (!license) {
      return false;
    }

    // 라이선스 만료 확인
    if (license.expiresAt && license.expiresAt < new Date()) {
      return false;
    }

    // 사용자가 음원을 구매했는지 확인
    const purchase = await this.prisma.purchase.findFirst({
      where: {
        userId,
        trackId,
        paymentStatus: 'completed',
      },
    });

    if (!purchase) {
      // 구독 사용자인지 확인
      const subscription = await this.prisma.subscription.findUnique({
        where: { userId },
      });

      if (!subscription || subscription.status !== 'active') {
        return false;
      }
    }

    return true;
  }

  // 재생 제한 확인
  async checkPlayLimit(trackId: string, userId: string): Promise<boolean> {
    const license = await this.prisma.dRMLicense.findUnique({
      where: { trackId },
    });

    if (!license || license.maxPlays === null) {
      return true; // 무제한
    }

    // 사용자의 재생 이력 조회
    const playCount = await this.prisma.playHistory.count({
      where: {
        trackId,
        userId,
      },
    });

    return playCount < license.maxPlays;
  }

  // 기기 수 제한 확인
  async checkDeviceLimit(trackId: string, userId: string, deviceId: string): Promise<boolean> {
    const license = await this.prisma.dRMLicense.findUnique({
      where: { trackId },
    });

    if (!license) {
      return false;
    }

    // 사용자가 음원을 재생한 기기 수 확인 (간단한 구현)
    // 실제로는 별도의 테이블에서 기기 정보를 관리해야 함
    return true;
  }

  // 라이선스 만료 설정
  async setLicenseExpiration(trackId: string, expirationDays: number) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expirationDays);

    return this.prisma.dRMLicense.update({
      where: { trackId },
      data: { expiresAt },
    });
  }

  // 라이선스 정보 조회
  async getLicenseInfo(trackId: string) {
    return this.prisma.dRMLicense.findUnique({
      where: { trackId },
    });
  }

  // 음원 재생 권한 확인
  async checkPlaybackPermission(
    trackId: string,
    userId: string,
    deviceId: string,
  ): Promise<{
    allowed: boolean;
    reason?: string;
  }> {
    // 라이선스 검증
    const isLicenseValid = await this.validateLicense(trackId, userId);
    if (!isLicenseValid) {
      return {
        allowed: false,
        reason: '유효한 라이선스가 없습니다.',
      };
    }

    // 재생 제한 확인
    const canPlay = await this.checkPlayLimit(trackId, userId);
    if (!canPlay) {
      return {
        allowed: false,
        reason: '재생 횟수 제한을 초과했습니다.',
      };
    }

    // 기기 수 제한 확인
    const deviceAllowed = await this.checkDeviceLimit(trackId, userId, deviceId);
    if (!deviceAllowed) {
      return {
        allowed: false,
        reason: '허용된 기기 수를 초과했습니다.',
      };
    }

    return { allowed: true };
  }

  // 음원 다운로드 권한 확인
  async checkDownloadPermission(trackId: string, userId: string): Promise<boolean> {
    // 구독 사용자 확인
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (subscription && subscription.status === 'active') {
      // 구독 플랜의 다운로드 기능 확인
      const features = JSON.parse(subscription.plan.features);
      return features.downloads === true;
    }

    // 구매 사용자 확인
    const purchase = await this.prisma.purchase.findFirst({
      where: {
        userId,
        trackId,
        paymentStatus: 'completed',
      },
    });

    return !!purchase;
  }
}
