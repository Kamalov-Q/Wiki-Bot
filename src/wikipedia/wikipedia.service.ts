import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import axios from 'axios';

export interface WikipediaResult {
    title: string;
    snippet: string;
    url: string;
}

@Injectable()
export class WikipediaService {
    constructor(private readonly prisma: PrismaService) { }

    async searchWikipedia(query: string): Promise<WikipediaResult[]> {
        try {
            const response = await axios.get('https://en.wikipedia.org/w/api.php', {
                params: {
                    action: 'query',
                    list: 'search',
                    srsearch: query,
                    format: 'json',
                    utf8: 1,
                    srlimit: 5,
                },
                headers: {
                    'User-Agent': 'WikipediaTelegramBot/1.0 (kamolovquvomiddin9@gmail.com)',
                    'Accept': 'application/json',
                },
                timeout: 10000,
            });

            console.log('Wikipedia API Response:', response.data);

            if (!response.data.query || !response.data.query.search) {
                return [];
            }

            return response.data.query.search.map((result: any) => ({
                title: result.title,
                snippet: result.snippet.replace(/<[^>]*>/g, ''), // Remove HTML tags
                url: `https://en.wikipedia.org/wiki/${encodeURIComponent(result.title.replace(/ /g, '_'))}`,
            }));

        } catch (error) {
            console.error('Wikipedia API Error:', error);

            if (axios.isAxiosError(error)) {
                console.error('Error details:', {
                    message: error.message,
                    response: error.response?.data,
                    status: error.response?.status,
                });
            }

            throw new HttpException(
                `Failed to fetch Wikipedia data: ${error instanceof Error ? error.message : 'Unknown error'}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    async saveSearchHistory(
        userId: string,
        username: string | undefined,
        query: string,
        resultTitle?: string,
        resultUrl?: string,
    ) {
        return this.prisma.searchHistory.create({
            data: {
                userId,
                username,
                query,
                resultTitle,
                resultUrl,
            },
        });
    }

    async getUserHistory(userId: string, limit: number = 10) {
        return this.prisma.searchHistory.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    async getAllHistory(limit: number = 50) {
        return this.prisma.searchHistory.findMany({
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    async deleteUserHistory(userId: string) {
        return this.prisma.searchHistory.deleteMany({
            where: { userId },
        });
    }
}