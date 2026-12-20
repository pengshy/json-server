import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'

import { open, type Db } from 'lowdb'

export interface Adapter<T> {
  read(): Promise<T | null>
  write(data: T): Promise<void>
}

export class Memory<T extends object> implements Adapter<T> {
  #data: T | null = null

  async read(): Promise<T | null> {
    return this.#data
  }

  async write(data: T): Promise<void> {
    this.#data = data
  }
}

export type DataFileOptions<T> = {
  parse?: (text: string) => T
  stringify?: (data: T) => string
}

export class JSONFile<T extends object> implements Adapter<T> {
  #file: string
  #parse: (text: string) => T
  #stringify: (data: T) => string

  constructor(file: string, options: DataFileOptions<T> = {}) {
    this.#file = file
    this.#parse = options.parse ?? ((text) => JSON.parse(text) as T)
    this.#stringify = options.stringify ?? ((data) => JSON.stringify(data, null, 2))
  }

  async read(): Promise<T | null> {
    if (!existsSync(this.#file)) {
      return null
    }
    const text = await readFile(this.#file, 'utf8')
    if (text.trim() === '') {
      return null
    }
    return this.#parse(text)
  }

  async write(data: T): Promise<void> {
    await writeFile(this.#file, this.#stringify(data), 'utf8')
  }
}

export class DataFile<T extends object> extends JSONFile<T> {}

// Keeps the adapter-based file semantics json-server relies on (JSON and
// JSON5 files, $schema normalization, custom writing) while using lowdb 8's
// in-memory database for state and updates.
export class Low<T extends object> {
  #adapter: Adapter<T>
  #db: Db<T>

  constructor(adapter: Adapter<T>, defaultData: T) {
    this.#adapter = adapter
    this.#db = open<T>(':memory:', defaultData)
  }

  get data(): T {
    return this.#db.data as T
  }

  set data(value: T) {
    this.#db.close()
    this.#db = open<T>(':memory:', value)
  }

  async read(): Promise<void> {
    const data = await this.#adapter.read()
    if (data !== null) {
      this.data = data
    }
  }

  update(fn: (draft: T) => void): void {
    this.#db.update(fn)
  }

  async write(): Promise<void> {
    await this.#adapter.write(this.data)
  }
}
