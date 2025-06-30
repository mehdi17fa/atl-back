// src/auth/dto/register.dto.ts
import { IsString, MinLength, IsEnum } from 'class-validator';
import { Role } from 'src/common/enums/roles.enum';

export class RegisterDto {
  @IsString()
  username: string;

  @IsString()
  @MinLength(6)
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsEnum(Role)
  role: Role;
}
