import { describe, expect, it } from 'vitest';
import { lowValueReason, type GateFacts } from './index-gate';

const base: GateFacts = { country: 'US', type: 'university', nameEn: 'Example University', programCount: 80, hasPrice: true, hasDeadline: false, ranked: false };

describe('the low-value rule', () => {
  it('closes the institutions of the US territories, ranked or not', () => {
    for (const country of ['PR', 'gu', 'MP', 'AS', 'VI']) {
      expect(lowValueReason({ ...base, country }), country).toBe('territory');
      expect(lowValueReason({ ...base, country, ranked: true }), country).toBe('territory');
    }
  });
  it('closes research institutes, which have no ordinary admission', () => {
    for (const nameEn of [
      'Max Planck Institute for Mathematics',
      'Max-Planck-Zentrum für Physik und Medizin',
      'Max Planck School of Cognition',
      'Fraunhofer Institute for Solar Energy Systems',
      'Helmholtz-Zentrum Dresden-Rossendorf',
      'Deutsches Elektronen-Synchrotron (DESY)',
      'German Cancer Research Center (DKFZ)',
      'German Institute for Economic Research (DIW Berlin)',
      'Institute of Molecular Biology (IMB)',
    ]) {
      expect(lowValueReason({ ...base, country: 'DE', nameEn }), nameEn).toBe('research');
    }
    expect(lowValueReason({ ...base, country: 'DE', nameEn: 'Leibniz University Hannover' })).toBeNull();
    expect(lowValueReason({ ...base, country: 'DE', nameEn: 'Karlsruhe Institute of Technology' })).toBeNull();
  });
  it('leaves a strong US university open', () => {
    expect(lowValueReason(base)).toBeNull();
  });
});
