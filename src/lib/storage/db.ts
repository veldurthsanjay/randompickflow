import { openDB, DBSchema, IDBPDatabase } from 'idb';
import {
  ClassroomList,
  CustomPreset,
  PickFlowWorkflow,
  SavedWheel,
  WheelCustomization,
  WheelEntry,
  WinnerRecord,
} from '../../types';

interface WorkingStateRecord {
  id: 'active';
  wheelTitle?: string;
  entries: WheelEntry[];
  eliminatedEntries: WheelEntry[];
  history: WinnerRecord[];
  customization: WheelCustomization;
  weightedMode: boolean;
  autoRemoveWinner: boolean;
  winnerCount: number;
  withReplacement: boolean;
  updatedAt: number;
}

interface RandomPickFlowDB extends DBSchema {
  saved_wheels: {
    key: string;
    value: SavedWheel;
    indexes: { 'by-updated': number };
  };
  custom_presets: {
    key: string;
    value: CustomPreset;
  };
  classroom_lists: {
    key: string;
    value: ClassroomList;
  };
  workflows: {
    key: string;
    value: PickFlowWorkflow;
  };
  working_state: {
    key: string;
    value: WorkingStateRecord;
  };
}

const DB_NAME = 'randompickflow_db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<RandomPickFlowDB> | null> | null = null;
let idbUnavailable = false;
const memoryStore = new Map<string, string>();

/**
 * Resets internal DB handle and memory fallback (used in unit tests).
 */
export function __resetDbForTests(): void {
  dbPromise = null;
  idbUnavailable = false;
  memoryStore.clear();
}

function getDb(): Promise<IDBPDatabase<RandomPickFlowDB> | null> | null {
  if (typeof window === 'undefined' || idbUnavailable) return null;
  let idbFactory: IDBFactory | undefined;
  try {
    idbFactory = window.indexedDB;
  } catch {
    idbUnavailable = true;
    return null;
  }
  if (!idbFactory) return null;

  if (!dbPromise) {
    dbPromise = openDB<RandomPickFlowDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('saved_wheels')) {
          const store = db.createObjectStore('saved_wheels', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('custom_presets')) {
          db.createObjectStore('custom_presets', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('classroom_lists')) {
          db.createObjectStore('classroom_lists', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('workflows')) {
          db.createObjectStore('workflows', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('working_state')) {
          db.createObjectStore('working_state', { keyPath: 'id' });
        }
      },
    }).catch((err: unknown) => {
      // Never cache a permanently rejected promise; gracefully fall back to localStorage / memory
      dbPromise = null;
      const errName = err instanceof Error ? err.name : '';
      if (errName === 'SecurityError' || errName === 'InvalidStateError' || errName === 'UnknownError') {
        idbUnavailable = true;
      }
      return null;
    });
  }
  return dbPromise;
}

