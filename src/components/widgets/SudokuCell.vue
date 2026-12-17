<template>
  <div
    class="sudoku-cell"
    :class="{ 'sudoku-cell--readonly': !sudokuCell.hidden }">
    <v-text-field
      outlined
      dense
      hide-details
      :model-value="text"
      :readonly="!sudokuCell.hidden"
      :tabindex="sudokuCell.hidden ? 0 : -1"
      @input.capture="onInput"
      @keypress="onKeypress"
      @paste="onPaste"
      @update:model-value="onUpdate"></v-text-field>
  </div>
</template>

<script setup lang="js">
  import { computed, ref, watch } from 'vue';
  import { SudokuCell } from '@/models/domain/sudokuCell.js';

  const props = defineProps({
    sudokuCell: {
      type: SudokuCell,
      default: () => new SudokuCell(),
    },
  });

  const VALID_ENTRY = /^[1-9]$/;

  const displayedText = computed(() =>
    props.sudokuCell.hidden
      ? String(props.sudokuCell.displayedValue ?? '')
      : String(props.sudokuCell.value),
  );
  const text = ref(displayedText.value);

  watch(displayedText, (value) => {
    text.value = value;
  });

  function onKeypress(event) {
    if (!VALID_ENTRY.test(event.key)) {
      event.preventDefault();
    }
  }

  function onPaste(event) {
    const pasted = event.clipboardData?.getData('text') ?? '';
    if (!VALID_ENTRY.test(pasted)) {
      event.preventDefault();
    }
  }

  function onInput(event) {
    const input = event.target;
    if (!props.sudokuCell.hidden || !(input.value === '' || VALID_ENTRY.test(input.value))) {
      // Restore the last accepted value before Vuetify processes the input event.
      input.value = text.value;
    }
  }

  function onUpdate(value) {
    if (!props.sudokuCell.hidden || !(value === '' || VALID_ENTRY.test(value))) {
      return;
    }
    text.value = value;
    // The cell object is shared with the game matrix, so writing here updates the matrix.
    // eslint-disable-next-line vue/no-mutating-props
    props.sudokuCell.displayedValue = value === '' ? null : Number(value);
  }
</script>

<style scoped>
  .sudoku-cell {
    aspect-ratio: 1;
    min-width: 0;
    border: 1px solid rgba(var(--v-theme-on-surface), 0.38);
  }

  .sudoku-cell--readonly {
    background-color: rgb(var(--v-theme-sudoku-cell-readonly));
  }

  .sudoku-cell :deep(.v-input),
  .sudoku-cell :deep(.v-input__control),
  .sudoku-cell :deep(.v-field),
  .sudoku-cell :deep(.v-field__input) {
    height: 100%;
    min-height: 0;
  }

  .sudoku-cell :deep(.v-field__input) {
    padding: 0;
    text-align: center;
  }
</style>
