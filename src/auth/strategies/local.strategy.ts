import { PassportStrategy } from "@nestjs/passport"
import { Strategy } from "passport-local";
import { AuthService } from "../auth.service";
import { Injectable, UnauthorizedException } from "@nestjs/common";


@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
    constructor(private authService: AuthService) {
        super({
            usernameField: 'email', // Use 'email' as the username field
            passwordField: 'password', // Use 'password' as the password field
        });
    }

    validate(email: string, password: string) {
        console.log('Inside LocalStrategy');
        const user = this.authService.validateUser({ email, password });
        if (!user) throw new UnauthorizedException();
        return user; // Return the user object if validation is successful
    }
}