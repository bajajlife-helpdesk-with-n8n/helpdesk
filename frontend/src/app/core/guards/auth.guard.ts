import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.isAuthenticated()) {
        return true;
    }
    router.navigate(['/login']);
    return false;
};

export const roleGuard = (...roles: string[]): CanActivateFn => {
    return () => {
        const auth = inject(AuthService);
        const router = inject(Router);

        if (!auth.isAuthenticated()) {
            router.navigate(['/login']);
            return false;
        }
        if (!auth.hasRole(...roles)) {
            router.navigate(['/dashboard']);
            return false;
        }
        return true;
    };
};
