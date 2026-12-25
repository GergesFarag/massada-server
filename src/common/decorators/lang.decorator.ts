import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Lang, parseLang } from '../lang';

export const LangQuery = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Lang => {
    const req = ctx.switchToHttp().getRequest<{ query?: { lang?: unknown } }>();
    const lang = req.query?.lang;
    return parseLang(typeof lang === 'string' ? lang : undefined);
  },
);
