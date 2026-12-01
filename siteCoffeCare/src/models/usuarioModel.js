var database = require("../database/config");
var mysql = require("mysql2");

function autenticar(email, senha) {
    var instrucaoSql = `
        SELECT
            id_usuario,
            nome_usuario,
            email,
            tipo_usuario,
            telefone,
            ativo,
            fk_empresa AS empresaId,
            cpf
        FROM usuario
        WHERE email = ${mysql.escape(email)}
        AND senha = ${mysql.escape(senha)}
        AND ativo = 1;
    `;

    return database.executar(instrucaoSql);
}

function buscarPorEmail(email) {
    var instrucaoSql = `
        SELECT id_usuario
        FROM usuario
        WHERE email = ${mysql.escape(email)};
    `;

    return database.executar(instrucaoSql);
}

function contarPorEmpresa(fkEmpresa) {
    var instrucaoSql = `
        SELECT COUNT(*) AS total
        FROM usuario
        WHERE fk_empresa = ${mysql.escape(fkEmpresa)};
    `;

    return database.executar(instrucaoSql);
}

function cadastrar(nome, email, senha, fkEmpresa, cpf, telefone, tipoUsuario, ativo) {
    var instrucaoSql = `
        INSERT INTO usuario
        (
            nome_usuario,
            email,
            senha,
            fk_empresa,
            cpf,
            telefone,
            tipo_usuario,
            ativo
        )
        VALUES (
            ${mysql.escape(nome)},
            ${mysql.escape(email)},
            ${mysql.escape(senha)},
            ${mysql.escape(fkEmpresa)},
            ${mysql.escape(cpf)},
            ${mysql.escape(telefone || null)},
            ${mysql.escape(tipoUsuario)},
            ${mysql.escape(ativo)}
        );
    `;

    return database.executar(instrucaoSql);
}

module.exports = {
    autenticar,
    buscarPorEmail,
    contarPorEmpresa,
    cadastrar
};