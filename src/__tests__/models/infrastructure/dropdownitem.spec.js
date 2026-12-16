import { describe, expect, it } from 'vitest';
import { DropdownItem } from '@/models/infrastructure/dropdownItem';

describe('DropdownItem', () => {
  it('uses the supplied label, value, and applicable items', () => {
    expect(new DropdownItem('Easy', 2, ['standard', 'timed'])).toEqual({
      label: 'Easy',
      value: 2,
      appliesTo: ['standard', 'timed'],
    });
  });

  it('uses defaults for omitted or falsy arguments', () => {
    const defaults = { label: '', value: 0, appliesTo: [] };

    expect(new DropdownItem()).toEqual(defaults);
    expect(new DropdownItem(null, null, null)).toEqual(defaults);
    expect(new DropdownItem('', 0, false)).toEqual(defaults);
  });

  it('does not share default applicable items between instances', () => {
    const first = new DropdownItem();
    const second = new DropdownItem();

    first.appliesTo.push('standard');

    expect(second.appliesTo).toEqual([]);
  });
});
