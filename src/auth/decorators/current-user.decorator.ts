import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { ReqUser } from '../strategies/jwt.strategy';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): ReqUser | undefined => {
    const request = ctx.switchToHttp().getRequest<{ user?: ReqUser }>();
    return request.user;
  },
);
