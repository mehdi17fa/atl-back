import { Injectable } from '@nestjs/common';
import { AuthPayloadDto } from './dto/auth.dto';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service'; // Make sure path is correct
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService, // Inject PrismaService to access DB
  ) {}

  async validateUser({ email, password }: AuthPayloadDto) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) return null;

    
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) return null;
    
    const { password: _, ...userWithoutPassword } = user;

    const payload = {
      sub: userWithoutPassword.id,
      username: userWithoutPassword.username,
      role: userWithoutPassword.role,
    };

    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
      user: userWithoutPassword,
    };
  }

  async register(registerDto: RegisterDto) {
    const { username, password, email, role } = registerDto;

    // Check if username is taken
    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error('Email already exists'); // Replace with NestJS exception in real app
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in DB
    const user = await this.prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        role,
      },
    });
  }
}