import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../services/apiClient';

export interface AsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  isNetworkError: boolean;
  refetch: () => Promise<void>;
  setData: React.Dispatch<React.SetStateAction<T | null>>;
}

export function useAsyncData<T>(
  fetcher: () => Promise<T>,
  deps: React.DependencyList = [],
): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isNetworkError, setIsNetworkError] = useState<boolean>(false);

  const execute = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setIsNetworkError(false);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setIsNetworkError(err.isNetworkError);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Đã xảy ra lỗi khi tải dữ liệu.');
      }
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    void execute();
  }, [execute]);

  return {
    data,
    isLoading,
    error,
    isNetworkError,
    refetch: execute,
    setData,
  };
}
