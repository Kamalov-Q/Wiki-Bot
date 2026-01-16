import { IsNotEmpty, IsString } from "class-validator";

export class WikipediaResultDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    snippet: string;

    @IsString()
    @IsNotEmpty()
    url: string;
}