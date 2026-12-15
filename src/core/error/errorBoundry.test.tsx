import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function BuggyComponent({ shouldThrow = true }: { shouldThrow?: boolean }) {
  if (shouldThrow) {
    throw new Error('Тестовая ошибка рендера');
  }
  return <div>Всё работает штатно</div>;
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('рендерит children, если ошибок нет', () => {
    render(
      <ErrorBoundary>
        <BuggyComponent shouldThrow={false} />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Всё работает штатно')).toBeDefined();
  });

  it('перехватывает ошибку и рендерит переданный проп fallback', () => {
    render(
      <ErrorBoundary fallback={<p>Ошибка при отрисовке погоды</p>}>
        <BuggyComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Ошибка при отрисовке погоды')).toBeDefined();
    expect(console.error).toHaveBeenCalled();
  });

  it('рендерит стандартное сообщение об ошибке, если проп fallback не передан', () => {
    render(
      <ErrorBoundary>
        <BuggyComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: 'Что-то пошло не так.' })).toBeDefined();
  });
});
