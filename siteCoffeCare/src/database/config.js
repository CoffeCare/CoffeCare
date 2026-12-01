var mysql = require("mysql2");

var mySqlConfig = {
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT) || 3307,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Criando pool de conexões
var pool = mysql.createPool(mySqlConfig);

// Executar instruções SQL
function executar(instrucao) {

    if (
        process.env.AMBIENTE_PROCESSO !== "producao" &&
        process.env.AMBIENTE_PROCESSO !== "desenvolvimento"
    ) {
        console.log("AMBIENTE NÃO CONFIGURADO!");
        return Promise.reject(
            new Error("AMBIENTE NÃO CONFIGURADO")
        );
    }

    return new Promise(function (resolve, reject) {

        pool.query(instrucao, function (erro, resultados) {

            if (erro) {
                console.log("ERRO NO MYSQL:", erro.message);
                return reject(erro);
            }

            resolve(resultados);

        });

    });
}

module.exports = {
    executar
};