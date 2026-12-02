var database = require("../database/config");

function listar() {
    var instrucaoSql = `SELECT id_talhao, nome_talhao, area, cultivo, fk_fazenda
                        FROM talhao
                        ORDER BY id_talhao;`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    listar
}
