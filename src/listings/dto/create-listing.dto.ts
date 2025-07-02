import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreateListingDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber()
  @Min(1)
  pricePerNight: number;

  @IsString()
  @IsNotEmpty()
  location: string;

  @IsNumber()
  ownerId: number;
}   