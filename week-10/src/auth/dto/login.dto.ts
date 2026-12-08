import { IsString, MinLength, MaxLength } from 'class-validator';

export class LoginDto {
  @IsString()
  handle: string;

  @IsString()
  @MinLength(1)
  @MaxLength(72)
  password: string;
}