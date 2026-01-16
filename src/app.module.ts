import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { TelegramModule } from './telegram/telegram.module';
import { WikipediaModule } from './wikipedia/wikipedia.module';

@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true
  }),
    PrismaModule,
    TelegramModule,
    WikipediaModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
