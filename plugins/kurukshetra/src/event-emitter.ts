export class EventEmitter<T> {
    #subscribers: ((event: T) => void)[] = [];

    subscribe(callback: (event: T) => void) {
        this.#subscribers.push(callback);
        return {
            unsubscribe: () => {
                this.#subscribers = this.#subscribers.filter(cb => cb !== callback);
            }
        };
    }

    emit(event: T) {
        for (const callback of this.#subscribers) {
            callback(event);
        }
    }
}