import { IsNotEmpty, IsString } from 'class-validator';

export class SearchWikipediaDto {
    @IsNotEmpty()
    @IsString()
    query: string;
}
