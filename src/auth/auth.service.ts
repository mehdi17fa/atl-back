import { Injectable } from '@nestjs/common';
import { AuthPayloadDto } from './dto/auth.dto';
import { JwtService } from '@nestjs/jwt';


const users = [
    {
        id: 1,
        username: 'john',
        password: 'password',
    },
    {
        id: 2,
        username: 'hmed',
        password: 'password123',
    }
]


@Injectable()
export class AuthService {

    constructor(private jwtService: JwtService) {}
    
    validateUser({ username, password }: AuthPayloadDto) {
        const findUser = users.find(user => user.username === username);
        if (!findUser) return null;
        if (password === findUser.password) {
            const { password, ...result } = findUser; // Exclude password from the result
            return this.jwtService.sign(result); // Return JWT token
        }
        return null;
    }
}