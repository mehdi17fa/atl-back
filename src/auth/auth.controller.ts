import { Body, Controller, Get, HttpException, Post, Req, UseGuards } from '@nestjs/common';
import { AuthPayloadDto } from './dto/auth.dto';
import { AuthService } from './auth.service';
import { LoacalGuard } from './guards/local.guard';
import { JwtAuthGuard } from './guards/jwt.guard';

@Controller('auth')
export class AuthController {

    constructor(private authService: AuthService) {}
    // Endpoint to handle user login

    @Post('login')
    @UseGuards(LoacalGuard)
    login( @Body() authPayload: AuthPayloadDto) {
        const user = this.authService.validateUser(authPayload);
        return user;
    }

    @Get('status')
    @UseGuards(JwtAuthGuard)
    status(@Req() req) {
        console.log('Inside status endpoint');
        console.log(req.user)
    }
}
