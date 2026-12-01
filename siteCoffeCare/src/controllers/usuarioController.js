var usuarioModel = require("../models/usuarioModel");

// ===============================
// AUTENTICAR USUARIO
// ===============================
function autenticar(req, res) {

    var email = req.body.emailServer;
    var senha = req.body.senhaServer;

    if (!email || !senha) {
        return res.status(400).send("Email e senha são obrigatórios!");
    }

    usuarioModel.autenticar(email, senha)
        .then(function (resultadoAutenticar) {

            console.log("Usuários encontrados:", resultadoAutenticar.length);

            if (resultadoAutenticar.length === 1) {

                var usuario = resultadoAutenticar[0];

                return res.status(200).json({
                    id_usuario: usuario.id_usuario,
                    nome_usuario: usuario.nome_usuario,
                    email: usuario.email,
                    tipo_usuario: usuario.tipo_usuario,
                    telefone: usuario.telefone,
                    ativo: usuario.ativo,
                    empresaId: usuario.empresaId,
                    cpf: usuario.cpf
                });

            } else if (resultadoAutenticar.length === 0) {

                return res.status(403).send("Email e/ou senha inválido(s)!");

            } else {

                return res.status(403).send("Mais de um usuário encontrado para essas credenciais!");
            }

        })
        .catch(function (erro) {

            console.log("Erro ao realizar login:", erro);

            return res.status(500).json({
                mensagem: "Erro ao realizar autenticação."
            });

        });
}


// ===============================
// CADASTRAR USUARIO
// ===============================
function cadastrar(req, res) {

    var nome = req.body.nomeServer;
    var email = req.body.emailServer;
    var senha = req.body.senhaServer;
    var cpf = req.body.cpfServer;
    var fkEmpresa = req.body.idEmpresaVincularServer;

    // Validação dos campos
    if (!nome || !email || !senha || !cpf || !fkEmpresa) {

        return res.status(400).send("Todos os campos obrigatórios devem ser preenchidos!");

    }

    // Validar CPF
    if (!/^\d{11}$/.test(cpf)) {

        return res.status(400).send("CPF inválido! Informe os 11 números.");

    }

    // Validar email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

        return res.status(400).send("Informe um email válido!");

    }

    // Validar empresa
    if (!Number.isInteger(Number(fkEmpresa)) || Number(fkEmpresa) <= 0) {

        return res.status(400).send("Empresa inválida!");

    }

    usuarioModel.cadastrar(nome, email, senha, fkEmpresa, cpf)
        .then(function (resultado) {

            return res.status(201).json({
                mensagem: "Usuário cadastrado com sucesso!",
                resultado: resultado
            });

        })
        .catch(function (erro) {

            console.log("Erro ao realizar cadastro:", erro);

            if (erro.code === "ER_DUP_ENTRY") {

                return res.status(409).json({
                    mensagem: "Este email já está cadastrado."
                });

            }

            return res.status(500).json({
                mensagem: "Erro ao realizar cadastro.",
                erro: erro.sqlMessage
            });

        });
}


module.exports = {
    autenticar,
    cadastrar
};