import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = Symbol('auth:public');

/** Every route requires a signed-in user unless it is marked `@Public()`. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
