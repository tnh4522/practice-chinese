"use client";

import { useCallback, useEffect, useState } from "react";
import type { ZodType } from "zod";
import { readStorage, writeStorage } from "@/features/storage/storage-service";

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  schema?: ZodType<T>
) {
  const [value, setValue] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);
  const [writeError, setWriteError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const stored = readStorage<T>(key, initialValue, schema);
      setValue(stored);
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const updateValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved =
          typeof next === "function" ? (next as (prev: T) => T)(prev) : next;
        const result = writeStorage(key, resolved);
        setWriteError(result.ok ? null : (result.error ?? "Không thể lưu dữ liệu."));
        return resolved;
      });
    },
    [key]
  );

  return { value, setValue: updateValue, isLoaded, writeError };
}
