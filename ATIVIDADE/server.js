const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = 3000;

// Conectar ao banco SQLite
const connection = new sqlite3.Database('./database.db', (error) => {
    if (error) {
        console.error('Erro ao conectar no banco:', error.message);
    } else {
        console.log('Banco conectado');
    }
});

// Criar tabela tasks se não existir
connection.serialize(() => {
    connection.run(`
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task TEXT,
            status TEXT
        )
    `);
});

// HTMLs simplificados
const indexHTML = `
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Desafio 1</title>
    <style>
        body { font-family: Arial; padding: 20px; }
        button { padding: 5px 10px; margin: 5px; }
        .task { margin: 5px 0; }
    </style>
</head>
<body>
    <h1>Minhas Tarefas</h1>
    <p>
        <a href="/popular-poucos"><button>Adicionar poucas tarefas</button></a>
        <a href="/popular-muitos"><button>Adicionar muitas tarefas</button></a>
    </p>
    <h2>Lista de tarefas:</h2>
    <div id="tasks">{{TASKS}}</div>
</body>
</html>
`;

const poucosHTML = `
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Poucas Tarefas</title>
</head>
<body>
    <h1>Tarefas inseridas!</h1>
    <p>Foram adicionadas poucas tarefas.</p>
    <p><a href="/"><button>Voltar</button></a></p>
</body>
</html>
`;

const muitosHTML = `
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Muitas Tarefas</title>
</head>
<body>
    <h1>Tarefas inseridas!</h1>
    <p>Foram adicionadas muitas tarefas.</p>
    <p><a href="/"><button>Voltar</button></a></p>
</body>
</html>
`;

// Rotas
app.get('/', (req, res) => {
    connection.all('SELECT * FROM tasks', (err, rows) => {
        if (err) {
            res.send('Erro ao buscar tarefas');
            return;
        }

        let tasksHtml = '';
        rows.forEach(task => {
            tasksHtml += `<div class="task">${task.task} - ${task.status}</div>`;
        });

        res.send(indexHTML.replace('{{TASKS}}', tasksHtml));
    });
});

app.get('/popular-poucos', (req, res) => {
    connection.serialize(() => {
        connection.run(`INSERT INTO tasks (task, status) VALUES ('Separar lixo reciclável', 'ativo')`);
        connection.run(`INSERT INTO tasks (task, status) VALUES ('Economizar água', 'feito')`);
        connection.run(`INSERT INTO tasks (task, status) VALUES ('Plantio de árvores', 'ativo')`);
    });
    res.send(poucosHTML);
});

app.get('/popular-muitos', (req, res) => {
    connection.serialize(() => {
        for (let i = 1; i <= 20; i++) {
            connection.run(`INSERT INTO tasks (task, status) VALUES ('Tarefa sustentável ${i}', 'ativo')`);
        }
    });
    res.send(muitosHTML);
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});