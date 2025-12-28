const express = require('express')
const path = require('path')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')

const app = express()
app.use(express.json())

const dbPath = path.join(__dirname, 'todoApplication.db')
let db = null

const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })

    await db.run(`
      CREATE TABLE IF NOT EXISTS todo (
        id INTEGER PRIMARY KEY,
        todo TEXT,
        priority TEXT,
        status TEXT
      )`)
    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000/')
    })
  } catch (error) {
    console.log(`DB Error: ${error.message}`)
    process.exit(1)
  }
}

initializeDBAndServer()

//1
app.get('/todos/', async (req, res) => {
  const {status, priority, search_q = ''} = req.query
  let getQuery = ''

  switch (true) {
    case status !== undefined && priority !== undefined:
      getQuery = `
        SELECT * FROM todo
        WHERE status = '${status}'
        AND priority = '${priority}'
      `
      break

    case status !== undefined:
      getQuery = `
        SELECT * FROM todo
        WHERE status = '${status}'
      `
      break

    case priority !== undefined:
      getQuery = `
        SELECT * FROM todo
        WHERE priority = '${priority}'
      `
      break

    default:
      getQuery = `
        SELECT * FROM todo
        WHERE todo LIKE '%${search_q}%'
      `
  }

  const todos = await db.all(getQuery)
  res.send(todos)
})

//2

app.get('/todos/:todoId/', async (req, res) => {
  const {todoId} = req.params
  const getTodoid = `
  SELECT * FROM todo
  WHERE id = ${todoId}`

  const todo_item = await db.get(getTodoid)
  res.send(todo_item)
})

//3

app.post('/todos/', async (req, res) => {
  const {id, todo, priority, status} = req.body
  const postTodo = `
  INSERT INTO todo
  (id,todo,priority,status)
  VALUES(
    ${id},
    '${todo}',
    '${priority}',
    '${status}'
  )`

  await db.run(postTodo)
  res.send('Todo Successfully Added')
})

//4
app.put('/todos/:todoId/', async (req, res) => {
  const {todoId} = req.params
  const {status, priority, todo} = req.body

  let updateTodo = ''
  let resText = ''

  if (status !== undefined) {
    updateTodo = `
      UPDATE todo
      SET status = '${status}'
      WHERE id = ${todoId};
    `
    resText = 'Status Updated'
  } else if (priority !== undefined) {
    updateTodo = `
      UPDATE todo
      SET priority = '${priority}'
      WHERE id = ${todoId};
    `
    resText = 'Priority Updated'
  } else if (todo !== undefined) {
    updateTodo = `
      UPDATE todo
      SET todo = '${todo}'
      WHERE id = ${todoId};
    `
    resText = 'Todo Updated'
  }

  await db.run(updateTodo)
  res.send(resText)
})

//5

app.delete('/todos/:todoId/', async (req, res) => {
  const {todoId} = req.params
  const deleteTodo = `
  DELETE FROM todo
  WHERE
    id = ${todoId}`
  await db.run(deleteTodo)
  res.send('Todo Deleted')
})

module.exports=app