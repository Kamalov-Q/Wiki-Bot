import { Module } from "@nestjs/common";
import { TelegrafModule } from 'nestjs-telegraf';
import { WikipediaModule } from "src/wikipedia/wikipedia.module";
import { TelegramUpdate } from "./telegram.update";
import { ConfigModule, ConfigService } from "@nestjs/config";


@Module({
    imports: [TelegrafModule.forRootAsync({
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (congigService: ConfigService) => ({
            token: congigService.get<string>('BOT_TOKEN')!
        })
    }),
        WikipediaModule],
    providers: [TelegramUpdate]
})
export class TelegramModule { }