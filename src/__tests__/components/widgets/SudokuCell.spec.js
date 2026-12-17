import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import SudokuCell from '@/components/widgets/SudokuCell.vue';
import { SudokuCell as SudokuCellModel } from '@/models/domain/sudokuCell';
import { SudokuMatrix } from '@/models/domain/sudokuMatrix';
import vuetify from '@/plugins/vuetify';

describe('SudokuCell', () => {
  let wrapper;

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
  });

  function mountCell(cell) {
    wrapper = mount(SudokuCell, {
      props: cell ? { sudokuCell: cell } : {},
      global: { plugins: [vuetify] },
    });
    return wrapper.get('input');
  }

  it('uses a default cell and displays its value as readonly', () => {
    const input = mountCell();

    expect(wrapper.props('sudokuCell')).toBeInstanceOf(SudokuCellModel);
    expect(input.element.value).toBe('0');
    expect(input.element.readOnly).toBe(true);
  });

  it('displays a visible cell and updates when the prop changes', async () => {
    const input = mountCell(new SudokuCellModel(1, 1, 1, 1, 7));

    expect(input.element.value).toBe('7');
    expect(input.element.readOnly).toBe(true);
    expect(wrapper.classes()).toContain('sudoku-cell--readonly');

    await wrapper.setProps({ sudokuCell: new SudokuCellModel(2, 1, 1, 1, 9) });
    expect(input.element.value).toBe('9');

    await wrapper.setProps({ sudokuCell: new SudokuCellModel(3, 1, 1, 1, 4, null, true) });
    expect(input.element.value).toBe('');
    expect(input.element.readOnly).toBe(false);
    expect(wrapper.classes()).not.toContain('sudoku-cell--readonly');

    await wrapper.setProps({ sudokuCell: new SudokuCellModel(4, 1, 1, 1, 5) });
    expect(input.element.readOnly).toBe(true);
    expect(wrapper.classes()).toContain('sudoku-cell--readonly');
  });

  it('only includes editable cells in the tab order as the cell changes', async () => {
    const input = mountCell(new SudokuCellModel(1, 1, 1, 1, 7));

    expect(input.element.tabIndex).toBe(-1);
    await wrapper.setProps({ sudokuCell: new SudokuCellModel(2, 1, 1, 1, 4, null, true) });
    expect(input.element.tabIndex).toBe(0);
    await wrapper.setProps({ sudokuCell: new SudokuCellModel(3, 1, 1, 1, 5) });
    expect(input.element.tabIndex).toBe(-1);
  });

  it('updates and clears the shared matrix cell without changing its solution', async () => {
    const cell = new SudokuCellModel(1, 1, 1, 1, 7, null, true);
    const matrix = new SudokuMatrix(1, 0, undefined, [cell]);
    const input = mountCell(cell);

    expect(input.element.value).toBe('');
    expect(input.element.readOnly).toBe(false);

    await input.setValue('5');
    expect(matrix.sudokuCells[0].displayedValue).toBe(5);
    expect(matrix.firstRow[0].displayedValue).toBe(5);
    expect(cell.value).toBe(7);

    await input.setValue('');
    expect(matrix.sudokuCells[0].displayedValue).toBeNull();
  });

  it('does not write invalid updates or updates to readonly cells', async () => {
    const cell = new SudokuCellModel(1, 1, 1, 1, 7, 4, true);
    const input = mountCell(cell);

    await input.setValue('10');
    expect(cell.displayedValue).toBe(4);
    expect(input.element.value).toBe('4');
    await input.setValue('0');
    expect(cell.displayedValue).toBe(4);
    expect(input.element.value).toBe('4');

    await input.setValue('5');
    expect(cell.displayedValue).toBe(5);
    await input.setValue('51');
    expect(input.element.value).toBe('5');
    expect(cell.displayedValue).toBe(5);
    await input.setValue('a');
    expect(input.element.value).toBe('5');
    expect(cell.displayedValue).toBe(5);
    await input.setValue('');
    expect(input.element.value).toBe('');
    expect(cell.displayedValue).toBeNull();

    await wrapper.setProps({ sudokuCell: new SudokuCellModel(2, 1, 1, 1, 8, 3) });
    await input.setValue('6');
    expect(wrapper.props('sudokuCell').displayedValue).toBe(3);
    expect(input.element.value).toBe('8');
  });

  it('ignores invalid and readonly model updates emitted by the text field', async () => {
    const cell = new SudokuCellModel(1, 1, 1, 1, 7, null, true);
    const input = mountCell(cell);
    const textField = wrapper.findComponent({ name: 'VTextField' });

    textField.vm.$emit('update:modelValue', '10');
    await wrapper.vm.$nextTick();
    expect(input.element.value).toBe('');
    expect(cell.displayedValue).toBeNull();

    const visibleCell = new SudokuCellModel(2, 1, 1, 1, 8, 3);
    await wrapper.setProps({ sudokuCell: visibleCell });
    textField.vm.$emit('update:modelValue', '6');
    await wrapper.vm.$nextTick();
    expect(input.element.value).toBe('8');
    expect(visibleCell.displayedValue).toBe(3);
  });

  it.each([
    ['1', false],
    ['9', false],
    ['0', true],
    ['a', true],
  ])('handles keypress %s', (key, prevented) => {
    const input = mountCell(new SudokuCellModel(1, 1, 1, 1, 7, null, true));
    const event = new KeyboardEvent('keypress', { key, bubbles: true, cancelable: true });

    input.element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(prevented);
  });

  it.each([
    ['1', false],
    ['9', false],
    ['0', true],
    ['12', true],
    ['', true],
  ])('handles pasted text %j', (text, prevented) => {
    const input = mountCell(new SudokuCellModel(1, 1, 1, 1, 7, null, true));
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } });

    input.element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(prevented);
  });

  it('rejects a paste without clipboard data', () => {
    const input = mountCell(new SudokuCellModel(1, 1, 1, 1, 7, null, true));
    const event = new Event('paste', { bubbles: true, cancelable: true });

    input.element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
});