// LocalStorage + in-memory fallback helpers for restricted or quota-exhausted browser contexts
function lsGet<T>(key: string, fallback: T): T {
  const fullKey = `rpf_${key}`;
  try {
    const raw = localStorage.getItem(fullKey);
    if (raw !== null) return JSON.parse(raw) as T;
  } catch {
    // fall through to in-memory store
  }
  const memRaw = memoryStore.get(fullKey);
  if (memRaw !== undefined) {
    try {
      return JSON.parse(memRaw) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function lsSet<T>(key: string, value: T) {
  const fullKey = `rpf_${key}`;
  let serialized: string;
  try {
    serialized = JSON.stringify(value);
  } catch {
    return;
  }
  memoryStore.set(fullKey, serialized);
  try {
    localStorage.setItem(fullKey, serialized);
  } catch {
    // quota exceeded or blocked storage; in-memory fallback preserves session state
  }
}

export const localDb = {
  async loadWorkingState(): Promise<WorkingStateRecord | null> {
    const lsRecord = lsGet<WorkingStateRecord | null>('working_state', null);
    try {
      const db = await getDb();
      if (!db) return lsRecord;
      const idbRecord = (await db.get('working_state', 'active')) ?? null;
      if (!idbRecord) return lsRecord;
      if (!lsRecord) return idbRecord;
      return (lsRecord.updatedAt ?? 0) > (idbRecord.updatedAt ?? 0) ? lsRecord : idbRecord;
    } catch {
      return lsRecord;
    }
  },

  async saveWorkingState(state: Omit<WorkingStateRecord, 'id' | 'updatedAt'>): Promise<void> {
    const record: WorkingStateRecord = { ...state, id: 'active', updatedAt: Date.now() };
    // Synchronously mirror to localStorage/memory so even an instant reload never drops the latest change
    lsSet('working_state', record);
    try {
      const db = await getDb();
      if (!db) return;
      await db.put('working_state', record);
    } catch {
      // localStorage / memory mirror already saved above
    }
  },

  async listSavedWheels(): Promise<SavedWheel[]> {
    try {
      const db = await getDb();
      if (!db) return lsGet<SavedWheel[]>('saved_wheels', []);
      const all = await db.getAll('saved_wheels');
      return all.sort((a, b) => b.updatedAt - a.updatedAt);
    } catch {
      return lsGet<SavedWheel[]>('saved_wheels', []);
    }
  },

  async putSavedWheel(wheel: SavedWheel): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        const list = lsGet<SavedWheel[]>('saved_wheels', []).filter((w) => w.id !== wheel.id);
        lsSet('saved_wheels', [wheel, ...list]);
        return;
      }
      await db.put('saved_wheels', wheel);
    } catch {
      const list = lsGet<SavedWheel[]>('saved_wheels', []).filter((w) => w.id !== wheel.id);
      lsSet('saved_wheels', [wheel, ...list]);
    }
  },

  async deleteSavedWheel(id: string): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        lsSet(
          'saved_wheels',
          lsGet<SavedWheel[]>('saved_wheels', []).filter((w) => w.id !== id)
        );
        return;
      }
      await db.delete('saved_wheels', id);
    } catch {
      lsSet(
        'saved_wheels',
        lsGet<SavedWheel[]>('saved_wheels', []).filter((w) => w.id !== id)
      );
    }
  },

  async listCustomPresets(): Promise<CustomPreset[]> {
    try {
      const db = await getDb();
      if (!db) return lsGet<CustomPreset[]>('custom_presets', []);
      const all = await db.getAll('custom_presets');
      return all.sort((a, b) => b.createdAt - a.createdAt);
    } catch {
      return lsGet<CustomPreset[]>('custom_presets', []);
    }
  },

  async putCustomPreset(preset: CustomPreset): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        const list = lsGet<CustomPreset[]>('custom_presets', []).filter((p) => p.id !== preset.id);
        lsSet('custom_presets', [preset, ...list]);
        return;
      }
      await db.put('custom_presets', preset);
    } catch {
      const list = lsGet<CustomPreset[]>('custom_presets', []).filter((p) => p.id !== preset.id);
      lsSet('custom_presets', [preset, ...list]);
    }
  },

  async deleteCustomPreset(id: string): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        lsSet(
          'custom_presets',
          lsGet<CustomPreset[]>('custom_presets', []).filter((p) => p.id !== id)
        );
        return;
      }
      await db.delete('custom_presets', id);
    } catch {
      lsSet(
        'custom_presets',
        lsGet<CustomPreset[]>('custom_presets', []).filter((p) => p.id !== id)
      );
    }
  },

  async listClassrooms(): Promise<ClassroomList[]> {
    try {
      const db = await getDb();
      if (!db) return lsGet<ClassroomList[]>('classroom_lists', []);
      const all = await db.getAll('classroom_lists');
      return all.sort((a, b) => b.updatedAt - a.updatedAt);
    } catch {
      return lsGet<ClassroomList[]>('classroom_lists', []);
    }
  },

  async putClassroom(list: ClassroomList): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        const existing = lsGet<ClassroomList[]>('classroom_lists', []).filter((c) => c.id !== list.id);
        lsSet('classroom_lists', [list, ...existing]);
        return;
      }
      await db.put('classroom_lists', list);
    } catch {
      const existing = lsGet<ClassroomList[]>('classroom_lists', []).filter((c) => c.id !== list.id);
      lsSet('classroom_lists', [list, ...existing]);
    }
  },

  async deleteClassroom(id: string): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        lsSet(
          'classroom_lists',
          lsGet<ClassroomList[]>('classroom_lists', []).filter((c) => c.id !== id)
        );
        return;
      }
      await db.delete('classroom_lists', id);
    } catch {
      lsSet(
        'classroom_lists',
        lsGet<ClassroomList[]>('classroom_lists', []).filter((c) => c.id !== id)
      );
    }
  },

  async listWorkflows(): Promise<PickFlowWorkflow[]> {
    try {
      const db = await getDb();
      if (!db) return lsGet<PickFlowWorkflow[]>('workflows', []);
      const all = await db.getAll('workflows');
      return all.sort((a, b) => b.updatedAt - a.updatedAt);
    } catch {
      return lsGet<PickFlowWorkflow[]>('workflows', []);
    }
  },

  async putWorkflow(workflow: PickFlowWorkflow): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        const existing = lsGet<PickFlowWorkflow[]>('workflows', []).filter((w) => w.id !== workflow.id);
        lsSet('workflows', [workflow, ...existing]);
        return;
      }
      await db.put('workflows', workflow);
    } catch {
      const existing = lsGet<PickFlowWorkflow[]>('workflows', []).filter((w) => w.id !== workflow.id);
      lsSet('workflows', [workflow, ...existing]);
    }
  },

  async deleteWorkflow(id: string): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        lsSet(
          'workflows',
          lsGet<PickFlowWorkflow[]>('workflows', []).filter((w) => w.id !== id)
        );
        return;
      }
      await db.delete('workflows', id);
    } catch {
      lsSet(
        'workflows',
        lsGet<PickFlowWorkflow[]>('workflows', []).filter((w) => w.id !== id)
      );
    }
  },
};
