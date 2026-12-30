import { useState } from 'react';

/** Runs a save or delete, tracking its pending state and error. */
export function useMutation(onChange: () => Promise<void>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>, onDone: () => void) {
    setPending(true);
    setError(null);
    try {
      await action();
      onDone();
      await onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setPending(false);
    }
  }

  return { pending, error, setError, run };
}
