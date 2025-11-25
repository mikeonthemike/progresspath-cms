import * as migration_20251125_095641_add_ai_fields from './20251125_095641_add_ai_fields';

export const migrations = [
  {
    up: migration_20251125_095641_add_ai_fields.up,
    down: migration_20251125_095641_add_ai_fields.down,
    name: '20251125_095641_add_ai_fields'
  },
];
