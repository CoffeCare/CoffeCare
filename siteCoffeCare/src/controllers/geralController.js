var geralModel = require("../models/geralModel");

function listarMedidas(req, res) {
    geralModel.listarMedidasGeral()
        .then((resultado) => {
            res.status(200).json(resultado);
        })
        .catch((erro) => {
            console.log(erro);
            res.status(500).json(erro);
        });
}

function listarAlertas(req, res) {
    geralModel.listarAlertasGeral()
        .then((resultado) => {
            res.status(200).json(resultado);
        })
        .catch((erro) => {
            console.log(erro);
            res.status(500).json(erro);
        });
}

module.exports = {
    listarMedidas,
    listarAlertas
}
