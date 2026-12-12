// export interface getUserDto {
//   page: number;
//   limit?: number;
//   username?: string;
//   role?: string;
//   gender?: string;
// }
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class getUserDto {
  @Type(() => Number)
  @IsInt({ message: 'page 必须是整数' })
  @Min(1, { message: 'page 最小为 1' })
  page: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'limit 必须是整数' })
  @Min(1, { message: 'limit 最小为 1' })
  limit: number = 10; // 给个默认值，可选

  @IsOptional()
  @IsString()
  username: string;

  @IsOptional()
  @IsString()
  role: string;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  gender: number;
}
