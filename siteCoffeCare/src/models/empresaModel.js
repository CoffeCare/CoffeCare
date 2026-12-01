var database = require("../database/config");
var mysql = require("mysql2");

function buscarPorId(id) {
    var instrucaoSql = `
        SELECT id_empresa, nome_fantasia, cnpj
        FROM empresa
        WHERE id_empresa = ${mysql.escape(id)};
    `;

    return database.executar(instrucaoSql);
}

function listar() {
    var instrucaoSql = `
        SELECT id_empresa, nome_fantasia, cnpj
        FROM empresa;
    `;

    return database.executar(instrucaoSql);
}

function buscarPorCnpj(cnpj) {
    var instrucaoSql = `
        SELECT id_empresa, nome_fantasia, cnpj
        FROM empresa
        WHERE cnpj = ${mysql.escape(cnpj)};
    `;

    return database.executar(instrucaoSql);
}

function cadastrar(nomeFantasia, cnpj) {
    var instrucaoSql = `
        INSERT INTO empresa (nome_fantasia, cnpj)
        VALUES (
            ${mysql.escape(nomeFantasia)},
            ${mysql.escape(cnpj)}
        );
    `;

    return database.executar(instrucaoSql);
}

module.exports = {
    buscarPorCnpj,
    buscarPorId,
    cadastrar,
    listar
};
