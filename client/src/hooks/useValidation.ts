import { useCallback, useRef, useEffect } from 'react';
import type { ValidationRequest, ValidationResponse } from '../types/validation';
import type { DeviceInstance } from '../types/model';
import type { ClassroomSize } from '../types/level';
import { useValidationStore } from '../store/useValidationStore';

interface UseValidationOptions {
  debounceMs?: number;
  autoValidate?: boolean;
  apiBaseUrl?: string;
}

interface ValidationResult {
  loading: boolean;
  error: string | null;
  validate: (request: ValidationRequest) => Promise<ValidationResponse | null>;
  validatePreview: (
    devices: DeviceInstance[],
    classroomSize: ClassroomSize
  ) => void;
}

const DEFAULT_API_BASE_URL = '';

export const useValidation = (options: UseValidationOptions = {}): ValidationResult => {
  const { debounceMs = 500, autoValidate = false, apiBaseUrl = DEFAULT_API_BASE_URL } = options;

  const { startValidation, setValidationResult } = useValidationStore();

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const errorRef = useRef<string | null>(null);
  const loadingRef = useRef(false);

  const clearDebounceTimer = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  const callApi = useCallback(
    async <T>(endpoint: string, data: unknown): Promise<T | null> => {
      try {
        const response = await fetch(`${apiBaseUrl}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `请求失败: ${response.status}`);
        }

        return (await response.json()) as T;
      } catch (error) {
        console.error('API 调用失败:', error);
        errorRef.current = error instanceof Error ? error.message : '未知错误';
        return null;
      }
    },
    [apiBaseUrl]
  );

  const validate = useCallback(
    async (request: ValidationRequest): Promise<ValidationResponse | null> => {
      clearDebounceTimer();
      loadingRef.current = true;
      startValidation();
      errorRef.current = null;

      try {
        const result = await callApi<ValidationResponse>('/api/validate', request);

        if (result) {
          setValidationResult(result);
        }

        return result;
      } catch (error) {
        errorRef.current = error instanceof Error ? error.message : '校验失败';
        return null;
      } finally {
        loadingRef.current = false;
      }
    },
    [clearDebounceTimer, startValidation, callApi, setValidationResult]
  );

  const validatePreviewInternal = useCallback(
    async (
      devices: DeviceInstance[],
      classroomSize: ClassroomSize
    ): Promise<ValidationResponse | null> => {
      clearDebounceTimer();
      loadingRef.current = true;
      startValidation();
      errorRef.current = null;

      try {
        const result = await callApi<ValidationResponse>('/api/validate/preview', {
          devices,
          classroomSize,
        });

        if (result) {
          setValidationResult(result);
        }

        return result;
      } catch (error) {
        errorRef.current = error instanceof Error ? error.message : '快速校验失败';
        return null;
      } finally {
        loadingRef.current = false;
      }
    },
    [clearDebounceTimer, startValidation, callApi, setValidationResult]
  );

  const debouncedValidatePreview = useCallback(
    (devices: DeviceInstance[], classroomSize: ClassroomSize) => {
      clearDebounceTimer();

      debounceTimerRef.current = setTimeout(() => {
        validatePreviewInternal(devices, classroomSize);
      }, debounceMs);
    },
    [clearDebounceTimer, debounceMs, validatePreviewInternal]
  );

  useEffect(() => {
    return () => {
      clearDebounceTimer();
    };
  }, [clearDebounceTimer]);

  useEffect(() => {
    if (autoValidate) {
      console.log('自动校验已启用');
    }
  }, [autoValidate]);

  return {
    loading: loadingRef.current,
    error: errorRef.current,
    validate,
    validatePreview: debouncedValidatePreview,
  };
};
