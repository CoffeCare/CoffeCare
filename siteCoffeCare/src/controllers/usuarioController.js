var usuarioModel = require("../models/usuarioModel");
var empresaModel = require("../models/empresaModel");

function autenticar(req, res) {
    var email = req.body.emailServer;
    var senha = req.body.senhaServer;

    if (!email || !senha) {
        return res.status(400).json({
            mensagem: "Informe e-mail e senha."
        });
    }

    usuarioModel.autenticar(email, senha)
        .then(function (resultado) {
            if (resultado.length === 0) {
                return res.status(403).json({
                    mensagem: "E-mail ou senha inválidos."
                });
            }

            return res.status(200).json(resultado[0]);
        })
        .catch(function (erro) {
            console.log("Erro ao autenticar:", erro);

            return res.status(500).json({
                mensagem: "Erro ao realizar login."
            });
        });
}

function cadastrar(req, res) {
    var nome = req.body.nomeServer;
    var email = req.body.emailServer;
    var senha = req.body.senhaServer;
    var cpf = req.body.cpfServer;
    var telefone = req.body.telefoneServer || null;
    var fkEmpresa = req.body.idEmpresaVincularServer;

    if (!nome || !email || !senha || !cpf || !fkEmpresa) {
        return res.status(400).json({
            mensagem: "Preencha todos os campos obrigatórios."
        });
    }

    usuarioModel.buscarPorEmail(email)
        .then(function (usuarios) {
            if (usuarios.length > 0) {
                return res.status(409).json({
                    mensagem: "Este e-mail já está cadastrado."
                });
            }

            return empresaModel.buscarPorId(fkEmpresa);
        })
        .then(function (empresa) {
            if (!empresa) return;

            if (empresa.length === 0) {
                return res.status(404).json({
                    mensagem: "Empresa não encontrada."
                });
            }

            return usuarioModel.contarPorEmpresa(fkEmpresa);
        })
        .then(function (resultadoContagem) {
            if (!resultadoContagem) return;

            var totalUsuarios = resultadoContagem[0].total;

            var tipoUsuario = totalUsuarios === 0
                ? "Administrador"
                : "Usuario";

            return usuarioModel.cadastrar(
                nome,
                email,
                senha,
                fkEmpresa,
                cpf,
                telefone,
                tipoUsuario,
                1
            ).then(function () {
                return res.status(201).json({
                    mensagem: "Usuário cadastrado com sucesso.",
                    tipo_usuario: tipoUsuario
                });
            });
        })
        .catch(function (erro) {
            console.log("Erro ao cadastrar usuário:", erro);

            if (erro.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    mensagem: "CPF ou e-mail já cadastrado."
                });
            }

            return res.status(500).json({
                mensagem: "Erro ao realizar cadastro."
            });
        });
}

module.exports = {
    autenticar,
    cadastrar
};