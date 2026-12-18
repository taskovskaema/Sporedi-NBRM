import { brochures, findTerm, glossary, labelsOf } from '@/glossary/terms';

describe('glossary', () => {
  it('gives every entry an explanation and an NBRM source page', () => {
    for (const { explanation, sources } of glossary) {
      expect(explanation.length).toBeGreaterThan(40);
      expect(sources.length).toBeGreaterThan(0);
      for (const { brochure, page } of sources) {
        expect(brochures[brochure].url).toMatch(/^https:\/\/www\.nbrm\.mk\/content\/.+\.pdf$/);
        expect(page).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('assigns each label to one term', () => {
    const labels = glossary.flatMap(labelsOf);
    expect(new Set(labels).size).toBe(labels.length);
    expect(findTerm('Стапка на вкупни трошоци (СВТ)')?.id).toBe('totalCostRate');
    expect(findTerm('Monthly payment')?.id).toBe('annuity');
    expect(findTerm('Банка')).toBeUndefined();
  });
});
