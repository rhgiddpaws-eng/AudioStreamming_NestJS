import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { DrmService } from './drm.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('drm')
export class DrmController {
  constructor(private drmService: DrmService) {}

  // 음원 재생 권한 확인
  @Post('check-playback-permission')
  @UseGuards(JwtGuard)
  async checkPlaybackPermission(
    @Request() req,
    @Body() body: { trackId: string; deviceId: string },
  ) {
    try {
      return await this.drmService.checkPlaybackPermission(
        body.trackId,
        req.user.userId,
        body.deviceId,
      );
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 음원 다운로드 권한 확인
  @Post('check-download-permission')
  @UseGuards(JwtGuard)
  async checkDownloadPermission(
    @Request() req,
    @Body() body: { trackId: string },
  ) {
    try {
      const allowed = await this.drmService.checkDownloadPermission(
        body.trackId,
        req.user.userId,
      );
      return { allowed };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // DRM 라이선스 생성 (관리자용)
  @Post('license/:trackId/create')
  async generateDrmLicense(@Param('trackId') trackId: string) {
    try {
      return await this.drmService.generateDrmLicense(trackId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 라이선스 정보 조회
  @Get('license/:trackId')
  async getLicenseInfo(@Param('trackId') trackId: string) {
    try {
      const license = await this.drmService.getLicenseInfo(trackId);
      if (!license) {
        throw new BadRequestException('라이선스를 찾을 수 없습니다.');
      }
      return license;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 라이선스 만료 설정 (관리자용)
  @Post('license/:trackId/set-expiration')
  async setLicenseExpiration(
    @Param('trackId') trackId: string,
    @Body() body: { expirationDays: number },
  ) {
    try {
      return await this.drmService.setLicenseExpiration(
        trackId,
        body.expirationDays,
      );
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 라이선스 검증
  @Post('validate-license')
  @UseGuards(JwtGuard)
  async validateLicense(
    @Request() req,
    @Body() body: { trackId: string },
  ) {
    try {
      const isValid = await this.drmService.validateLicense(
        body.trackId,
        req.user.userId,
      );
      return { isValid };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // 재생 제한 확인
  @Post('check-play-limit')
  @UseGuards(JwtGuard)
  async checkPlayLimit(
    @Request() req,
    @Body() body: { trackId: string },
  ) {
    try {
      const canPlay = await this.drmService.checkPlayLimit(
        body.trackId,
        req.user.userId,
      );
      return { canPlay };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
