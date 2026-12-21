import 'dotenv/config'
import mysql from 'mysql2/promise'
import { spawn, execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { setTimeout as wait } from 'node:timers/promises'

const env = process.env
const dbName = env.DB_NAME || 'mjeshtriks'
if (!/^[a-zA-Z0-9_]+$/.test(dbName)) throw Error('DB_NAME nuk është i vlefshëm.')
const local = resolve('.local')
mkdirSync(local, { recursive: true, mode: 0o700 })
const key = local + '/secret'
if (!env.JWT_SECRET && !existsSync(key))
  writeFileSync(key, randomBytes(48).toString('hex'), { mode: 0o600, flag: 'wx' })
export const secret = env.JWT_SECRET || readFileSync(key, 'utf8')
export const demo = env.DEMO ? env.DEMO === 'true' : !env.DB_HOST
let processDB, pool

async function startLocal() {
  const socketPath = local + '/mysql.sock'
  const basedir = local + '/mysql-server'
  const executable = existsSync(basedir + '/bin/mysqld') ? basedir + '/bin/mysqld' : 'mysqld'
  const args = [
    '--no-defaults',
    '--datadir=' + local + '/mysql',
    '--skip-networking',
    '--mysqlx=OFF',
    '--skip-log-bin',
    '--secure-file-priv=NULL',
    '--innodb-buffer-pool-size=48M',
    '--innodb-redo-log-capacity=64M',
    '--socket=' + socketPath,
    '--pid-file=' + local + '/mysql.pid',
    '--log-error=' + local + '/mysql.log',
  ]
  if (executable !== 'mysqld') args.push('--basedir=' + basedir)
  const options = { env: { ...env, LD_LIBRARY_PATH: local + '/lib:' + (env.LD_LIBRARY_PATH || '') } }
  const config = { socketPath, user: 'root' }
  if (!existsSync(local + '/mysql/auto.cnf')) {
    execFileSync(executable, [...args, '--initialize-insecure'], options)
  }
  const ready = async () => {
    try {
      const con = await mysql.createConnection(config)
      await con.end()
      return true
    } catch {
      return false
    }
  }
  if (!(await ready())) {
    processDB = spawn(executable, args, { ...options, stdio: 'inherit' })
    process.once('exit', () => processDB.kill())
    for (let i = 0; i < 150 && processDB.exitCode === null; i++) {
      await wait(120)
      if (await ready()) return config
    }
    throw Error('MySQL nuk u nis. Kontrollo .local/mysql.log ose konfiguro DB_HOST.')
  }
  return config
}

export async function connect() {
  const options = env.DB_HOST
    ? {
        host: env.DB_HOST,
        port: Number(env.DB_PORT || 3306),
        user: env.DB_USER,
        password: env.DB_PASSWORD,
      }
    : await startLocal()
  if (!env.DB_HOST) {
    const root = await mysql.createConnection(options)
    await root.query(
      'CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci',
      [dbName],
    )
    await root.end()
  }
  pool = mysql.createPool({
    ...options,
    database: dbName,
    decimalNumbers: true,
    dateStrings: true,
    connectionLimit: 10,
  })
  const schema = readFileSync('database/schema.sql', 'utf8')
  for (const sql of schema.split(';')) if (sql.trim()) await query(sql)
}
export const query = async (sql, args = [], con = pool) => (await con.query(sql, args))[0]
export const one = async (...args) => (await query(...args))[0]
export async function transaction(fn) {
  const con = await pool.getConnection()
  try {
    await con.beginTransaction()
    const out = await fn(con)
    await con.commit()
    return out
  } catch (e) {
    await con.rollback()
    throw e
  } finally {
    con.release()
  }
}
export async function closeDB() {
  await pool?.end()
  if (processDB && processDB.exitCode === null) {
    processDB.kill()
    await new Promise((resolve) => processDB.once('exit', resolve))
  }
}
