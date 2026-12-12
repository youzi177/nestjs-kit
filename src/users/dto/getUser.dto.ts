// export interface getUserDto {
//   page: number;
//   limit?: number;
//   username?: string;
//   role?: string;
//   gender?: string;
// }
import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min, ValidateIf } from 'class-validator';

// 保留空值供校验器拒绝，避免空字符串被 Number 转换为 0。
function toQueryNumber(value: unknown): unknown {
  return typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
}

export class getUserDto {
  @Type(() => Number)
  @IsInt({ message: 'page 必须是整数' })
  @Min(1, { message: 'page 最小为 1' })
  page: number = 1;

  @Transform(({ value }) => toQueryNumber(value), { toClassOnly: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsInt({ message: 'limit 必须是整数' })
  @Min(1, { message: 'limit 最小为 1' })
  limit: number = 10; // 给个默认值，可选

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty({ message: 'username 不能为空' })
  username?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty({ message: 'role 不能为空' })
  role?: string;

  @Transform(({ value }) => toQueryNumber(value), { toClassOnly: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  gender?: number;
}
