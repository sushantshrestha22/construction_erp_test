import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

@Injectable()
export class CurrentUserService {
    // Use AsyncLocalStorage to maintain request context
    private static readonly storage = new AsyncLocalStorage<Map<string, any>>();

    // Set user ID for the current execution context (static method)
    static setCurrentUserId(userId: string): void {
        const store = this.storage.getStore() || new Map<string, any>();
        store.set('userId', userId);

        // If no store is active, create one
        if (!this.storage.getStore()) {
            this.storage.enterWith(store);
        }
    }

    // Get user ID from current execution context (static method)
    static getCurrentUserId(): string | null {
        const store = this.storage.getStore();
        return store ? store.get('userId') || null : null;
    }

    // Run the provided callback in a context with the given userId
    static runWithUserId(userId: string, callback: () => void): void {
        const store = new Map<string, any>();
        store.set('userId', userId);
        this.storage.run(store, callback);
    }

    // Instance methods that delegate to static methods (for dependency injection)
    setUserId(userId: string): void {
        CurrentUserService.setCurrentUserId(userId);
    }

    getUserId(): string | null {
        return CurrentUserService.getCurrentUserId();
    }

    // Instance method to run with user ID
    runWithUserId(userId: string, callback: () => void): void {
        CurrentUserService.runWithUserId(userId, callback);
    }
}