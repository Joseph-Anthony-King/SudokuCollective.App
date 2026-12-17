<template>
  <div class="sudoku-cell">
    <v-text-field
      outlined
      dense
      hide-details
      :model-value="text"
      :readonly="!sudokuCell.hidden"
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
    props.sudokuCell.hidden ? '' : String(props.sudokuCell.value),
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
