import { fixedCostKey, resolveFixedCosts } from '../fixedCostPresets';

describe('resolveFixedCosts', () => {
  it('uses defaults when nothing is saved', () => {
    expect(resolveFixedCosts({}).map((p) => p.perDay)).toEqual([13, 20, 10]);
  });
  it('applies a saved price and ignores bad ones', () => {
    const r = resolveFixedCosts({ [fixedCostKey('jeepney')]: 18, [fixedCostKey('tricycle')]: -5, [fixedCostKey('load')]: Number.NaN });
    expect(r.map((p) => p.perDay)).toEqual([18, 20, 10]);
  });
  it('does not mix up with quick-log prices', () => {
    expect(resolveFixedCosts({ jeepney: 99 })[0].perDay).toBe(13);
  });
});
