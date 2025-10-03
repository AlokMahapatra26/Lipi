import Dexie, { Table } from 'dexie';

export interface Script {
  id?: number;
  title: string;
  content: string;
  format: 'screenplay' | 'teleplay' | 'stageplay';
  createdAt: Date;
  updatedAt: Date;
  metadata?: {
    author?: string;
    contact?: string;
    draft?: string;
  };
}

export class ScriptDatabase extends Dexie {
  scripts!: Table<Script>;

  constructor() {
    super('ScriptWriterDB');
    this.version(1).stores({
      scripts: '++id, title, format, createdAt, updatedAt',
    });
  }
}

export const db = new ScriptDatabase();
