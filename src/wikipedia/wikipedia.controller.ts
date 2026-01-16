import { Controller, Get, Post, Delete, Query, Body, Param } from '@nestjs/common';
import { WikipediaService } from './wikipedia.service';
import { SearchWikipediaDto } from './dto/search-wikipedia.dto';

@Controller('wikipedia')
export class WikipediaController {
    constructor(private readonly wikipediaService: WikipediaService) { }

    @Post('search')
    async search(@Body() searchDto: SearchWikipediaDto) {
        return this.wikipediaService.searchWikipedia(searchDto.query);
    }

    @Get('history/:userId')
    async getUserHistory(
        @Param('userId') userId: string,
        @Query('limit') limit?: string,
    ) {
        const limitNumber = limit ? parseInt(limit, 10) : 10;
        return this.wikipediaService.getUserHistory(userId, limitNumber);
    }

    @Get('history')
    async getAllHistory(@Query('limit') limit?: string) {
        const limitNumber = limit ? parseInt(limit, 10) : 50;
        return this.wikipediaService.getAllHistory(limitNumber);
    }

    @Delete('history/:userId')
    async deleteUserHistory(@Param('userId') userId: string) {
        return this.wikipediaService.deleteUserHistory(userId);
    }
}