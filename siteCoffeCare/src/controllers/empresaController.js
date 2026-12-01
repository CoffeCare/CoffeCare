var empresaModel = require("../models/empresaModel");

function buscarPorCnpj(req, res) {
    var cnpj = req.query.cnpj;
    console.log(cnpj, "CNPJ EMPRESA")

    empresaModel.buscarPorCnpj(cnpj)
        .then((resultado) => {
            res.status(200).json(resultado);
        })
        .catch((erro) => {
            console.log(erro);
            res.status(500).json(erro);
        });
}

function listar(req, res) {
    empresaModel.listar()
        .then((resultado) => {
            res.status(200).json(resultado);
        })
        .catch((erro) => {
            console.log(erro);
            res.status(500).json(erro);
        });
}

function buscarPorId(req, res) {
    var id = req.params.id;

    empresaModel.buscarPorId(id)
        .then((resultado) => {
            res.status(200).json(resultado);
        })
        .catch((erro) => {
            console.log(erro);
            res.status(500).json(erro);
        });
}

function cadastrar(req, res) {
    var cnpj = req.body.cnpj;
    var nomeFantasia = req.body.razaoSocial;

    empresaModel.buscarPorCnpj(cnpj)
        .then((resultado) => {
            if (resultado.length > 0) {
                return res.status(409).json({
                    mensagem: "Já existe uma empresa cadastrada com esse CNPJ."
                });
            }

            return empresaModel.cadastrar(nomeFantasia, cnpj)
                .then((resultado) => {
                    res.status(201).json(resultado);
                });
        })
        .catch((erro) => {
            console.log(erro);
            res.status(500).json(erro);
        });
}

module.exports = {
    buscarPorCnpj,
    buscarPorId,
    cadastrar,
    listar
};
