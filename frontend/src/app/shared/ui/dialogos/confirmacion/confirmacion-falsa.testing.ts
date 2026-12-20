import { of } from 'rxjs';
import { vi } from 'vitest';

export function confirmacionFalsa() {
  return {
    confirmar: vi.fn(() => of(true)),
    confirmarDescartarCambios: vi.fn(() => of(true)),
    confirmarDeshacerCambios: vi.fn(() => of(true)),
  };
}
