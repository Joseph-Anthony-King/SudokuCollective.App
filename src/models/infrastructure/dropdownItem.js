export class DropdownItem {
  label = null;
  value = 0;
  appliesTo = [];

  constructor(label, value, appliesTo) {
    this.label = label || '';
    this.value = value || 0;
    this.appliesTo = appliesTo || [];
  }
}
