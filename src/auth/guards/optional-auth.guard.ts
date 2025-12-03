import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'] as string;

    if (apiKey) {
      try {
        const tenantId = await this.authService.validateApiKey(apiKey);
        request.user = { tenantId };
      } catch (error) {
        // Ignore errors for optional auth
      }
    }

    return true;
  }
}

