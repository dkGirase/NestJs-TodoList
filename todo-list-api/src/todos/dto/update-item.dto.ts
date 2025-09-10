import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, IsBoolean } from 'class-validator';

export class UpdateItemDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsBoolean()
  checked?: boolean;
}
