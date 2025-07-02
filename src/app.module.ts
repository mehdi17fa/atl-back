import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaService } from './prisma/prisma.service';
import { ListingsModule } from './listings/listings.module';

@Module({
  imports: [AuthModule, ListingsModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
  exports: [PrismaService], // Export PrismaService if you want to use it in other modules
})
export class AppModule {}
