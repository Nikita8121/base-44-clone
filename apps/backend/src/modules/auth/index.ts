// Public API of the auth module. Other modules may import ONLY from here.
// To protect a route nothing is needed (global guard); use @Public() / @CurrentUser()
// from common/auth.
export { AuthModule } from './auth.module';
