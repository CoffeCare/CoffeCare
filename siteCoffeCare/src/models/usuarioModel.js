var database = require("../database/config");
var mysql = require("mysql2");

// AUTENTICAR USUARIO
function autenticar(email, senha) {

    console.log("ACESSEI O USUARIO MODEL - autenticar");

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

    console.log("Executando consulta de autenticação.");

    return database.executar(instrucaoSql);
}


// CADASTRAR USUARIO
function cadastrar(nome, email, senha, fkEmpresa, cpf) {

    console.log("ACESSEI O USUARIO MODEL - cadastrar");

    var instrucaoSql = `
        INSERT INTO usuario (
            nome_usuario,
            senha,
            email,
            tipo_usuario,
            ativo,
            fk_empresa,
            cpf
        ) VALUES (
            ${mysql.escape(nome)},
            ${mysql.escape(senha)},
            ${mysql.escape(email)},
            'Usuario',
            1,
            ${mysql.escape(fkEmpresa)},
            ${mysql.escape(cpf)}
        );
    `;

    console.log("Executando cadastro de usuário.");

    return database.executar(instrucaoSql);
}


module.exports = {
    autenticar,
    cadastrar
};