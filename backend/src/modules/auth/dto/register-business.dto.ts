import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class RegisterBusinessDto {
  @ApiProperty({ example: 'Sarah Jenkins' })
  @IsNotEmpty()
  @IsString()
  @Length(2, 100)
  ownerName: string;

  @ApiProperty({ example: 'sarah@luxebeautystudio.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '+919876543210' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'Luxe Beauty & Hair Studio' })
  @IsNotEmpty()
  @IsString()
  @Length(2, 100)
  businessName: string;

  @ApiPropertyOptional({ example: 'luxe-beauty-studio' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ example: 'Salon / Beauty' })
  @IsOptional()
  @IsString()
  businessType?: string;

  @ApiPropertyOptional({ example: 'INR' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: 'Asia/Kolkata' })
  @IsOptional()
  @IsString()
  timezone?: string;
}
