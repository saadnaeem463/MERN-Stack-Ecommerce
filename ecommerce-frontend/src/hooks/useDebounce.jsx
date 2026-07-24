import { useEffect, useState } from 'react'

// Returns `value`, but only updates after `delayMs` has passed with no
// further changes. Use this to avoid firing a fetch/filter/navigation on
// every single keystroke — only once the user pauses typing.
export function useDebounce(value, delayMs = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs)
    // If `value` changes again before delayMs elapses, this cleanup
    // cancels the pending update — that's the whole mechanism.
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debouncedValue
}