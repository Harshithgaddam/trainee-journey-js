import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { JwtService } from '@nestjs/jwt';
import { hash, compare } from 'bcryptjs';

import { User } from '../database/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly jwtService: JwtService,
  ) {}

  // Register a new user
  async register(registerDto: RegisterDto) {
    const handle = registerDto.handle.trim().toLowerCase();

    const existingUser = await this.userRepository.findOneBy({
      handle,
    });

    if (existingUser) {
      throw new ConflictException('Handle already exists');
    }

    const passwordHash = await hash(registerDto.password, 12);

    try {
      const user = this.userRepository.create({
        handle,
        displayName: registerDto.displayName.trim(),
        passwordHash,
      });

      const savedUser = await this.userRepository.save(user);
      const accessToken = await this.createAccessToken(savedUser);

      return {
        message: 'Registration successful',
        access_token: accessToken,
        user: {
          id: savedUser.id,
          handle: savedUser.handle,
          displayName: savedUser.displayName,
        },
      };
    } catch (error) {
      // PostgreSQL unique constraint violation
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('Handle already exists');
      }

      throw error;
    }
  }

  // Login an existing user
  async login(loginDto: LoginDto) {
    const handle = loginDto.handle.trim().toLowerCase();

    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.handle = :handle', { handle })
      .getOne();

    if (!user || !(await compare(loginDto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid handle or password');
    }

    return {
      access_token: await this.createAccessToken(user),
    };
  }

  private createAccessToken(user: User): Promise<string> {
    return this.jwtService.signAsync({
      sub: user.id,
      handle: user.handle,
    });
  }
}