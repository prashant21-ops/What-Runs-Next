// Shared timing / pause / stop behavior. Reads state via a small injected interface.
function createPlaybackClock(state) {
    function delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    async function waitWhilePaused() {
        while (state.isPaused() && !state.stopRequested()) {
            await delay(50);
        }
    }

    async function waitStepDelay(exitOnPause = false) {
        let elapsed = 0;
        const checkInterval = 50;

        while (elapsed < state.delayMs()) {
            if (state.stopRequested() || (exitOnPause && state.isPaused())) {
                return;
            }
            if (!exitOnPause) {
                await waitWhilePaused();
                if (state.stopRequested()) {
                    return;
                }
            }
            const waitTime = Math.min(checkInterval, state.delayMs() - elapsed);
            await delay(waitTime);
            elapsed += waitTime;
        }

        if (!exitOnPause) {
            await waitWhilePaused();
        }
    }

    return { waitWhilePaused, waitStepDelay };
}
