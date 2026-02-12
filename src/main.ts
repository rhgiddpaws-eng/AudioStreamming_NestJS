import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS 활성화
  app.enableCors({
    origin: '*',
    credentials: true,
  });

  // 글로벌 검증 파이프 추가
  app.useGlobalPipes(new ValidationPipe());

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🎵 SoundWave 백엔드 서버가 포트 ${port}에서 실행 중입니다.`);
}
bootstrap();
