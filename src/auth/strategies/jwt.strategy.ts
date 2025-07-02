import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { jwtConstants } from "src/common/constants/auth.constants";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    // The JwtStrategy is used to extract the JWT from the request and validate it.
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: jwtConstants.secret,
        })
    }

    validate(payload: any) {
        console.log('Inside JWT Strategy Validate');
        console.log(payload);
        return { 
            id: payload.sub,  // Map 'sub' to 'id'
            username: payload.username,
            role: payload.role
        };
    }
}