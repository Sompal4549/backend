import { it, expect } from 'vitest';
import path from 'path';
it('dynamic imports report-pages mock', async () => {
  const srcDir = path.resolve(__dirname, '../src/modules/crm/reports');
  const target = path.resolve(srcDir, '../../../../../ensis_crm/src/mocks/report-pages.ts');
  console.log('target:', target);
  const { pathToFileURL } = await import('node:url');
  try {
    const mod = await import(pathToFileURL(target).href);
    console.log('keys:', Object.keys(mod).slice(0, 5));
    console.log('has mock:', !!mod.reportPagesMock);
    expect(mod.reportPagesMock).toBeTruthy();
  } catch (e: any) {
    console.log('import failed:', e.message);
    throw e;
  }
});
