import { formatFileSize } from './file-size.pipe';

describe('formatFileSize', () => {
  it('uses Polish formatting with a decimal comma', () => {
    expect(formatFileSize(3_162_021, 'pl')).toMatch(/^3,2\sMB$/);
    expect(formatFileSize(227_561, 'pl')).toMatch(/^228\skB$/);
  });

  it('keeps one decimal only below ten units', () => {
    expect(formatFileSize(12_600_000, 'pl')).toMatch(/^13\sMB$/);
  });

  it('formats small files in bytes', () => {
    expect(formatFileSize(512, 'en')).toBe('512 byte');
  });
});
